use crate::local_files::{allowed_extension, decode};
use regex::RegexBuilder;
use serde::Serialize;
use serde_json::{Value, json};
use std::{io::Read, path::Path};

#[cfg_attr(unix, path = "folders_unix.rs")]
#[cfg_attr(windows, path = "folders_windows.rs")]
mod platform;
#[cfg(any(windows, test))]
#[path = "folders_windows_names.rs"]
mod windows_names;
use platform::{
    Directory, checked, list, open_child_dir, open_child_file, open_root, valid_component,
};
use std::fs::File;

const MAX_DEPTH: usize = 12;
const MAX_ENTRIES: usize = 3_000;
pub(super) const MAX_DOC: u64 = 512 * 1024;
const MAX_SEARCH_BYTES: usize = 8 * 1024 * 1024;
const MAX_HITS: usize = 256;
const MAX_LINE: usize = 2048;

struct Root {
    id: String,
    name: String,
    fd: Directory,
}
#[derive(Default)]
pub struct Folders {
    current: Option<Root>,
    next: u64,
}
#[derive(Serialize)]
struct Node {
    path: String,
    name: String,
    dir: bool,
    mtime: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    children: Option<Vec<Node>>,
}
fn utf8_column(text: &str, byte: usize) -> usize {
    text[..byte].encode_utf16().count()
}

