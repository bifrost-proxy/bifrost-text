// The renderer can ask for a dialog, but cannot supply its initial path,
// its filters, or grant itself access by returning a filename.
use crate::{bridge::Pick, export::Format};
use std::{
    ffi::OsString,
    os::windows::ffi::OsStringExt,
    path::{Path, PathBuf},
};
use tao::{platform::windows::WindowExtWindows, window::Window};
use windows::{
    Win32::{
        Foundation::{ERROR_CANCELLED, HWND},
        System::Com::{
            CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED, CoCreateInstance, CoInitializeEx,
            CoTaskMemFree, CoUninitialize,
        },
        UI::{
            Shell::{
                Common::COMDLG_FILTERSPEC, FOS_ALLNONSTORAGEITEMS, FOS_ALLOWMULTISELECT,
                FOS_DONTADDTORECENT, FOS_FILEMUSTEXIST, FOS_FORCEFILESYSTEM,
                FOS_NODEREFERENCELINKS, FOS_OVERWRITEPROMPT, FOS_PATHMUSTEXIST, FOS_PICKFOLDERS,
                FileOpenDialog, FileSaveDialog, IFileDialog, IFileOpenDialog, IShellItem,
                SHOpenFolderAndSelectItems, SHParseDisplayName, SIGDN_FILESYSPATH,
            },
            WindowsAndMessaging::{IDNO, IDYES, MB_ICONQUESTION, MB_YESNOCANCEL, MessageBoxW},
        },
    },
    core::{HRESULT, Interface, PCWSTR, w},
};

struct Apartment;
impl Apartment {
    fn new() -> windows::core::Result<Self> {
        unsafe {
            CoInitializeEx(None, COINIT_APARTMENTTHREADED).ok()?;
        }
        Ok(Self)
    }
}
impl Drop for Apartment {
    fn drop(&mut self) {
        unsafe { CoUninitialize() }
    }
}
fn path(item: &IShellItem) -> windows::core::Result<PathBuf> {
    unsafe {
        let display = item.GetDisplayName(SIGDN_FILESYSPATH)?;
        if display.is_null() {
            return Err(windows::core::Error::from_hresult(
                windows::Win32::Foundation::E_FAIL,
            ));
        }
        let path = PathBuf::from(OsString::from_wide(display.as_wide()));
        CoTaskMemFree(Some(display.as_ptr().cast()));
        Ok(path)
    }
}
pub fn choose(window: &Window, mode: Pick) -> Result<Vec<PathBuf>, &'static str> {
    let pick = || -> windows::core::Result<Vec<PathBuf>> {
        let _apartment = Apartment::new()?;
        // All COM calls, including destruction, stay on the Tao UI thread.
        unsafe {
            let class = if mode == Pick::Save {
                &FileSaveDialog
            } else {
                &FileOpenDialog
            };
            let dialog: IFileDialog = CoCreateInstance(class, None, CLSCTX_INPROC_SERVER)?;
            let (flags, title) = match mode {
                Pick::Folder => (FOS_PICKFOLDERS, w!("打开文件夹（只读）")),
                Pick::Open => (FOS_FILEMUSTEXIST | FOS_ALLOWMULTISELECT, w!("打开文档")),
                Pick::Save => (FOS_OVERWRITEPROMPT, w!("保存文档")),
            };
            dialog.SetOptions(
                (dialog.GetOptions()? & !FOS_ALLNONSTORAGEITEMS)
                    | flags
                    | FOS_FORCEFILESYSTEM
                    | FOS_PATHMUSTEXIST
                    | FOS_NODEREFERENCELINKS
                    | FOS_DONTADDTORECENT,
            )?;
            dialog.SetTitle(title)?;
            if mode != Pick::Folder {
                dialog.SetFileTypes(&[COMDLG_FILTERSPEC {
                    pszName: w!("Markdown / 文本"),
                    pszSpec: w!("*.md;*.markdown;*.mdx;*.mdown;*.mkd;*.qmd;*.txt"),
                }])?;
                dialog.SetDefaultExtension(w!("md"))?;
            }
            match dialog.Show(Some(HWND(window.hwnd() as _))) {
                Err(e) if e.code() == HRESULT::from_win32(ERROR_CANCELLED.0) => return Ok(vec![]),
                result => result?,
            }
            if mode == Pick::Open {
                let files = dialog.cast::<IFileOpenDialog>()?.GetResults()?;
                let count = files.GetCount()?;
                if count > 24 {
                    return Err(windows::core::Error::from_hresult(
                        windows::Win32::Foundation::E_INVALIDARG,
                    ));
                }
                (0..count).map(|i| path(&files.GetItemAt(i)?)).collect()
            } else {
                Ok(vec![path(&dialog.GetResult()?)?])
            }
        }
    };
    pick().map_err(|_| "无法在 Windows 中选择文档或文件夹（最多 24 个文件）")
}

