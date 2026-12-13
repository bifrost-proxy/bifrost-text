// Export handles are per window and separate from editor filesystem grants.
use base64::{Engine, engine::general_purpose::STANDARD};
use regex::{Regex, RegexBuilder};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::{
    fs::{self, File, OpenOptions},
    io::{self, Read, Write},
    path::{Path, PathBuf},
    sync::{
        LazyLock,
        atomic::{AtomicU64, Ordering},
    },
};

const LIMIT: usize = 8 * 1024 * 1024;
const INVALID: &str = "无效的导出参数或未授权的导出目标";
const CHANGED: &str = "导出目标已更改，请重新选择位置";
const IO: &str = "无法写入导出文件";
const HTML: &str = "无法安全导出此 HTML 内容";
const SLIDES_HASH: &str = "MvUx3vx39j8ynSSImbrYAsmYAUtJLFSQ98Z8Uy3qqIM=";
static NEXT: AtomicU64 = AtomicU64::new(1);
static HEAD: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(concat!(
        r#"\A<!doctype html>\n<html lang="(?:zh-CN|en)"#,
        r#""(?: data-theme="[a-zA-Z0-9_-]+" data-kind="(?:dark|light)")?>\n<head>"#
    ))
    .unwrap()
});
static ACTIVE: LazyLock<Regex> = LazyLock::new(|| {
    RegexBuilder::new(r#"<(?:iframe|object|embed|base|portal|fencedframe|frame|frameset)\b|<meta\b[^>]*http-equiv"#).case_insensitive(true).build().unwrap()
});
static SCRIPT: LazyLock<Regex> = LazyLock::new(|| {
    RegexBuilder::new(r#"<script\b"#)
        .case_insensitive(true)
        .build()
        .unwrap()
});

fn html(document: &str) -> Result<String, &'static str> {
    secure_markup(document, SLIDES_HASH)
}

fn secure_markup(document: &str, controller_hash: &str) -> Result<String, &'static str> {
    let head = HEAD.find(document).ok_or(HTML)?;
    if document.contains('\0') || ACTIVE.is_match(document) {
        return Err(HTML);
    }
    let policy = if let Some(script) = SCRIPT.find(document) {
        let tail = document
            .get(script.start()..)
            .and_then(|s| s.strip_prefix("<script>"))
            .ok_or(HTML)?;
        let (body, after) = tail.split_once("</script>").ok_or(HTML)?;
        if SCRIPT.is_match(after)
            || STANDARD.encode(Sha256::digest(body.as_bytes())) != controller_hash
        {
            return Err(HTML);
        }
        format!("'sha256-{controller_hash}'")
    } else {
        "'none'".into()
    };
    // The exact first <head> must precede all incoming markup. Other
    // document-supplied policy tags are rejected, not merged.
    let csp = format!(
        "default-src 'none'; base-uri 'none'; form-action 'none'; script-src {policy}; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'none'; object-src 'none'"
    );
    let mut output = String::from(document);
    output.insert_str(
        head.end(),
        &format!("\n<meta charset=\"utf-8\">\n<meta http-equiv=\"Content-Security-Policy\" content=\"{csp}\">"),
    );
    Ok(output.replace(
        "<meta name=\"generator\" content=\"Inkora\">",
        "<meta name=\"generator\" content=\"Bdoc\">",
    ))
}

