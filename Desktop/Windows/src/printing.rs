// One disposable WebView2 per print job, with no editor bridge. WebView2 never
// sees the destination: only a completed, bounded stream can enter the same
// guarded save path used by other export formats.
use super::HostEvent;
use crate::{
    bridge,
    export::{Exports, pages::Page},
};
use serde_json::Value;
use std::{
    cell::Cell,
    rc::Rc,
    time::{Duration, Instant},
};
use tao::{
    dpi::LogicalSize,
    event_loop::{EventLoopProxy, EventLoopWindowTarget},
    window::{Window, WindowBuilder, WindowId},
};
use webview2_com::{
    Microsoft::Web::WebView2::Win32::*, NavigationCompletedEventHandler,
    PrintToPdfStreamCompletedHandler, WebResourceRequestedEventHandler, take_pwstr,
};
use windows::{
    Win32::{
        System::{Com::IStream, SystemInformation::GetLocalTime},
        UI::Shell::SHCreateMemStream,
    },
    core::{BOOL, HSTRING, Interface, PWSTR, w},
};
use wry::{
    NewWindowResponse, PermissionResponse, WebContext, WebView, WebViewBuilder,
    WebViewBuilderExtWindows, WebViewExtWindows,
};

const URL: &str = "http://bdoc-print.localhost/document";
const FAILED: &str = "无法生成文档，请检查 WebView2 或缩小导出内容";
const BUSY: &str = "请先完成当前导出或关闭打印预览";
const DEADLINE: Duration = Duration::from_secs(25);
pub enum Step {
    Loaded(u64, bool),
    Rendered(u64, Result<Vec<u8>, &'static str>),
}

fn read_stream(stream: IStream) -> Result<Vec<u8>, &'static str> {
    let mut bytes = Vec::new();
    let mut chunk = [0u8; 16384];
    loop {
        let mut size = 0;
        // ISequentialStream::Read may return S_FALSE with the final bytes.
        let status = unsafe {
            stream.Read(
                chunk.as_mut_ptr().cast(),
                chunk.len() as u32,
                Some(&mut size),
            )
        };
        if status.is_err()
            || size as usize > chunk.len()
            || bytes.len() + size as usize > bridge::MAX_MESSAGE
        {
            return Err(FAILED);
        }
        bytes.extend_from_slice(&chunk[..size as usize]);
        if size == 0 || status.0 == 1 {
            break;
        }
    }
    Ok(bytes)
}

fn serve(
    view: &WebView,
    source: &str,
    serial: u64,
    proxy: EventLoopProxy<HostEvent>,
) -> windows::core::Result<()> {
    // All COM calls stay on the owning STA. No script, host objects, Web
    // messages, or arbitrary URL loads are permitted on this surface.
    unsafe {
        let core = view.webview();
        let settings = core.Settings()?;
        settings.SetAreHostObjectsAllowed(false)?;
        settings.SetIsWebMessageEnabled(false)?;
        settings.SetIsBuiltInErrorPageEnabled(false)?;
        let env = view.environment();
        let content =
            SHCreateMemStream(Some(source.as_bytes())).ok_or_else(windows::core::Error::empty)?;
        let response=env.CreateWebResourceResponse(&content,200,w!("OK"), w!("Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-DNS-Prefetch-Control: off\r\nContent-Security-Policy: default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'none'; object-src 'none'\r\n"))?;
        let deny = env.CreateWebResourceResponse(
            None,
            403,
            w!("Forbidden"),
            w!("Cache-Control: no-store\r\n"),
        )?;
        core.AddWebResourceRequestedFilter(w!("*"), COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL)?;
        let mut cookie = 0;
        let served = Rc::new(Cell::new(false));
        let once = served.clone();
        core.add_WebResourceRequested(
            &WebResourceRequestedEventHandler::create(Box::new(move |_, args| {
                if let Some(args) = args {
                    args.SetResponse(&deny)?;
                    let mut uri = PWSTR::null();
                    args.Request()?.Uri(&mut uri)?;
                    if take_pwstr(uri) == URL && !once.get() {
                        args.SetResponse(&response)?;
                        once.set(true);
                    }
                }
                Ok(())
            })),
            &mut cookie,
        )?;
        core.add_NavigationCompleted(
            &NavigationCompletedEventHandler::create(Box::new(move |_, args| {
                let mut ok = BOOL::default();
                if let Some(args) = args {
                    args.IsSuccess(&mut ok)?;
                }
                let _ = proxy.send_event(HostEvent::Print(Step::Loaded(
                    serial,
                    ok.as_bool() && served.get(),
                )));
                Ok(())
            })),
            &mut cookie,
        )?;
        core.Navigate(&HSTRING::from(URL))
    }
}