impl Folders {
    pub fn grant(&mut self, path: &Path) -> Result<String, &'static str> {
        let name = path
            .file_name()
            .and_then(|x| x.to_str())
            .filter(|x| valid_component(x))
            .ok_or("请选一个普通目录")?;
        if !path.is_absolute() {
            return Err("请选一个本地目录");
        }
        let fd = open_root(path)?;
        self.next = self.next.checked_add(1).ok_or("目录会话已耗尽")?;
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map_err(|_| "系统时间无效")?
            .as_nanos();
        let id = format!(
            "/__inkora_folders__/{}-{now}-{}/{name}",
            std::process::id(),
            self.next
        );
        self.current = Some(Root {
            id: id.clone(),
            name: name.into(),
            fd,
        });
        Ok(id)
    }

    // Also handle earlier folder handles here so they cannot fall through into stale grants.
    pub fn handles(id: &Value) -> bool {
        id.as_str()
            .is_some_and(|x| x.starts_with("/__inkora_folders__/"))
    }

    pub fn root_id(&self) -> Option<&str> {
        self.current.as_ref().map(|r| r.id.as_str())
    }

    fn root(&self, id: &Value) -> Result<&Root, &'static str> {
        self.current
            .as_ref()
            .filter(|r| id.as_str() == Some(r.id.as_str()))
            .ok_or("目录未经选择或已切换")
    }

    fn file(&self, id: &Value) -> Result<File, &'static str> {
        let root = self.current.as_ref().ok_or("目录未经选择")?;
        let rel = id
            .as_str()
            .and_then(|v| v.strip_prefix(&root.id))
            .and_then(|v| v.strip_prefix('/'))
            .ok_or("不在当前目录")?;
        let parts: Vec<_> = rel.split('/').collect();
        if parts.len() > MAX_DEPTH + 1
            || parts.iter().any(|p| !valid_component(p))
            || !allowed_extension(Path::new(parts[parts.len() - 1]))
        {
            return Err("文件类型或路径不支持");
        }
        let mut dir = None;
        for part in &parts[..parts.len() - 1] {
            dir = Some(open_child_dir(dir.as_ref().unwrap_or(&root.fd), part)?);
        }
        let file = open_child_file(dir.as_ref().unwrap_or(&root.fd), parts[parts.len() - 1])?;
        checked(&file)?;
        Ok(file)
    }

    pub fn stat(&self, id: &Value) -> Value {
        if self.root(id).is_ok() {
            return json!({"exists":true,"dir":true,"mtime":0});
        }
        match self.file(id).and_then(|fd| checked(&fd)) {
            Ok((_, time)) => json!({"exists":true,"dir":false,"mtime":time}),
            Err(_) => json!({"exists":false,"dir":false,"mtime":0}),
        }
    }

    pub fn read(&self, id: &Value) -> Result<Value, &'static str> {
        let (bytes, time) = read_bytes(self.file(id)?, MAX_DOC)?;
        let decoded = decode(&bytes)?;
        Ok(
            json!({"content":decoded.text,"encoding":if decoded.bom {"utf-8-bom"} else {"utf-8"},
            "lineEnding":if decoded.crlf {"crlf"} else {"lf"}, "readOnly":true,"mtime":time}),
        )
    }

    fn snapshot(&self, id: &Value) -> Result<Node, &'static str> {
        let root = self.root(id)?;
        Ok(Node {
            path: root.id.clone(),
            name: root.name.clone(),
            dir: true,
            mtime: 0,
            children: Some(walk(&root.fd, &root.id, 0, &mut 0)?),
        })
    }

    pub fn tree(&self, id: &Value) -> Result<Value, &'static str> {
        serde_json::to_value(self.snapshot(id)?).map_err(|_| "目录结果编码失败")
    }

    pub fn articles(&self, id: &Value) -> Result<Value, &'static str> {
        let tree = self.snapshot(id)?;
        let mut entries = Vec::new();
        flatten(&tree, &mut entries);
        Ok(json!(
            entries
                .iter()
                .map(|n| json!({"path":n.path,"name":n.name,
            "rel":&n.path[tree.path.len()+1..],"title":n.name,"mtime":n.mtime,"ctime":n.mtime,
            "snippet":""}))
                .collect::<Vec<_>>()
        ))
    }

    pub fn search(&self, id: &Value, args: &Value) -> Result<Value, &'static str> {
        self.root(id)?;
        let q = args["query"]
            .as_str()
            .filter(|s| !s.trim().is_empty() && s.len() <= 256)
            .ok_or("搜索内容为空或超限")?;
        let pattern = if args["regex"] == true {
            q.to_owned()
        } else {
            regex::escape(q)
        };
        let pattern = if args["wholeWord"] == true {
            format!(r"\b(?:{pattern})\b")
        } else {
            pattern
        };
        let matcher = RegexBuilder::new(&pattern)
            .case_insensitive(args["caseSensitive"] != true)
            .size_limit(256 * 1024)
            .dfa_size_limit(256 * 1024)
            .build()
            .map_err(|_| "搜索表达式无效或超限")?;
        let tree = self.snapshot(id)?;
        let mut entries = Vec::new();
        flatten(&tree, &mut entries);
        let mut groups = Vec::new();
        let (mut scanned, mut hits) = (0, 0);
        for item in entries {
            let Ok(fd) = self.file(&json!(item.path)) else {
                continue;
            };
            let Ok((bytes, _)) = read_bytes(fd, MAX_DOC.min((MAX_SEARCH_BYTES - scanned) as u64))
            else {
                continue;
            };
            scanned += bytes.len();
            let Ok(decoded) = decode(&bytes) else {
                continue;
            };
            let mut matches = Vec::new();
            for (line, text) in decoded.text.lines().enumerate() {
                if text.len() > MAX_LINE {
                    continue;
                }
                for m in matcher.find_iter(text) {
                    if m.is_empty() {
                        continue;
                    }
                    matches.push(
                        json!({"line":line+1,"text":text,"col":utf8_column(text,m.start()),
                        "length":m.as_str().encode_utf16().count()}),
                    );
                    hits += 1;
                    if hits == MAX_HITS || matches.len() == 60 {
                        break;
                    }
                }
                if hits == MAX_HITS || matches.len() == 60 {
                    break;
                }
            }
            if !matches.is_empty() {
                let rel = &item.path[tree.path.len() + 1..];
                groups.push(json!({"path":item.path,"name":rel,"rel":rel,"matches":matches}));
            }
            if hits == MAX_HITS || scanned == MAX_SEARCH_BYTES {
                break;
            }
        }
        Ok(json!(groups))
    }
}

fn read_bytes(fd: File, cap: u64) -> Result<(Vec<u8>, i64), &'static str> {
    let (size, time) = checked(&fd)?;
    if size > cap {
        return Err("扫描达到字节上限");
    }
    let mut bytes = Vec::with_capacity(size as usize);
    fd.take(cap + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| "读取文本失败")?;
    if bytes.len() as u64 > cap {
        return Err("扫描达到字节上限");
    }
    Ok((bytes, time))
}

