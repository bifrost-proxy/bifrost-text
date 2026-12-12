//! The selected folder is represented by an open directory handle. Each
//! descendant opens as one validated component relative to its parent handle.
//! Enumeration uses the handle too; never resolve a path assembled by IPC.
use super::MAX_DOC;
use std::{
    fs::File,
    io,
    mem::{offset_of, size_of},
    os::windows::io::{AsRawHandle, FromRawHandle},
    path::{Component, Path, Prefix},
    ptr::{null, null_mut},
};
use windows_sys::{
    Wdk::{
        Foundation::OBJECT_ATTRIBUTES,
        Storage::FileSystem::{
            FILE_DIRECTORY_FILE, FILE_NON_DIRECTORY_FILE, FILE_OPEN_REPARSE_POINT,
            FILE_SYNCHRONOUS_IO_NONALERT, NtOpenFile,
        },
    },
    Win32::{
        Foundation::{
            ERROR_NO_MORE_FILES, HANDLE, INVALID_HANDLE_VALUE, OBJ_DONT_REPARSE, UNICODE_STRING,
        },
        Storage::FileSystem::{
            BY_HANDLE_FILE_INFORMATION, CreateFileW, FILE_ATTRIBUTE_DEVICE,
            FILE_ATTRIBUTE_DIRECTORY, FILE_ATTRIBUTE_OFFLINE, FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS,
            FILE_ATTRIBUTE_REPARSE_POINT, FILE_FLAG_BACKUP_SEMANTICS, FILE_FLAG_OPEN_REPARSE_POINT,
            FILE_ID_BOTH_DIR_INFO, FILE_LIST_DIRECTORY, FILE_NAME_OPENED, FILE_READ_ATTRIBUTES,
            FILE_READ_DATA, FILE_SHARE_READ, FILE_SHARE_WRITE, FILE_TYPE_DISK,
            FileIdBothDirectoryInfo, FileIdBothDirectoryRestartInfo, GetDriveTypeW,
            GetFileInformationByHandle, GetFileInformationByHandleEx, GetFileType,
            GetFinalPathNameByHandleW, OPEN_EXISTING, SYNCHRONIZE, VOLUME_NAME_GUID,
        },
        System::{IO::IO_STATUS_BLOCK, WindowsProgramming::DRIVE_FIXED},
    },
};

pub(super) type Directory = File;
const FORBIDDEN_ATTRIBUTES: u32 = FILE_ATTRIBUTE_DEVICE
    | FILE_ATTRIBUTE_OFFLINE
    | FILE_ATTRIBUTE_REPARSE_POINT
    | FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS;
const SHARE: u32 = FILE_SHARE_READ | FILE_SHARE_WRITE;
const TIMESTAMP_BIAS_MS: u64 = 11_644_473_600_000;

pub(super) use super::windows_names::valid_component;

