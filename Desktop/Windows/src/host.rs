use crate::bridge::{self, ENTRY, MAX_MESSAGE, Pick};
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

#[path = "printing.rs"]
mod printing;
pub enum HostEvent {
    Ipc(String, Instant),
    Print(printing::Step),
    Menu(crate::menu::Action),
}

const CSP: &str = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; media-src 'none'; worker-src 'none'";
const PROTOCOL_ENTRY: &str = "bifrost://localhost/index.html";

#[derive(Clone, Copy)]
enum Smoke {
    Editor { reopen: bool },
    Import { reopen: bool },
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
                    | "--smoke-import" | "--smoke-import-reopen"
            ) && id.len() == 32
                && id.bytes().all(|b| b.is_ascii_hexdigit()) =>
        {
            let path = env::temp_dir().join(format!("bifrost-text-smoke-{id}"));
            let reopen = matches!(mode.as_str(), "--smoke-reopen" | "--smoke-import-reopen");
            if !reopen {
                fs::create_dir(&path)?;
            } else if !path.join("state/workspace-v1.json").is_file() {
                return Err("Smoke workspace missing".into());
            }
            Ok(Profile {
                path,
                smoke: Some(if mode == "--smoke-folder" {
                    Smoke::Folder
                } else if mode.starts_with("--smoke-import") {
                    Smoke::Import { reopen }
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

type Resource = fn(&str, &str) -> Option<(&'static str, &'static [u8])>;

fn local_webview(
    context: &mut WebContext,
    proxy: tao::event_loop::EventLoopProxy<HostEvent>,
    resource: Resource,
) -> WebViewBuilder<'_> {
    let navigated = Cell::new(false);
    WebViewBuilder::new_with_web_context(context)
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
        .with_custom_protocol("bifrost".into(), move |_, req| {
            let (status, mime, bytes) =
                match resource(req.method().as_str(), &req.uri().to_string()) {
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
                let _ = proxy.send_event(HostEvent::Ipc(req.into_body(), Instant::now()));
            }
        })
}

#[cfg(test)]
#[path = "menu_smoke.rs"]
mod menu_smoke;

pub fn run() -> Result<(), Box<dyn std::error::Error>> {
    let profile = profile()?;
    let synthetic_folder = match profile.smoke {
        Some(Smoke::Folder) => Some(seed_folder(&profile.path)?),
        _ => None,
    };
    let import_source = profile.path.join("中文 导入.md");
    let import_output = profile.path.join("中文 另存.md");
    if matches!(profile.smoke, Some(Smoke::Import { reopen: false })) {
        fs::write(&import_source, "# 中文导入\n\n**原始段落**\n")?;
    }
    let mut core = bridge::open(&profile.path.join("state"))?;
    let mut context = WebContext::new(Some(profile.path.join("webview")));
    let events = EventLoopBuilder::<HostEvent>::with_user_event().build();
    let proxy = events.create_proxy();
    let window = WindowBuilder::new()
        .with_title("Bdoc")
        .with_inner_size(LogicalSize::new(1180.0, 780.0))
        .with_min_inner_size(LogicalSize::new(680.0, 360.0))
        .with_visible(false)
        .build(&events)?;
    crate::titlebar::install(&window)?;
    let mut menu = crate::native_menu::NativeMenu::install(&window, events.create_proxy())?;
    let mut close_pending = false;
    let mut exports = crate::export::Exports::default();
    let mut printer = printing::Printer::new(events.create_proxy());
    let mut builder = local_webview(&mut context, proxy, bridge::resource);
    if let Some(mode) = profile.smoke {
        let smoke = match mode {
            Smoke::Editor { reopen } => format!("({})({reopen})", include_str!("smoke.js")),
            Smoke::Folder => format!("({})()", include_str!("folder_smoke.js")),
            Smoke::Import { reopen } => {
                format!("({})({reopen})", include_str!("import_smoke.js"))
            }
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
    events.run(move |event, target, flow| {
        if let Some(reply) = printer.timed_out() {
            let _ = view.evaluate_script(&reply);
        }
        *flow = deadline
            .into_iter()
            .chain(printer.deadline())
            .min()
            .map_or(ControlFlow::Wait, ControlFlow::WaitUntil);
        if deadline.is_some_and(|end| Instant::now() >= end) {
            eprintln!("Native smoke timed out");
            *flow = ControlFlow::ExitWithCode(2);
            return;
        }
        match event {
            Event::WindowEvent {
                window_id, event, ..
            } if window_id != window.id() => {
                if matches!(event, WindowEvent::CloseRequested) {
                    printer.close_preview(window_id)
                }
            }
            Event::UserEvent(HostEvent::Print(step)) => {
                if let Some(reply) = printer.step(step, &mut exports) {
                    let _ = view.evaluate_script(&reply);
                }
            }
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                if deadline.is_some() {
                    *flow = ControlFlow::ExitWithCode(2);
                } else if !menu.ready() {
                    *flow = ControlFlow::Exit;
                } else if !close_pending {
                    close_pending = view
                        .evaluate_script("window.__inkoraNativeEvent?.('app:request-close')")
                        .is_ok();
                }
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
            Event::UserEvent(HostEvent::Menu(action)) => {
                use crate::menu::Action;
                match &action {
                    Action::Minimize => window.set_minimized(true),
                    Action::Zoom => window.set_maximized(!window.is_maximized()),
                    Action::Front => {
                        window.set_minimized(false);
                        window.set_focus();
                    }
                    _ => {
                        if matches!(&action,Action::Editor(id,None) if id=="file.clearRecent") {
                            menu.clear();
                        }
                        if let Some(script) = action.script()
                            && view.evaluate_script(&script).is_err()
                        {
                            eprintln!("Unable to dispatch native menu");
                        }
                    }
                }
            }
            Event::UserEvent(HostEvent::Ipc(message, received)) => {
                if let Some(mode) = profile.smoke
                    && let Some(id) = message.strip_prefix("smoke-menu:")
                {
                    if !matches!(
                        (mode, id),
                        (Smoke::Editor { reopen: false }, "file.save")
                            | (Smoke::Folder, "file.openFolder" | "edit.findInFolder")
                            | (Smoke::Import { reopen: false }, "file.import" | "file.saveAs")
                            | (Smoke::Import { reopen: true }, "file.open")
                    ) || !menu.smoke(id)
                    {
                        eprintln!("Native menu smoke command unavailable");
                        *flow = ControlFlow::ExitWithCode(5);
                    }
                    return;
                }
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
                        Smoke::Import { .. } => {
                            report == "true"
                                && fs::read_to_string(&import_source).is_ok_and(|value| {
                                    value == "# 中文导入\n\n**原始段落**\n"
                                })
                                && fs::read_to_string(&import_output).is_ok_and(|value| {
                                    value.contains("# 中文导入") && value.contains("可编辑标记")
                                })
                        }
                    };
                    if !ok {
                        eprintln!("Native smoke did not reach its expected state");
                        if matches!(mode, Smoke::Import { .. }) {
                            eprintln!("Synthetic import diagnostic: {report}");
                        }
                    }
                    *flow = ControlFlow::ExitWithCode(if ok { 0 } else { 3 });
                    return;
                }
                let script = bridge::route(ENTRY, &message, |id, request, channel, args| {
                    if printer.busy()
                        && (channel.starts_with("export:") || crate::export::is_save(channel, args))
                    {
                        return Err("导出进行中，请稍候");
                    }
                    if matches!(channel, "export:pdf" | "export:print") {
                        if profile.smoke.is_some() {
                            return Err("自动测试禁止打开系统打印对话框");
                        }
                        let page = exports.pages(channel, args, &printing::today())?;
                        return printer.start(target, &mut context, id, page, received);
                    }
                    let mut immediate = || {
                        if let Some(export) = exports.dispatch(channel, args, |kind, name| {
                            if profile.smoke.is_some() {
                                Ok(None)
                            } else {
                                crate::picker::export(&window, kind, name)
                            }
                        }) {
                            return export;
                        }
                        let first = args.first().unwrap_or(&Value::Null);
                        match channel {
                            "menu:data" if args.len() == 1 => {
                                menu.catalog(first).map_err(|_| "无效的菜单目录")?;
                                crate::titlebar::layout(&window, &view)
                                    .map_err(|_| "无法更新系统菜单布局")?;
                                if profile.smoke.is_some() {
                                    view.evaluate_script("window.__bdocNativeMenuReady=true")
                                        .map_err(|_| "无法验证系统菜单")?;
                                }
                            }
                            "menu:update" if args.len() == 1 && first.is_object() => {
                                menu.update(first).map_err(|_| "无法同步菜单状态")?;
                            }
                            "window:close-confirmed" | "window:close-cancelled"
                                if args.is_empty() && close_pending =>
                            {
                                close_pending = false;
                                if channel == "window:close-confirmed" {
                                    *flow = ControlFlow::Exit
                                }
                            }
                            "dialog:message" => {
                                if profile.smoke.is_some() {
                                    return Ok(json!(2));
                                }
                                let prompt = first["message"]
                                    .as_str()
                                    .filter(|s| s.len() <= 2048 && !s.contains('\0'))
                                    .ok_or("无效的保存提示")?;
                                let detail = first["detail"].as_str().unwrap_or("");
                                if detail.len() > 4096
                                    || detail.contains('\0')
                                    || first["buttons"].as_array().is_none_or(|b| b.len() != 3)
                                    || first["cancelId"] != 2
                                {
                                    return Err("无效的保存选项");
                                }
                                return Ok(json!(crate::picker::confirm(&window, prompt, detail)));
                            }
                            "shell:openPath"
                                if args.len() == 1
                                    && first == "/preview/themes"
                                    && profile.smoke.is_none() =>
                            {
                                crate::picker::themes(&profile.path.join("state"))?;
                            }
                            "shell:reveal" | "shell:openPath"
                                if first
                                    .as_str()
                                    .is_some_and(|path| path.starts_with("/export/"))
                                    && profile.smoke.is_none() =>
                            {
                                let target = exports.last(args)?;
                                // Do not execute user-chosen HTML/default associations
                                // automatically. Explicit Show uses Explorer selection.
                                if channel == "shell:openPath" {
                                    return Err("请在资源管理器中打开已导出的文件");
                                }
                                crate::picker::reveal(target)?;
                            }
                            "dialog:openFiles" | "dialog:openFolder" | "dialog:save" => {
                                let mode = match channel {
                                    "dialog:openFiles" => Pick::Open,
                                    "dialog:save" => Pick::Save,
                                    _ => Pick::Folder,
                                };
                                let value = bridge::select(&mut core, mode, args, |kind| {
                                    match profile.smoke {
                                        Some(Smoke::Folder) if kind == Pick::Folder => {
                                            Ok(synthetic_folder.clone().into_iter().collect())
                                        }
                                        Some(Smoke::Import { reopen: false })
                                            if kind == Pick::Open
                                                && first["import"].as_bool() == Some(true) =>
                                        {
                                            Ok(vec![import_source.clone()])
                                        }
                                        Some(Smoke::Import { reopen: true })
                                            if kind == Pick::Open
                                                && first["import"].as_bool() != Some(true) =>
                                        {
                                            Ok(vec![import_output.clone()])
                                        }
                                        Some(Smoke::Import { reopen: false }) if kind == Pick::Save => {
                                            Ok(vec![import_output.clone()])
                                        }
                                        Some(_) => Ok(vec![]),
                                        None => crate::picker::choose(&window, kind),
                                    }
                                })?;
                                if mode == Pick::Open
                                    && let Some(paths) = value.as_array()
                                {
                                    for path in paths.iter().filter_map(Value::as_str) {
                                        menu.record(path, None);
                                    }
                                }
                                return Ok(value);
                            }
                            "window:set" if args.len() == 1 && first.is_object() => {
                                let update = first;
                                if let Some(title) = update
                                    .get("title")
                                    .and_then(Value::as_str)
                                    .filter(|t| t.chars().take(1025).count() <= 1024)
                                {
                                    window.set_title(&title.replace("Inkora", "Bdoc"));
                                }
                                if let Some(zoom) = update
                                    .get("zoom")
                                    .and_then(Value::as_f64)
                                    .filter(|z| (0.5..=2.5).contains(z))
                                {
                                    let _ = view.zoom(zoom);
                                }
                                if let Some(top) =
                                    update.get("alwaysOnTop").and_then(Value::as_bool)
                                {
                                    window.set_always_on_top(top);
                                }
                                if let Some(wanted) =
                                    update.get("fullscreen").and_then(Value::as_bool)
                                    && wanted != window.fullscreen().is_some()
                                {
                                    window.set_fullscreen(
                                        wanted.then(|| {
                                            Fullscreen::Borderless(window.current_monitor())
                                        }),
                                    );
                                }
                            }
                            "menu:data"
                            | "menu:update"
                            | "window:set"
                            | "window:close-confirmed"
                            | "window:close-cancelled" => return Err("无效的系统菜单或窗口请求"),
                            _ => {
                                let result = core.call(request)?;
                                match channel {
                                    "themes:list" => menu.themes(&result),
                                    "window:init" => menu.settings(&result["settings"]),
                                    "settings:set" | "settings:replace" | "settings:reset" => {
                                        menu.settings(&result)
                                    }
                                    "fs:rename" => {
                                        if let Some(path) = result.as_str().filter(|s| {
                                            std::path::Path::new(s).is_absolute()
                                                && !s.starts_with('/')
                                        }) {
                                            menu.record(path, first.as_str())
                                        }
                                    }
                                    "fs:write" => {
                                        if let Some(path) = first.as_str().filter(|s| {
                                            std::path::Path::new(s).is_absolute()
                                                && !s.starts_with('/')
                                        }) {
                                            menu.record(path, None)
                                        }
                                    }
                                    _ => {}
                                }
                                return Ok(result);
                            }
                        }
                        Ok(Value::Null)
                    };
                    immediate().map(Some)
                });
                if let Some(at) = printer.deadline() {
                    *flow = ControlFlow::WaitUntil(at)
                }
                if let Some(script) = script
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