fn walk(
    fd: &Directory,
    prefix: &str,
    depth: usize,
    seen: &mut usize,
) -> Result<Vec<Node>, &'static str> {
    if depth > MAX_DEPTH {
        return Ok(Vec::new());
    }
    let mut children = Vec::new();
    for (name, is_dir) in list(fd, seen, MAX_ENTRIES)? {
        let name = name.as_str();
        let path = format!("{prefix}/{name}");
        if is_dir {
            let Ok(sub) = open_child_dir(fd, name) else {
                continue;
            };
            children.push(Node {
                children: Some(walk(&sub, &path, depth + 1, seen)?),
                path,
                name: name.into(),
                dir: true,
                mtime: 0,
            });
        } else if allowed_extension(Path::new(name)) {
            let Ok(file) = open_child_file(fd, name) else {
                continue;
            };
            let Ok((_, mtime)) = checked(&file) else {
                continue;
            };
            children.push(Node {
                path,
                name: name.into(),
                dir: false,
                mtime,
                children: None,
            });
        }
    }
    children.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(children)
}
fn flatten<'a>(node: &'a Node, out: &mut Vec<&'a Node>) {
    if let Some(children) = &node.children {
        for n in children {
            flatten(n, out);
        }
    } else {
        out.push(node);
    }
}

// App-owned theme folder. Reuse the same handle-relative traversal and refusal
// of symlinks, junctions, and non-regular files as the document folder browser.
pub(crate) fn installed_themes(workspace: &Path) -> Result<Value, &'static str> {
    const MAX_THEME_BYTES: u64 = 64 * 1024;
    if !workspace.join("themes").exists() {
        return Ok(json!([]));
    }
    // Storage canonicalization gives Windows a verbatim *disk* path. Only
    // normalize our own canonical profile; never relax the native picker API.
    #[cfg(windows)]
    let drive_path = {
        use std::path::{Component, PathBuf, Prefix};
        let mut components = workspace.components();
        match components.next() {
            Some(Component::Prefix(prefix)) => match prefix.kind() {
                Prefix::VerbatimDisk(drive) => {
                    let mut ordinary = PathBuf::from(format!("{}:\\", char::from(drive)));
                    if components.next() != Some(Component::RootDir) {
                        return Err("主题工作区路径无效");
                    }
                    for part in components {
                        if !matches!(part, Component::Normal(_)) {
                            return Err("主题工作区路径无效");
                        }
                        ordinary.push(part.as_os_str());
                    }
                    ordinary
                }
                Prefix::Disk(_) => workspace.to_path_buf(),
                _ => return Err("主题工作区必须在本地磁盘"),
            },
            _ => return Err("主题工作区必须在本地磁盘"),
        }
    };
    #[cfg(windows)]
    let workspace = drive_path.as_path();
    let root = open_root(workspace)?;
    let dir = open_child_dir(&root, "themes")?;
    let mut seen = 0;
    let mut entries = list(&dir, &mut seen, 512)?;
    entries.sort_unstable_by(|a, b| a.0.cmp(&b.0));
    let mut themes = Vec::new();
    for (file, is_dir) in entries {
        let Some(stem) = file.strip_suffix(".css").filter(|name| {
            !name.is_empty() && !name.starts_with('.') && name.chars().count() <= 80
        }) else {
            continue;
        };
        if is_dir {
            continue;
        }
        let Ok(handle) = open_child_file(&dir, &file) else {
            continue;
        };
        let Ok((len, _)) = checked(&handle) else {
            continue;
        };
        if len > MAX_THEME_BYTES {
            continue;
        }
        let mut raw = Vec::with_capacity(len as usize);
        if handle
            .take(MAX_THEME_BYTES + 1)
            .read_to_end(&mut raw)
            .is_err()
            || raw.len() as u64 > MAX_THEME_BYTES
        {
            continue;
        }
        let Ok(css) = String::from_utf8(raw) else {
            continue;
        };
        if css.contains('\0') {
            continue;
        }
        let css = css.trim_start_matches('\u{feff}');
        let dark =
            css.trim_start().starts_with("/* bdoc-theme: dark */") || stem.ends_with("-dark");
        let hash = file.as_bytes().iter().fold(0xcbf29ce484222325_u64, |h, b| {
            (h ^ u64::from(*b)).wrapping_mul(0x100000001b3)
        });
        let id = format!("custom-{hash:016x}");
        if themes.iter().any(|t: &Value| t["id"] == id) {
            continue;
        }
        themes.push(json!({"id":id,"name":stem,"kind":if dark {"dark"} else {"light"},"css":css}));
        if themes.len() == 32 {
            break;
        }
    }
    Ok(json!(themes))
}
