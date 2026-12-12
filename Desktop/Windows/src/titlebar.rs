// Keep WS_CAPTION and its DWM buttons. Extend only the top of the client area
// and cut the button rectangle out of Wry's child HWND so it cannot eat clicks.
use std::mem::size_of;
use tao::{platform::windows::WindowExtWindows, window::Window};
use windows::{
    Win32::{
        Foundation::{HWND, LPARAM, LRESULT, POINT, RECT, WPARAM},
        Graphics::{
            Dwm::{
                DWMWA_CAPTION_BUTTON_BOUNDS, DwmDefWindowProc, DwmExtendFrameIntoClientArea,
                DwmGetWindowAttribute,
            },
            Gdi::{CreatePolygonRgn, DeleteObject, SetWindowRgn, WINDING},
        },
        UI::{
            Controls::MARGINS,
            HiDpi::GetDpiForWindow,
            Shell::{DefSubclassProc, SetWindowSubclass},
            WindowsAndMessaging::{
                GetClientRect, GetMenu, IsIconic, SWP_FRAMECHANGED, SWP_NOACTIVATE, SWP_NOMOVE,
                SWP_NOSIZE, SWP_NOZORDER, SetWindowPos, WM_NCCALCSIZE,
            },
        },
    },
    core::{Error, Result},
};
use wry::{WebView, WebViewExtWindows};

unsafe extern "system" fn frame_proc(
    hwnd: HWND,
    message: u32,
    wp: WPARAM,
    lp: LPARAM,
    _: usize,
    _: usize,
) -> LRESULT {
    unsafe {
        // A real Win32 menu lives in the non-client frame. Never cover
        // its caption or hit targets with the WebView.
        if !GetMenu(hwnd).is_invalid() {
            return DefSubclassProc(hwnd, message, wp, lp);
        }
        if message == WM_NCCALCSIZE && lp.0 != 0 {
            // Both RECT and NCCALCSIZE_PARAMS start with the proposed window rect.
            // Preserve the default resize margins, including maximized overscan.
            let rect = lp.0 as *mut RECT;
            let outer = *rect;
            DefSubclassProc(hwnd, message, wp, lp);
            (*rect).top = outer.top + ((*rect).left - outer.left);
            return LRESULT(0);
        }
        let mut result = LRESULT::default();
        if DwmDefWindowProc(hwnd, message, wp, lp, &mut result).as_bool() {
            return result;
        }
        DefSubclassProc(hwnd, message, wp, lp)
    }
}

pub fn install(window: &Window) -> Result<()> {
    let hwnd = HWND(window.hwnd() as _);
    unsafe {
        SetWindowSubclass(hwnd, Some(frame_proc), 1, 0).ok()?;
        SetWindowPos(
            hwnd,
            None,
            0,
            0,
            0,
            0,
            SWP_NOACTIVATE | SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_FRAMECHANGED,
        )
    }
}

pub fn layout(
    window: &Window,
    view: &WebView,
) -> std::result::Result<(), Box<dyn std::error::Error>> {
    let hwnd = HWND(window.hwnd() as _);
    let inset;
    unsafe {
        if IsIconic(hwnd).as_bool() {
            return Ok(());
        }
        if !GetMenu(hwnd).is_invalid() {
            DwmExtendFrameIntoClientArea(hwnd, &MARGINS::default())?;
            if SetWindowRgn(view.hwnd(), None, true) == 0 {
                return Err(Error::from_thread().into());
            }
            view.evaluate_script(
                "document.documentElement?.style.setProperty('--caption-inset', '8px')",
            )?;
            return Ok(());
        }
        let scale = f64::from(GetDpiForWindow(hwnd).max(1)) / 96.0;
        let mut client = RECT::default();
        GetClientRect(hwnd, &mut client)?;
        let mut buttons = RECT::default();
        // DWM can only report valid bounds after the window first becomes visible.
        let measured = DwmGetWindowAttribute(
            hwnd,
            DWMWA_CAPTION_BUTTON_BOUNDS,
            (&raw mut buttons).cast(),
            size_of::<RECT>() as u32,
        )
        .is_ok();
        let (width, height) =
            if measured && buttons.right > buttons.left && buttons.bottom > buttons.top {
                (buttons.right - buttons.left, buttons.bottom - buttons.top)
            } else {
                ((138.0 * scale).ceil() as i32, (32.0 * scale).ceil() as i32)
            };
        inset = (f64::from(width) / scale).ceil() as i32 + 10;
        DwmExtendFrameIntoClientArea(
            hwnd,
            &MARGINS {
                cyTopHeight: height,
                ..Default::default()
            },
        )?;
        let right = client.right;
        let left = (right - width).max(0);
        let region = CreatePolygonRgn(
            &[
                POINT { x: 0, y: 0 },
                POINT { x: left, y: 0 },
                POINT { x: left, y: height },
                POINT {
                    x: right,
                    y: height,
                },
                POINT {
                    x: right,
                    y: client.bottom,
                },
                POINT {
                    x: 0,
                    y: client.bottom,
                },
            ],
            WINDING,
        );
        if region.is_invalid() {
            return Err(Error::from_thread().into());
        }
        // On success the system owns the region.
        if SetWindowRgn(view.hwnd(), Some(region), true) == 0 {
            let error = Error::from_thread();
            let _ = DeleteObject(region.into());
            return Err(error.into());
        }
    }
    view.evaluate_script(&format!(
        "document.documentElement?.style.setProperty('--caption-inset', '{inset}px')"
    ))?;
    Ok(())
}
