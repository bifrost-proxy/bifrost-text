use super::MAX_DOC;
use rustix::fd::OwnedFd;
use rustix::fs::{Dir, FileType, Mode, OFlags, fstat, open, openat};
use std::{fs::File, path::Path};

pub(super) type Directory = OwnedFd;
fn flags() -> OFlags {
    OFlags::RDONLY | OFlags::NOFOLLOW | OFlags::CLOEXEC | OFlags::NONBLOCK
}

pub(super) fn valid_component(name: &str) -> bool {
    !name.is_empty() && !name.starts_with('.')
}
pub(super) fn open_root(path: &Path) -> Result<Directory, &'static str> {
    open(path, flags() | OFlags::DIRECTORY, Mode::empty()).map_err(|_| "无法打开已选目录")
}
pub(super) fn open_child_dir(dir: &Directory, name: &str) -> Result<Directory, &'static str> {
    openat(dir, name, flags() | OFlags::DIRECTORY, Mode::empty()).map_err(|_| "无法读取子目录")
}
pub(super) fn open_child_file(dir: &Directory, name: &str) -> Result<File, &'static str> {
    openat(dir, name, flags(), Mode::empty())
        .map(File::from)
        .map_err(|_| "无法打开目录中的文件")
}
pub(super) fn checked(file: &File) -> Result<(u64, i64), &'static str> {
    let s = fstat(file).map_err(|_| "无法读取文件属性")?;
    if FileType::from_raw_mode(s.st_mode) != FileType::RegularFile
        || s.st_nlink != 1
        || s.st_size < 0
        || s.st_size as u64 > MAX_DOC
    {
        return Err("拒绝链接、非常规文件或超限文件");
    }
    Ok((
        s.st_size as u64,
        s.st_mtime
            .saturating_mul(1000)
            .saturating_add(s.st_mtime_nsec / 1_000_000),
    ))
}
pub(super) fn list(
    dir: &Directory,
    seen: &mut usize,
    cap: usize,
) -> Result<Vec<(String, bool)>, &'static str> {
    let mut result = Vec::new();
    for entry in Dir::read_from(dir).map_err(|_| "无法遍历目录")? {
        let entry = entry.map_err(|_| "无法遍历目录")?;
        *seen += 1;
        if *seen > cap {
            return Err("目录项太多，请选择更小的目录");
        }
        let Ok(name) = entry.file_name().to_str() else {
            continue;
        };
        let ty = entry.file_type();
        if valid_component(name) && matches!(ty, FileType::RegularFile | FileType::Directory) {
            result.push((name.to_owned(), ty == FileType::Directory));
        }
    }
    Ok(result)
}
