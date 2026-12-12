use crate::bridge::{self, ENTRY, MAX_MESSAGE};
use serde_json::{Value, json};
use std::{
    borrow::Cow,
    cell::Cell,
    env, fs,
    path::PathBuf,
    time::{Duration, Instant},
};
use tao::{
    dpi::LogicalSize,
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    window::{Fullscreen, WindowBuilder},
};
use wry::{
    NewWindowResponse, PermissionResponse, WebContext, WebViewBuilder, WebViewBuilderExtWindows,
    http::Response,
};

const CSP: &str = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; media-src 'none'; worker-src 'none'";
const PROTOCOL_ENTRY: &str = "bifrost://localhost/index.html";

#[derive(Clone, Copy)]
enum Smoke {
    Editor { reopen: bool },
    Folder,
}

struct Profile {
    path: PathBuf,
    smoke: Option<Smoke>,
}

fn profile() -> Result<Profile, Box<dyn std::error::Error>> {
    let args = env::args().skip(1).collect::<Vec<_>>();
    match args.as_slice() {
        [] => {
            let path = PathBuf::from(env::var_os("LOCALAPPDATA").ok_or("LOCALAPPDATA is missing")?)
                .join("BifrostText")
                .join("offline-preview");
            fs::create_dir_all(&path)?;
            Ok(Profile { path, smoke: None })
        }
        [mode, id]
            if matches!(
                mode.as_str(),
                "--smoke-edit" | "--smoke-reopen" | "--smoke-folder"
            ) && id.len() == 32
                && id.bytes().all(|b| b.is_ascii_hexdigit()) =>
        {
            let path = env::temp_dir().join(format!("bifrost-text-smoke-{id}"));
            let reopen = mode == "--smoke-reopen";
            if !reopen {
                fs::create_dir(&path)?;
            } else if !path.join("state/workspace-v1.json").is_file() {
                return Err("Smoke workspace missing".into());
            }
            Ok(Profile {
                path,
                smoke: Some(if mode == "--smoke-folder" {
                    Smoke::Folder
                } else {
                    Smoke::Editor { reopen }
                }),
            })
        }
        _ => Err("Unsupported arguments".into()),
    }
}

fn seed_folder(path: &std::path::Path) -> std::io::Result<PathBuf> {
    let folder = path.join("中文 笔记");
    fs::create_dir(&folder)?;
    for (name, bytes) in [
        ("one", b"# first note\nfixture-token\n".as_slice()),
        ("two", b"# second note\r\nfixture-token\r\n".as_slice()),
    ] {
        let dir = folder.join(name);
        fs::create_dir(&dir)?;
        fs::write(dir.join("notes.md"), bytes)?;
    }
    Ok(folder)
}