struct Job {
    // Drop the WebView before its parent window.
    view: WebView,
    window: Window,
    page: Page,
    serial: u64,
    id: u64,
    deadline: Instant,
    started: bool,
}
impl Job {
    fn render(&self, proxy: EventLoopProxy<HostEvent>) -> windows::core::Result<()> {
        let serial = self.serial;
        let page = &self.page;
        unsafe {
            let core: ICoreWebView2_16 = self.view.webview().cast()?;
            if page.token.is_none() {
                self.window.set_visible(true);
                self.window.set_focus();
                return core.ShowPrintUI(COREWEBVIEW2_PRINT_DIALOG_KIND_SYSTEM);
            }
            let env: ICoreWebView2Environment6 = self.view.environment().cast()?;
            let settings = env.CreatePrintSettings()?;
            settings.SetPageWidth(page.width)?;
            settings.SetPageHeight(page.height)?;
            settings.SetOrientation(if page.landscape {
                COREWEBVIEW2_PRINT_ORIENTATION_LANDSCAPE
            } else {
                COREWEBVIEW2_PRINT_ORIENTATION_PORTRAIT
            })?;
            settings.SetMarginLeft(page.margin)?;
            settings.SetMarginRight(page.margin)?;
            settings.SetMarginTop(page.margin)?;
            settings.SetMarginBottom(page.margin)?;
            settings.SetShouldPrintBackgrounds(true)?;
            settings.SetShouldPrintHeaderAndFooter(false)?;
            let handler =
                PrintToPdfStreamCompletedHandler::create(Box::new(move |status, stream| {
                    let bytes = status
                        .map_err(|_| FAILED)
                        .and_then(|_| stream.ok_or(FAILED))
                        .and_then(read_stream);
                    let _ = proxy.send_event(HostEvent::Print(Step::Rendered(serial, bytes)));
                    Ok(())
                }));
            core.PrintToPdfStream(&settings, &handler)
        }
    }
}

pub struct Printer {
    proxy: EventLoopProxy<HostEvent>,
    serial: u64,
    current: Option<Job>,
    preview: Option<Job>,
}
impl Printer {
    pub fn new(proxy: EventLoopProxy<HostEvent>) -> Self {
        Self {
            proxy,
            serial: 0,
            current: None,
            preview: None,
        }
    }
    pub fn deadline(&self) -> Option<Instant> {
        self.current.as_ref().map(|j| j.deadline)
    }
    pub fn timed_out(&mut self) -> Option<String> {
        if self.deadline().is_some_and(|at| Instant::now() >= at) {
            return bridge::reply(self.current.take()?.id, Err("导出超时，未保存"));
        }
        None
    }
    pub fn close_preview(&mut self, id: WindowId) {
        if self
            .preview
            .as_ref()
            .is_some_and(|job| job.window.id() == id)
        {
            self.preview = None;
        }
    }
    pub fn busy(&self) -> bool {
        self.current.is_some()
    }
    pub fn start(
        &mut self,
        events: &EventLoopWindowTarget<HostEvent>,
        context: &mut WebContext,
        id: u64,
        page: Page,
        received: Instant,
    ) -> Result<Option<Value>, &'static str> {
        if self.busy() || (page.token.is_none() && self.preview.is_some()) {
            return Err(BUSY);
        }
        let deadline = received + DEADLINE;
        if Instant::now() >= deadline {
            return Err(FAILED);
        }
        self.serial += 1;
        let window = WindowBuilder::new()
            .with_title("Bdoc · 打印预览 / Print Preview")
            .with_inner_size(LogicalSize::new(850., 950.))
            .with_visible(false)
            .build(events)
            .map_err(|_| FAILED)?;
        let navigated = Cell::new(false);
        let view = WebViewBuilder::new_with_web_context(context)
            .with_additional_browser_args("")
            .with_focused(false)
            .with_devtools(false)
            .with_incognito(true)
            .with_general_autofill_enabled(false)
            .with_browser_accelerator_keys(false)
            .with_browser_extensions_enabled(false)
            .with_javascript_disabled()
            .with_default_context_menus(false)
            .with_drag_drop_handler(|_| true)
            .with_download_started_handler(|_, _| false)
            .with_new_window_req_handler(|_, _| NewWindowResponse::Deny)
            .with_permission_handler(|_| PermissionResponse::Deny)
            .with_navigation_handler(move |uri| uri == URL && !navigated.replace(true))
            .build(&window)
            .map_err(|_| FAILED)?;
        serve(&view, &page.markup, self.serial, self.proxy.clone()).map_err(|_| FAILED)?;
        self.current = Some(Job {
            view,
            window,
            page,
            serial: self.serial,
            id,
            deadline,
            started: false,
        });
        Ok(None)
    }

    pub fn step(&mut self, step: Step, exports: &mut Exports) -> Option<String> {
        if let Some(reply) = self.timed_out() {
            return Some(reply);
        }
        let job = self.current.as_mut()?;
        let id = job.id;
        match step {
            Step::Loaded(serial, ok) if serial == job.serial && !job.started => {
                job.started = true;
                let printing = job.page.token.is_none();
                if !ok || job.render(self.proxy.clone()).is_err() {
                    self.current = None;
                    return bridge::reply(id, Err(FAILED));
                }
                if printing {
                    // ShowPrintUI reports that the dialog was dispatched, not
                    // that a printer accepted the job. Leave its owner alive
                    // until the user closes this standalone preview.
                    self.preview = self.current.take();
                    return bridge::reply(id, Ok(Value::Null));
                }
                None
            }
            Step::Rendered(serial, result) if serial == job.serial && job.started => {
                let job = self.current.take()?;
                let result = result.and_then(|bytes| {
                    exports.publish_pdf(job.page.token.as_deref().ok_or(FAILED)?, &bytes)
                });
                bridge::reply(id, result)
            }
            _ => None,
        }
    }
}

pub fn today() -> String {
    let date = unsafe { GetLocalTime() };
    format!("{:04}-{:02}-{:02}", date.wYear, date.wMonth, date.wDay)
}