pub(super) fn open_root(path: &Path) -> Result<Directory, &'static str> {
    let mut parts = path.components();
    let Some(Component::Prefix(prefix)) = parts.next() else {
        return Err("请选择本地固定磁盘上的文件夹");
    };
    // Refuse UNC, network mappings, namespace/device paths, mounted folders
    // and cloud placeholders. No strips or canonicalization of user input.
    let Prefix::Disk(drive) = prefix.kind() else {
        return Err("请选择本地固定磁盘上的文件夹");
    };
    if parts.next() != Some(Component::RootDir) {
        return Err("无效的目录地址");
    }
    let volume = [u16::from(drive), u16::from(b':'), u16::from(b'\\'), 0];
    // SAFETY: volume is a NUL-terminated drive root; null options are permitted.
    let root = unsafe {
        if GetDriveTypeW(volume.as_ptr()) != DRIVE_FIXED {
            return Err("请选择本地固定磁盘上的文件夹");
        }
        CreateFileW(
            volume.as_ptr(),
            FILE_LIST_DIRECTORY | FILE_READ_ATTRIBUTES | SYNCHRONIZE,
            SHARE,
            null(),
            OPEN_EXISTING,
            FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT,
            null_mut(),
        )
    };
    if root == INVALID_HANDLE_VALUE || root.is_null() {
        return Err("无法打开本地磁盘");
    }
    // SAFETY: CreateFileW allocated a unique, non-inheritable disk handle.
    let mut dir = unsafe { File::from_raw_handle(root) };
    attributes(&dir, true)?;
    // Refuse a SUBST drive and any other prefix not rooted at a bare local
    // volume. FileNameOpened avoids normalized-name lookup through ancestors.
    let mut name = [0_u16; 128];
    // SAFETY: valid live handle and writable UTF-16 output buffer.
    let n = unsafe {
        GetFinalPathNameByHandleW(
            dir.as_raw_handle(),
            name.as_mut_ptr(),
            name.len() as u32,
            FILE_NAME_OPENED | VOLUME_NAME_GUID,
        )
    } as usize;
    let actual = name
        .get(..n)
        .and_then(|units| String::from_utf16(units).ok())
        .unwrap_or_default();
    if !actual.starts_with(r"\\?\Volume{") || !actual.ends_with(r"}\") || actual.len() != 49 {
        return Err("无法验证本地卷的根目录");
    }
    let mut count = 0;
    for part in parts {
        let Component::Normal(part) = part else {
            return Err("无效的目录地址");
        };
        let part = part.to_str().ok_or("不支持此目录名称")?;
        dir = open_child_dir(&dir, part)?;
        count += 1;
    }
    if count == 0 {
        return Err("请选择一个目录，不支持整盘授权");
    }
    Ok(dir)
}

fn relative(dir: &Directory, name: &str, is_directory: bool) -> Result<File, &'static str> {
    if !valid_component(name) {
        return Err("不支持此文件名");
    }
    let units = name.encode_utf16().collect::<Vec<_>>();
    let size = (units.len() * size_of::<u16>()) as u16;
    let name = UNICODE_STRING {
        Length: size,
        MaximumLength: size,
        Buffer: units.as_ptr().cast_mut(),
    };
    let obj = OBJECT_ATTRIBUTES {
        Length: size_of::<OBJECT_ATTRIBUTES>() as u32,
        RootDirectory: dir.as_raw_handle(),
        ObjectName: &name,
        Attributes: OBJ_DONT_REPARSE,
        SecurityDescriptor: null(),
        SecurityQualityOfService: null(),
    };
    let mut io = IO_STATUS_BLOCK::default();
    let mut out: HANDLE = null_mut();
    // SAFETY: all pointers exist through this synchronous read-only open.
    // The NT path is one validated relative name, not a Win32 path string.
    let status = unsafe {
        NtOpenFile(
            &mut out,
            FILE_READ_DATA | FILE_READ_ATTRIBUTES | SYNCHRONIZE,
            &obj,
            &mut io,
            SHARE,
            FILE_SYNCHRONOUS_IO_NONALERT
                | FILE_OPEN_REPARSE_POINT
                | if is_directory {
                    FILE_DIRECTORY_FILE
                } else {
                    FILE_NON_DIRECTORY_FILE
                },
        )
    };
    if status != 0 || out.is_null() || out == INVALID_HANDLE_VALUE {
        return Err("无法打开目录中的项目");
    }
    // SAFETY: successful NtOpenFile returns a new, owned non-inheritable handle.
    let file = unsafe { File::from_raw_handle(out) };
    attributes(&file, is_directory)?;
    Ok(file)
}

pub(super) fn open_child_dir(dir: &Directory, name: &str) -> Result<Directory, &'static str> {
    relative(dir, name, true)
}
pub(super) fn open_child_file(dir: &Directory, name: &str) -> Result<File, &'static str> {
    relative(dir, name, false)
}