pub fn run() -> Result<(), Box<dyn std::error::Error>> {
    let profile = profile()?;
    let synthetic_folder = match profile.smoke {
        Some(Smoke::Folder) => Some(seed_folder(&profile.path)?),
        _ => None,
    };
    let mut core = bridge::open(&profile.path.join("state"))?;
    let mut context = WebContext::new(Some(profile.path.join("webview")));
    let events = EventLoopBuilder::<String>::with_user_event().build();
    let proxy = events.create_proxy();
    let window = WindowBuilder::new()
        .with_title("Bdoc")
        .with_inner_size(LogicalSize::new(1180.0, 780.0))
        .with_min_inner_size(LogicalSize::new(680.0, 360.0))
        .with_visible(false)
        .build(&events)?;
    crate::titlebar::install(&window)?;
    let navigated = Cell::new(false);
    let mut builder = WebViewBuilder::new_with_web_context(&mut context)
        // Override Wry's default browser flags: don't disable SmartScreen.
        .with_additional_browser_args("")
        .with_incognito(true)
        .with_devtools(false)
        .with_browser_accelerator_keys(false)
        .with_default_context_menus(false)
        .with_browser_extensions_enabled(false)
        .with_https_scheme(false)
        .with_drag_drop_handler(|_| true)
        .with_download_started_handler(|_, _| false)
        .with_new_window_req_handler(|_, _| NewWindowResponse::Deny)
        .with_permission_handler(|_| PermissionResponse::Deny)
        .with_navigation_handler(move |url| url == ENTRY && !navigated.replace(true))
        .with_custom_protocol("bifrost".into(), |_, req| {
            let (status, mime, bytes) =
                match bridge::resource(req.method().as_str(), &req.uri().to_string()) {
                    Some((mime, data)) => (200, mime, data),
                    None => (404, "text/plain", &[][..]),
                };
            Response::builder()
                .status(status)
                .header("Content-Type", mime)
                .header("Content-Security-Policy", CSP)
                .header("X-Content-Type-Options", "nosniff")
                .header("Cache-Control", "no-store")
                .body(Cow::Borrowed(bytes))
                .expect("constant response headers")
        })
        .with_initialization_script_for_main_only(include_str!("transport.js"), true)
        .with_initialization_script_for_main_only(include_str!("titlebar.js"), true)
        .with_ipc_handler(move |req| {
            if req.uri() == ENTRY && req.body().len() <= MAX_MESSAGE {
                let _ = proxy.send_event(req.into_body());
            }
        });
    if let Some(mode) = profile.smoke {
        let smoke = match mode {
            Smoke::Editor { reopen } => format!("({})({reopen})", include_str!("smoke.js")),
            Smoke::Folder => format!("({})()", include_str!("folder_smoke.js")),
        };
        builder = builder.with_initialization_script_for_main_only(smoke, true);
    }
    let view = builder.with_url(PROTOCOL_ENTRY).build(&window)?;
    crate::titlebar::layout(&window, &view)?;
    window.set_visible(true);
    let deadline = profile
        .smoke
        .map(|_| Instant::now() + Duration::from_secs(45));
    let mut fullscreen = false;
    events.run(move |event, _, flow| {
        let _keep_alive = (&window, &context);
        *flow = deadline.map_or(ControlFlow::Wait, ControlFlow::WaitUntil);
        if deadline.is_some_and(|end| Instant::now() >= end) {
            eprintln!("Native smoke timed out");
            *flow = ControlFlow::ExitWithCode(2);
            return;
        }
        match event {
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                *flow = ControlFlow::ExitWithCode(if deadline.is_some() { 2 } else { 0 });
            }
            Event::WindowEvent {
                event: WindowEvent::Resized(_) | WindowEvent::ScaleFactorChanged { .. },
                ..
            } => {
                let actual_fullscreen = window.fullscreen().is_some();
                if actual_fullscreen != fullscreen {
                    fullscreen = actual_fullscreen;
                    let _ = view.evaluate_script(&format!(
                        "window.__inkoraNativeEvent?.('window:fullscreen',{fullscreen})"
                    ));
                }
                if let Err(error) = crate::titlebar::layout(&window, &view) {
                    eprintln!("Cannot update native caption layout: {error}");
                }
            }
            Event::UserEvent(message) => {
                if let Some(mode) = profile.smoke
                    && let Some(report) = message.strip_prefix("smoke:")
                {
                    let ok = match mode {
                        Smoke::Editor { .. } => {
                            let expected: Value = serde_json::from_str(include_str!(
                                "../../../Fixtures/editor-roundtrip.expected.json"
                            ))
                            .unwrap();
                            let saved = core
                                .call(&json!({"channel":"fs:read","args":["/preview/示例.md"]}));
                            serde_json::from_str::<Value>(report).is_ok_and(|v| v == expected)
                                && saved.is_ok_and(|v| v["content"] == expected["markdown"])
                        }
                        Smoke::Folder => report == "true",
                    };
                    if !ok {
                        eprintln!("Native smoke did not reach its expected state");
                    }
                    *flow = ControlFlow::ExitWithCode(if ok { 0 } else { 3 });
                    return;
                }
                if let Some(update) = bridge::window_request(ENTRY, &message) {
                    if let Some(title) = update
                        .get("title")
                        .and_then(Value::as_str)
                        .filter(|t| t.chars().take(1025).count() <= 1024)
                    {
                        window.set_title(title);
                    }
                    if let Some(zoom) = update
                        .get("zoom")
                        .and_then(Value::as_f64)
                        .filter(|z| (0.5..=2.5).contains(z))
                    {
                        let _ = view.zoom(zoom);
                    }
                    if let Some(top) = update.get("alwaysOnTop").and_then(Value::as_bool) {
                        window.set_always_on_top(top);
                    }
                    if let Some(wanted) = update.get("fullscreen").and_then(Value::as_bool) {
                        if wanted != window.fullscreen().is_some() {
                            window.set_fullscreen(
                                wanted.then(|| Fullscreen::Borderless(window.current_monitor())),
                            );
                        }
                    }
                }
                if let Some(script) =
                    bridge::response(&mut core, ENTRY, &message, || match profile.smoke {
                        Some(Smoke::Folder) => Ok(synthetic_folder.clone()),
                        Some(Smoke::Editor { .. }) => Ok(None),
                        None => crate::picker::folder(&window),
                    })
                    && view.evaluate_script(&script).is_err()
                {
                    eprintln!("Unable to deliver native response");
                    *flow = ControlFlow::ExitWithCode(4);
                }
            }
            _ => {}
        }
    })
}