pub fn math_css() -> Result<String, &'static str> {
    const ASSETS: &str = "bifrost://localhost/assets/";
    let read = |name: &str| {
        crate::bridge::resource("GET", &format!("{ASSETS}{name}"))
            .map(|(_, raw)| raw)
            .ok_or("导出数学样式不可用")
    };
    let css = std::str::from_utf8(read("index-CAHpGxz8.css")?).map_err(|_| HTML)?;
    let name = css.find("KaTeX_AMS").ok_or(HTML)?;
    let start = css[..name].rfind("@font-face").ok_or(HTML)?;
    let end = Regex::new(r"katexEqnNo mmlEqnNo;?\s*}")
        .unwrap()
        .find(&css[start..])
        .ok_or(HTML)?
        .end()
        + start;
    let source = &css[start..end];
    let faces = Regex::new(r"src:\s*url\(\./(KaTeX_[A-Za-z0-9_-]+\.woff2)\)[^;}]+").unwrap();
    let mut last = 0;
    let mut output = String::new();
    for hit in faces.captures_iter(source) {
        let matched = hit.get(0).ok_or(HTML)?;
        let name = hit.get(1).ok_or(HTML)?.as_str();
        output.push_str(&source[last..matched.start()]);
        output.push_str(&format!(
            "src:url(data:font/woff2;base64,{}) format('woff2')",
            STANDARD.encode(read(name)?)
        ));
        last = matched.end();
    }
    if last == 0 {
        return Err(HTML);
    }
    output.push_str(&source[last..]);
    let alternates = Regex::new(r",\s*url\(\./KaTeX_[^;}]*").unwrap();
    let output = alternates.replace_all(&output, "").into_owned();
    if output.contains("url(./KaTeX_") {
        return Err(HTML);
    }
    Ok(output)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Format {
    Html,
    Text,
    Pdf,
}

impl Format {
    pub fn extension(self) -> &'static str {
        match self {
            Self::Html => "html",
            Self::Pdf => "pdf",
            Self::Text => "txt",
        }
    }
}

fn filename(name: &str, kind: Format) -> Option<&str> {
    // Reject NTFS streams, legacy/DOS aliases, trailing dots/spaces and
    // filename separators even if the selected path is an extended path.
    if name.len() > 240
        || name.ends_with(['.', ' '])
        || name
            .chars()
            .any(|c| c.is_control() || "<>:\"/\\|?*".contains(c))
    {
        return None;
    }
    let (base, ext) = name.rsplit_once('.')?;
    let first = base.split('.').next()?.trim_end_matches(' ').to_uppercase();
    if base.trim().is_empty()
        || !ext.eq_ignore_ascii_case(kind.extension())
        || matches!(
            first.as_str(),
            "CON" | "PRN" | "AUX" | "NUL" | "CONIN$" | "CONOUT$"
        )
        || first
            .strip_prefix("COM")
            .or_else(|| first.strip_prefix("LPT"))
            .is_some_and(|i| i.chars().count() == 1 && "0123456789¹²³".contains(i))
    {
        return None;
    }
    Some(name)
}

pub fn is_save(channel: &str, args: &[Value]) -> bool {
    channel == "dialog:save" && args.first().is_some_and(|x| x.get("title").is_some())
}

fn options(args: &[Value]) -> Result<(Format, &str), &'static str> {
    let [item] = args else { return Err(INVALID) };
    let kind = match item["filters"]
        .as_array()
        .filter(|v| v.len() == 1)
        .and_then(|v| v[0]["extensions"].as_array())
        .filter(|v| v.len() == 1)
        .and_then(|v| v[0].as_str())
    {
        Some("html") => Format::Html,
        Some("txt") => Format::Text,
        Some("pdf") => Format::Pdf,
        _ => return Err(INVALID),
    };
    let base = item["defaultPath"]
        .as_str()
        .and_then(|s| s.rsplit(['/', '\\']).next())
        .and_then(|s| filename(s, kind))
        .ok_or(INVALID)?;
    Ok((kind, base))
}

#[derive(Debug, PartialEq, Eq)]
struct Identity(u64, u64);

