// Run in the Windows source-only CI lane. This never consults the packed UI:
// only a synthetic HTML/JS pair and the public, reviewed adapters are served.
use super::*;
use tao::platform::{run_return::EventLoopExtRunReturn, windows::EventLoopBuilderExtWindows};

fn fixture(method: &str, uri: &str) -> Option<(&'static str, &'static [u8])> {
    if method != "GET" {
        return None;
    }
    let js = "text/javascript; charset=utf-8";
    let item: (&str, &[u8]) = match uri.strip_prefix("bifrost://localhost/")? {
        "index.html" => (
            "text/html; charset=utf-8",
            br#"<!doctype html><script type="module" src="./check.mjs"></script>"#,
        ),
        "check.mjs" => (js, include_bytes!("../tests/menu-page.mjs")),
        "TauriPreview.mjs" => (
            js,
            include_bytes!("../../../Bridge/Adapter/TauriPreview.mjs"),
        ),
        "HostEvents.mjs" => (js, include_bytes!("../../../Bridge/Adapter/HostEvents.mjs")),
        _ => return None,
    };
    Some(item)
}

#[test]
fn hidden_webview2_round_trip_via_installed_win32_menu() {
    let profile = env::temp_dir().join(format!(
        "bdoc-native-menu-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ));
    fs::create_dir(&profile).unwrap();
    let mut events = EventLoopBuilder::<HostEvent>::with_user_event()
        .with_any_thread(true)
        .build();
    let window = WindowBuilder::new()
        .with_visible(false)
        .build(&events)
        .unwrap();
    crate::titlebar::install(&window).unwrap();
    let mut menu = crate::native_menu::NativeMenu::install(&window, events.create_proxy()).unwrap();
    let mut context = WebContext::new(Some(profile.clone()));
    let view = local_webview(&mut context, events.create_proxy(), fixture)
        .with_url(PROTOCOL_ENTRY)
        .build(&window)
        .unwrap();
    let deadline = Instant::now() + Duration::from_secs(30);
    let mut outcome = String::new();
    let mut steps = vec![];
    events.run_return(|event, _, flow| {
        if Instant::now() >= deadline {
            *flow = ControlFlow::Exit;
            return;
        }
        *flow = ControlFlow::WaitUntil(deadline);
        match event {
            Event::UserEvent(HostEvent::Ipc(message)) if message.starts_with("test:") => {
                outcome = message;
                *flow = ControlFlow::Exit;
            }
            Event::UserEvent(HostEvent::Ipc(message)) => {
                let reply = bridge::response(ENTRY, &message, |_, channel, args| {
                    steps.push(channel.to_owned());
                    match channel {
                        "menu:data" => {
                            menu.catalog(&args[0]).unwrap();
                            crate::titlebar::layout(&window, &view).unwrap();
                        }
                        "menu:update" => {
                            use tao::platform::windows::WindowExtWindows;
                            use windows::Win32::{
                                Foundation::HWND,
                                UI::WindowsAndMessaging::{
                                    GetMenu, GetMenuState, GetSubMenu, MF_BYPOSITION, MF_CHECKED,
                                },
                            };
                            menu.update(&args[0]).unwrap();
                            // The first submenu is Bdoc, the second is View.
                            let flags = unsafe {
                                let view_menu = GetSubMenu(GetMenu(HWND(window.hwnd() as _)), 1);
                                GetMenuState(view_menu, 0, MF_BYPOSITION)
                            };
                            assert_ne!(flags, u32::MAX);
                            assert_eq!(
                                flags & MF_CHECKED.0 != 0,
                                args[0]["checks"]["view.sidebar"] == true
                            );
                        }
                        "test:click" => {
                            assert!(!menu.smoke("app.checkUpdates"));
                            assert!(menu.smoke("view.sidebar"));
                        }
                        _ => return Err("Unexpected fixture channel"),
                    }
                    Ok(Value::Null)
                })
                .unwrap();
                view.evaluate_script(&reply).unwrap();
            }
            Event::UserEvent(HostEvent::Menu(action)) => {
                steps.push("WM_COMMAND".into());
                view.evaluate_script(&action.script().unwrap()).unwrap();
            }
            _ => {}
        }
    });
    drop(view);
    drop(context);
    drop(window);
    // WebView2 may release its isolated profile asynchronously.
    let _ = fs::remove_dir_all(profile);
    assert_eq!(outcome, "test:passed", "Windows smoke steps: {steps:?}");
    assert_eq!(
        steps,
        [
            "menu:data",
            "menu:update",
            "test:click",
            "WM_COMMAND",
            "menu:update"
        ]
    );
}
