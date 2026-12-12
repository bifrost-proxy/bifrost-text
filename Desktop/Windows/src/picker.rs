// The renderer can request a picker, but cannot name or grant a system path.
use std::{ffi::OsString, os::windows::ffi::OsStringExt, path::PathBuf};
use tao::{platform::windows::WindowExtWindows, window::Window};
use windows::{
    Win32::{
        Foundation::{ERROR_CANCELLED, HWND},
        System::Com::{
            CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED, CoCreateInstance, CoInitializeEx,
            CoTaskMemFree, CoUninitialize,
        },
        UI::Shell::{
            FOS_ALLNONSTORAGEITEMS, FOS_DONTADDTORECENT, FOS_FORCEFILESYSTEM,
            FOS_NODEREFERENCELINKS, FOS_PATHMUSTEXIST, FOS_PICKFOLDERS, FileOpenDialog,
            IFileOpenDialog, SIGDN_FILESYSPATH,
        },
    },
    core::{HRESULT, w},
};

pub fn folder(window: &Window) -> Result<Option<PathBuf>, &'static str> {
    struct Apartment;
    impl Drop for Apartment {
        fn drop(&mut self) {
            // SAFETY: Apartment is local to this call on the originating UI thread
            // and is constructed only when CoInitializeEx succeeded.
            unsafe { CoUninitialize() };
        }
    }

    let pick = || -> windows::core::Result<Option<PathBuf>> {
        // SAFETY: the window and modal dialog are used on the Tao thread.
        // The returned path is copied before freeing the COM allocation.
        unsafe {
            CoInitializeEx(None, COINIT_APARTMENTTHREADED).ok()?;
            let _apartment = Apartment;
            let dialog: IFileOpenDialog =
                CoCreateInstance(&FileOpenDialog, None, CLSCTX_INPROC_SERVER)?;
            let flags = dialog.GetOptions()? & !FOS_ALLNONSTORAGEITEMS;
            dialog.SetOptions(
                flags
                    | FOS_PICKFOLDERS
                    | FOS_FORCEFILESYSTEM
                    | FOS_PATHMUSTEXIST
                    | FOS_NODEREFERENCELINKS
                    | FOS_DONTADDTORECENT,
            )?;
            dialog.SetTitle(w!("打开文件夹（只读）"))?;
            match dialog.Show(Some(HWND(window.hwnd() as *mut _))) {
                Err(e) if e.code() == HRESULT::from_win32(ERROR_CANCELLED.0) => return Ok(None),
                result => result?,
            }
            let display = dialog.GetResult()?.GetDisplayName(SIGDN_FILESYSPATH)?;
            if display.is_null() {
                return Ok(None);
            }
            let path = PathBuf::from(OsString::from_wide(display.as_wide()));
            CoTaskMemFree(Some(display.as_ptr().cast()));
            Ok(Some(path))
        }
    };
    pick().map_err(|_| "无法打开 Windows 文件夹选择器")
}