fn identity(file: &File) -> io::Result<Identity> {
    #[cfg(windows)]
    {
        use std::os::windows::io::AsRawHandle;
        use windows::Win32::{
            Foundation::HANDLE,
            Storage::FileSystem::{BY_HANDLE_FILE_INFORMATION, GetFileInformationByHandle},
        };
        let mut info = BY_HANDLE_FILE_INFORMATION::default();
        unsafe { GetFileInformationByHandle(HANDLE(file.as_raw_handle()), &mut info) }
            .map_err(io::Error::other)?;
        // Fail closed on filesystems not exposing a persistent file number.
        let id = (u64::from(info.nFileIndexHigh) << 32) | u64::from(info.nFileIndexLow);
        if id == 0 {
            return Err(io::Error::other("File identity unavailable"));
        }
        Ok(Identity(info.dwVolumeSerialNumber.into(), id))
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::MetadataExt;
        let meta = file.metadata()?;
        Ok(Identity(meta.dev(), meta.ino()))
    }
}

fn parent(path: &Path) -> io::Result<File> {
    let mut options = OpenOptions::new();
    options.read(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::{MetadataExt, OpenOptionsExt};
        use windows::Win32::Storage::FileSystem::{
            FILE_FLAG_BACKUP_SEMANTICS, FILE_FLAG_OPEN_REPARSE_POINT, FILE_SHARE_READ,
            FILE_SHARE_WRITE,
        };
        options.custom_flags((FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT).0);
        // Keep the granted directory from being moved/replaced during commit.
        options.share_mode((FILE_SHARE_READ | FILE_SHARE_WRITE).0);
        let file = options.open(path)?;
        let meta = file.metadata()?;
        if !meta.is_dir() || meta.file_attributes() & 0x400 != 0 {
            return Err(io::Error::other("Not a regular directory"));
        }
        Ok(file)
    }
    #[cfg(unix)]
    {
        let file = options.open(path)?;
        if !file.metadata()?.is_dir() {
            return Err(io::Error::other("Not a regular directory"));
        }
        Ok(file)
    }
}

#[derive(Debug, PartialEq, Eq)]
struct Stamp {
    id: Identity,
    modified: std::time::SystemTime,
    digest: [u8; 32],
}

fn existing(path: &Path) -> Result<Option<(File, Stamp)>, &'static str> {
    let meta = match path.symlink_metadata() {
        Ok(meta) => meta,
        Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(None),
        Err(_) => return Err(CHANGED),
    };
    if !meta.is_file() || meta.file_type().is_symlink() || meta.len() > LIMIT as u64 {
        return Err(CHANGED);
    }
    let mut opts = OpenOptions::new();
    opts.read(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        use windows::Win32::Storage::FileSystem::{
            FILE_FLAG_OPEN_REPARSE_POINT, FILE_SHARE_DELETE, FILE_SHARE_READ,
        };
        // Existing writers conflict while the baseline is being measured
        // and carried forward to commit. DELETE sharing permits replacement.
        opts.custom_flags(FILE_FLAG_OPEN_REPARSE_POINT.0)
            .share_mode((FILE_SHARE_READ | FILE_SHARE_DELETE).0);
    }
    let file = opts.open(path).map_err(|_| CHANGED)?;
    let meta = file.metadata().map_err(|_| CHANGED)?;
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        if meta.file_attributes() & 0x400 != 0 {
            return Err(CHANGED);
        }
    }
    if !meta.is_file() || meta.len() > LIMIT as u64 {
        return Err(CHANGED);
    }
    let id = identity(&file).map_err(|_| CHANGED)?;
    let modified = meta.modified().map_err(|_| CHANGED)?;
    let mut bytes = Vec::new();
    (&file)
        .take((LIMIT + 1) as u64)
        .read_to_end(&mut bytes)
        .map_err(|_| CHANGED)?;
    if bytes.len() as u64 != meta.len()
        || file
            .metadata()
            .map_err(|_| CHANGED)?
            .modified()
            .map_err(|_| CHANGED)?
            != modified
    {
        return Err(CHANGED);
    }
    Ok(Some((
        file,
        Stamp {
            id,
            modified,
            digest: Sha256::digest(&bytes).into(),
        },
    )))
}