fn attributes(file: &File, directory: bool) -> Result<BY_HANDLE_FILE_INFORMATION, &'static str> {
    let mut info = BY_HANDLE_FILE_INFORMATION::default();
    // SAFETY: File holds a live kernel handle; info is writable and correctly sized.
    let ok = unsafe {
        GetFileType(file.as_raw_handle()) == FILE_TYPE_DISK
            && GetFileInformationByHandle(file.as_raw_handle(), &mut info) != 0
    };
    if !ok
        || (info.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY != 0) != directory
        || info.dwFileAttributes & FORBIDDEN_ATTRIBUTES != 0
        || (!directory && info.nNumberOfLinks != 1)
    {
        return Err("拒绝链接、占位文件、设备或非常规文件");
    }
    Ok(info)
}

pub(super) fn checked(file: &File) -> Result<(u64, i64), &'static str> {
    let info = attributes(file, false)?;
    let size = (u64::from(info.nFileSizeHigh) << 32) | u64::from(info.nFileSizeLow);
    if size > MAX_DOC {
        return Err("文档超限");
    }
    let ticks = (u64::from(info.ftLastWriteTime.dwHighDateTime) << 32)
        | u64::from(info.ftLastWriteTime.dwLowDateTime);
    let millis = (ticks / 10_000).saturating_sub(TIMESTAMP_BIAS_MS) as i64;
    Ok((size, millis))
}

pub(super) fn list(
    dir: &Directory,
    seen: &mut usize,
    cap: usize,
) -> Result<Vec<(String, bool)>, &'static str> {
    const NAME: usize = offset_of!(FILE_ID_BOTH_DIR_INFO, FileName);
    const LEN: usize = offset_of!(FILE_ID_BOTH_DIR_INFO, FileNameLength);
    const ATTR: usize = offset_of!(FILE_ID_BOTH_DIR_INFO, FileAttributes);
    #[repr(align(8))]
    struct Buffer([u8; 16 * 1024]);
    let mut buffer = Buffer([0; 16 * 1024]);
    let mut result = Vec::new();
    let mut class = FileIdBothDirectoryRestartInfo;
    loop {
        buffer.0.fill(0);
        // SAFETY: the mutable buffer is initialized, aligned to 8 bytes,
        // and exclusive while Windows populates it using the directory handle.
        if unsafe {
            GetFileInformationByHandleEx(
                dir.as_raw_handle(),
                class,
                buffer.0.as_mut_ptr().cast(),
                buffer.0.len() as u32,
            )
        } == 0
        {
            if io::Error::last_os_error().raw_os_error() == Some(ERROR_NO_MORE_FILES as i32) {
                return Ok(result);
            }
            return Err("无法遍历目录");
        }
        class = FileIdBothDirectoryInfo;
        let mut record: &[u8] = &buffer.0;
        loop {
            *seen += 1;
            if *seen > cap {
                return Err("目录项太多，请选择更小的目录");
            }
            let field = |i: usize| {
                record
                    .get(i..i + 4)
                    .map(|b| u32::from_le_bytes(b.try_into().unwrap()))
                    .ok_or("目录记录不完整")
            };
            let next = field(0)? as usize;
            let len = field(LEN)? as usize;
            let attr = field(ATTR)?;
            let size = NAME + len;
            if len == 0
                || !len.is_multiple_of(2)
                || size > record.len()
                || (next != 0
                    && (!next.is_multiple_of(8) || next < size || next > record.len() - NAME))
            {
                return Err("目录记录不完整");
            }
            if attr & FORBIDDEN_ATTRIBUTES == 0 {
                let utf16: Vec<_> = record[NAME..size]
                    .as_chunks::<2>()
                    .0
                    .iter()
                    .map(|b| u16::from_le_bytes(*b))
                    .collect();
                if let Ok(name) = String::from_utf16(&utf16)
                    && valid_component(&name)
                {
                    result.push((name, attr & FILE_ATTRIBUTE_DIRECTORY != 0));
                }
            }
            if next == 0 {
                break;
            }
            record = &record[next..];
        }
    }
}
