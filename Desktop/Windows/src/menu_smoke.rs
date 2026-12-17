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
    let mut exports = crate::export::Exports::default();
    let mut printer = printing::Printer::new(events.create_proxy());
    let pdf = profile.join("双语文档.pdf");
    let mut previous = None;
    let mut guard = None;
    let deadline = Instant::now() + Duration::from_secs(95);
    let mut outcome = String::new();
    let mut steps = vec![];
    events.run_return(|event, target, flow| {
        if Instant::now() >= deadline {
            *flow = ControlFlow::Exit;
            return;
        }
        *flow = ControlFlow::WaitUntil(deadline);
        match event {
            Event::UserEvent(HostEvent::Ipc(message, _)) if message.starts_with("test:") => {
                outcome = message;
                *flow = ControlFlow::Exit;
            }
            Event::UserEvent(HostEvent::Print(step)) => {
                if let Some(reply) = printer.step(step, &mut exports) {
                    view.evaluate_script(&reply).unwrap();
                }
            }
            Event::UserEvent(HostEvent::Ipc(message, received)) => {
                let reply = bridge::route(ENTRY, &message, |id, _, channel, args| {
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
                        "test:pdf" => assert!(menu.smoke("export.pdf")),
                        "dialog:save" => {
                            let chosen = if pdf.exists() {
                                let saved = fs::read(&pdf).unwrap();
                                assert!(saved.starts_with(b"%PDF-"));
                                previous = Some(saved);
                                None
                            } else {
                                Some(pdf.clone())
                            };
                            return exports
                                .pick(args, |kind, _| {
                                    assert_eq!(kind, crate::export::Format::Pdf);
                                    Ok(chosen)
                                })
                                .map(Some);
                        }
                        "test:lock" => {
                            use std::os::windows::fs::OpenOptionsExt;
                            use windows::Win32::Storage::FileSystem::FILE_SHARE_READ;
                            assert_eq!(fs::read(&pdf).unwrap(), *previous.as_ref().unwrap());
                            guard = Some(
                                fs::OpenOptions::new()
                                    .read(true)
                                    .share_mode(FILE_SHARE_READ.0)
                                    .open(&pdf)
                                    .unwrap(),
                            );
                        }
                        "test:unlock" => {
                            assert_eq!(fs::read(&pdf).unwrap(), *previous.as_ref().unwrap());
                            drop(guard.take().unwrap());
                        }
                        "export:pdf" => {
                            assert!(!printer.busy());
                            let page = exports.pages(channel, args, &printing::today())?;
                            return printer.start(target, &mut context, id, page, received);
                        }
                        _ => return Err("Unexpected fixture channel"),
                    }
                    Ok(Some(Value::Null))
                });
                if let Some(reply) = reply {
                    view.evaluate_script(&reply).unwrap();
                }
            }
            Event::UserEvent(HostEvent::Menu(action)) => {
                steps.push("WM_COMMAND".into());
                view.evaluate_script(&action.script().unwrap()).unwrap();
            }
            _ => {}
        }
    });
    drop(printer);
    drop(view);
    drop(context);
    drop(window);

    assert_eq!(outcome, "test:passed", "Windows smoke steps: {steps:?}");
    assert_eq!(
        steps,
        [
            "menu:data",
            "menu:update",
            "test:click",
            "WM_COMMAND",
            "menu:update",
            "test:pdf",
            "WM_COMMAND",
            "dialog:save",
            "export:pdf",
            "dialog:save",
            "test:lock",
            "export:pdf",
            "test:unlock",
            "export:pdf"
        ]
    );
    assert_ne!(fs::read(&pdf).unwrap(), previous.unwrap());
    // Re-open the newly committed output with an independent Windows PDF parser.
    std::thread::spawn(move || {
        use windows::{
            Data::Pdf::PdfDocument,
            Storage::StorageFile,
            Win32::System::WinRT::{RO_INIT_MULTITHREADED, RoInitialize, RoUninitialize},
            core::HSTRING,
        };
        unsafe { RoInitialize(RO_INIT_MULTITHREADED).unwrap() };
        {
            let file = StorageFile::GetFileFromPathAsync(&HSTRING::from(pdf.to_str().unwrap()))
                .unwrap()
                .join()
                .unwrap();
            let parsed = PdfDocument::LoadFromFileAsync(&file)
                .unwrap()
                .join()
                .unwrap();
            let count = parsed.PageCount().unwrap();
            assert!(count >= 3, "expected a multipage PDF, got {count} pages");
            for i in [0, count - 1] {
                let page = parsed.GetPage(i).unwrap();
                let size = page.Size().unwrap();
                assert!(size.Width > size.Height, "expected landscape");
                page.PreparePageAsync().unwrap().join().unwrap();
                page.Close().unwrap();
            }
        }
        unsafe { RoUninitialize() };
    })
    .join()
    .unwrap();
    // WebView2 may release its isolated profile asynchronously.
    let _ = fs::remove_dir_all(profile);
}