struct Temporary(PathBuf);
impl Drop for Temporary {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

fn publish_new(source: &Path, target: &Path) -> Result<(), &'static str> {
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        use windows::{
            Win32::{
                Foundation::{ERROR_ALREADY_EXISTS, ERROR_FILE_EXISTS},
                Storage::FileSystem::{MOVEFILE_WRITE_THROUGH, MoveFileExW},
            },
            core::PCWSTR,
        };
        let source = source
            .as_os_str()
            .encode_wide()
            .chain([0])
            .collect::<Vec<_>>();
        let target = target
            .as_os_str()
            .encode_wide()
            .chain([0])
            .collect::<Vec<_>>();
        unsafe {
            MoveFileExW(
                PCWSTR(source.as_ptr()),
                PCWSTR(target.as_ptr()),
                MOVEFILE_WRITE_THROUGH,
            )
        }
        .map_err(|err| {
            if err.code() == windows::core::HRESULT::from_win32(ERROR_ALREADY_EXISTS.0)
                || err.code() == windows::core::HRESULT::from_win32(ERROR_FILE_EXISTS.0)
            {
                CHANGED
            } else {
                IO
            }
        })
    }
    #[cfg(unix)]
    {
        fs::hard_link(source, target).map_err(|e| {
            if e.kind() == io::ErrorKind::AlreadyExists {
                CHANGED
            } else {
                IO
            }
        })
    }
}

struct Destination {
    token: String,
    path: PathBuf,
    folder: PathBuf,
    folder_id: Identity,
    kind: Format,
    stamp: Option<Stamp>,
}

impl Destination {
    fn new(path: &Path, kind: Format) -> Result<Self, &'static str> {
        if !path.is_absolute() {
            return Err(INVALID);
        }
        let basename = path
            .file_name()
            .and_then(|s| s.to_str())
            .and_then(|s| filename(s, kind))
            .ok_or(INVALID)?;
        let folder = path
            .parent()
            .ok_or(INVALID)?
            .canonicalize()
            .map_err(|_| INVALID)?;
        #[cfg(windows)]
        if !matches!(folder.components().next(),Some(std::path::Component::Prefix(p)) if matches!(p.kind(),std::path::Prefix::Disk(_) | std::path::Prefix::VerbatimDisk(_)))
        {
            return Err("仅支持导出到 Windows 本地磁盘");
        }
        let folder_id = identity(&parent(&folder).map_err(|_| INVALID)?).map_err(|_| INVALID)?;
        let path = folder.join(basename);
        let stamp = existing(&path)?.map(|(_, stamp)| stamp);
        let time = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map_err(|_| INVALID)?
            .as_nanos();
        let token = format!(
            "/export/{time:x}-{:x}/{basename}",
            NEXT.fetch_add(1, Ordering::Relaxed)
        );
        Ok(Self {
            token,
            path,
            folder,
            folder_id,
            kind,
            stamp,
        })
    }

    fn verify(&self) -> Result<Option<File>, &'static str> {
        match existing(&self.path)? {
            Some((file, stamp)) if Some(&stamp) == self.stamp.as_ref() => Ok(Some(file)),
            None if self.stamp.is_none() => Ok(None),
            _ => Err(CHANGED),
        }
    }

    fn commit(&mut self, bytes: &[u8]) -> Result<(), &'static str> {
        let locked = parent(&self.folder).map_err(|_| CHANGED)?;
        if identity(&locked).map_err(|_| CHANGED)? != self.folder_id {
            return Err(CHANGED);
        }
        let id = NEXT.fetch_add(1, Ordering::Relaxed);
        let temporary = self
            .folder
            .join(format!(".bdoc-export-{}-{id:x}.tmp", std::process::id()));
        let mut options = OpenOptions::new();
        options.write(true).create_new(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            options.mode(0o600);
        }
        let mut file = options.open(&temporary).map_err(|_| IO)?;
        let temp = Temporary(temporary);
        file.write_all(bytes)
            .and_then(|_| file.sync_all())
            .map_err(|_| IO)?;
        drop(file);
        let _current = self.verify()?;
        if identity(&parent(&self.folder).map_err(|_| CHANGED)?).map_err(|_| CHANGED)?
            != self.folder_id
        {
            return Err(CHANGED);
        }
        if self.stamp.is_some() {
            // Same-directory replacement. No truncation of the original.
            fs::rename(&temp.0, &self.path).map_err(|_| IO)?;
        } else {
            // Atomic, non-overwriting first publication.
            publish_new(&temp.0, &self.path)?;
            drop(temp);
        }
        self.stamp = existing(&self.path)?.map(|(_, stamp)| stamp);
        if self
            .stamp
            .as_ref()
            .is_none_or(|s| s.digest[..] != Sha256::digest(bytes)[..])
        {
            return Err(CHANGED);
        }
        Ok(())
    }
}