pub fn export(window: &Window, kind: Format, name: &str) -> Result<Option<PathBuf>, &'static str> {
    let choose = || -> windows::core::Result<Option<PathBuf>> {
        let _apartment = Apartment::new()?;
        unsafe {
            let (title, label, spec, ext) = match kind {
                Format::Pdf => (w!("导出 PDF"), w!("PDF 文档"), w!("*.pdf"), w!("pdf")),
                Format::Html => (w!("导出 HTML"), w!("HTML 文件"), w!("*.html"), w!("html")),
                Format::Text => (
                    w!("导出 UTF-8 文本"),
                    w!("文本文件"),
                    w!("*.txt"),
                    w!("txt"),
                ),
            };
            let dialog: IFileDialog =
                CoCreateInstance(&FileSaveDialog, None, CLSCTX_INPROC_SERVER)?;
            dialog.SetOptions(
                (dialog.GetOptions()? & !FOS_ALLNONSTORAGEITEMS)
                    | FOS_FORCEFILESYSTEM
                    | FOS_PATHMUSTEXIST
                    | FOS_NODEREFERENCELINKS
                    | FOS_OVERWRITEPROMPT
                    | FOS_DONTADDTORECENT,
            )?;
            dialog.SetTitle(title)?;
            dialog.SetFileTypes(&[COMDLG_FILTERSPEC {
                pszName: label,
                pszSpec: spec,
            }])?;
            dialog.SetDefaultExtension(ext)?;
            let wide = name.encode_utf16().chain([0]).collect::<Vec<_>>();
            dialog.SetFileName(PCWSTR(wide.as_ptr()))?;
            match dialog.Show(Some(HWND(window.hwnd() as _))) {
                Err(e) if e.code() == HRESULT::from_win32(ERROR_CANCELLED.0) => Ok(None),
                outcome => {
                    outcome?;
                    Ok(Some(path(&dialog.GetResult()?)?))
                }
            }
        }
    };
    choose().map_err(|_| "无法打开导出位置选择器")
}

pub fn themes(workspace: &Path) -> Result<(), &'static str> {
    use std::os::windows::fs::MetadataExt;
    let fail = "主题目录不可用";
    let root = workspace.canonicalize().map_err(|_| fail)?;
    let folder = root.join("themes");
    match std::fs::create_dir(&folder) {
        Err(e) if e.kind() != std::io::ErrorKind::AlreadyExists => return Err(fail),
        _ => {}
    }
    let meta = folder.symlink_metadata().map_err(|_| fail)?;
    if !meta.is_dir()
        || meta.file_attributes() & 0x400 != 0
        || folder.canonicalize().map_err(|_| fail)? != folder
    {
        return Err(fail);
    }
    reveal(&folder)
}

// In-process allowlists validate the destination before calling Explorer.
// The PIDL carries only the exact path; no shell command line is built.
pub fn reveal(target: &Path) -> Result<(), &'static str> {
    let fail = "无法在资源管理器中显示文件";
    let _apartment = Apartment::new().map_err(|_| fail)?;
    let wide = std::os::windows::ffi::OsStrExt::encode_wide(target.as_os_str())
        .chain([0])
        .collect::<Vec<_>>();
    unsafe {
        let mut pidl = std::ptr::null_mut();
        SHParseDisplayName(PCWSTR(wide.as_ptr()), None, &mut pidl, 0, None).map_err(|_| fail)?;
        if pidl.is_null() {
            return Err(fail);
        }
        let result = SHOpenFolderAndSelectItems(pidl, None, 0);
        CoTaskMemFree(Some(pidl.cast()));
        result.map_err(|_| fail)
    }
}

pub fn confirm(window: &Window, prompt: &str, detail: &str) -> u8 {
    let wide = format!("{prompt}\n\n{detail}\n\n是：保存　否：不保存　取消：返回编辑")
        .encode_utf16()
        .chain([0])
        .collect::<Vec<_>>();
    match unsafe {
        MessageBoxW(
            Some(HWND(window.hwnd() as _)),
            PCWSTR(wide.as_ptr()),
            w!("Bdoc"),
            MB_YESNOCANCEL | MB_ICONQUESTION,
        )
    } {
        IDYES => 0,
        IDNO => 1,
        _ => 2,
    }
}