#[derive(Default)]
pub struct Exports {
    pending: Option<Destination>,
    last: Option<Destination>,
}
impl Exports {
    pub fn dispatch(
        &mut self,
        channel: &str,
        args: &[Value],
        choose: impl FnOnce(Format, &str) -> Result<Option<PathBuf>, &'static str>,
    ) -> Option<Result<Value, &'static str>> {
        match channel {
            "dialog:save" if is_save(channel, args) => Some(self.pick(args, choose)),
            "export:text" => Some(self.text(args)),
            "export:katexCss" => Some(if args.is_empty() {
                math_css().map(Value::String)
            } else {
                Err(INVALID)
            }),
            _ => None,
        }
    }

    pub fn pick(
        &mut self,
        args: &[Value],
        choose: impl FnOnce(Format, &str) -> Result<Option<PathBuf>, &'static str>,
    ) -> Result<Value, &'static str> {
        self.pending = None;
        let (kind, name) = options(args)?;
        let Some(path) = choose(kind, name)? else {
            return Ok(Value::Null);
        };
        let dest = Destination::new(&path, kind)?;
        let token = Value::String(dest.token.clone());
        self.pending = Some(dest);
        Ok(token)
    }
    pub fn text(&mut self, args: &[Value]) -> Result<Value, &'static str> {
        let [handle, data] = args else {
            return Err(INVALID);
        };
        let (token, data) = (
            handle.as_str().ok_or(INVALID)?,
            data.as_str().filter(|s| s.len() <= LIMIT).ok_or(INVALID)?,
        );
        let pending = self.pending.as_ref().is_some_and(|d| d.token == token);
        let dest = (if pending {
            self.pending.as_mut()
        } else {
            self.last.as_mut().filter(|d| d.token == token)
        })
        .ok_or(INVALID)?;
        let markup;
        let data = match dest.kind {
            Format::Text => data,
            Format::Pdf => return Err(INVALID),
            Format::Html => {
                markup = html(data)?;
                &markup
            }
        };
        if data.len() > LIMIT {
            return Err(INVALID);
        }
        dest.commit(data.as_bytes())?;
        if pending {
            self.last = self.pending.take()
        }
        Ok(Value::Null)
    }
    pub fn last(&self, args: &[Value]) -> Result<&Path, &'static str> {
        let [token] = args else { return Err(INVALID) };
        let dest = self
            .last
            .as_ref()
            .filter(|d| token.as_str() == Some(d.token.as_str()))
            .ok_or(INVALID)?;
        if identity(&parent(&dest.folder).map_err(|_| CHANGED)?).map_err(|_| CHANGED)?
            != dest.folder_id
        {
            return Err(CHANGED);
        }
        if dest.verify()?.is_none() {
            return Err(CHANGED);
        }
        Ok(&dest.path)
    }
}

#[cfg(any(windows, test))]
#[path = "pages.rs"]
pub mod pages;

#[cfg(test)]
#[path = "export_tests.rs"]
mod tests;
