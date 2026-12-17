use crate::platform_file::{is_regular, open_regular, private_options};
use serde_json::{Value, json};
use std::{
    collections::BTreeMap,
    fs::{self, OpenOptions},
    io::{Read, Write},
    path::{Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
};

const LIMIT: u64 = 8 * 1024 * 1024;
const UTF8_BOM: &[u8] = b"\xef\xbb\xbf";
static TEMP_ID: AtomicU64 = AtomicU64::new(0);

struct Grant {
    path: PathBuf,
    baseline: Option<Vec<u8>>,
    revision: u64,
    write: bool,
}

/// Native picker approvals live only in memory. IPC cannot create grants.
#[derive(Default)]
pub struct LocalFiles {
    grants: BTreeMap<String, Grant>,
}

impl LocalFiles {
    pub fn grant(
        &mut self,
        requested: &Path,
        write: bool,
        may_create: bool,
    ) -> Result<String, &'static str> {
        if !requested.is_absolute() || !allowed_extension(requested) {
            return Err("仅允许本次选中的 Markdown 或文本文件");
        }
        let parent = requested
            .parent()
            .ok_or("文件目录无效")?
            .canonicalize()
            .map_err(|_| "无法读取已选目录")?;
        let filename = requested.file_name().ok_or("文件名称无效")?;
        let path = parent.join(filename);
        let baseline = read_optional(&path)?;
        if let Some(bytes) = &baseline {
            decode(bytes)?;
        } else if !may_create {
            return Err("选中的文件不存在");
        }
        let id = path.to_str().ok_or("文件路径不是 UTF-8")?.to_owned();
        if self.grants.len() >= 24 && !self.grants.contains_key(&id) {
            return Err("本会话打开的文件太多");
        }
        self.grants.insert(
            id.clone(),
            Grant {
                path,
                baseline,
                revision: 1,
                write,
            },
        );
        Ok(id)
    }

    pub fn contains(&self, id: &Value) -> bool {
        id.as_str().is_some_and(|id| self.grants.contains_key(id))
    }

    pub fn read(&mut self, id: &Value) -> Result<Value, &'static str> {
        let grant = self.find(id)?;
        let bytes = read_optional(&grant.path)?.ok_or("文件已移除")?;
        let decoded = decode(&bytes)?;
        let read = json!({"content":decoded.text,"encoding":if decoded.bom {"utf-8-bom"} else {"utf-8"},
            "lineEnding": if decoded.crlf { "crlf" } else { "lf" },
            "readOnly":!grant.write,"mtime":grant.revision});
        grant.baseline = Some(bytes);
        Ok(read)
    }

    pub fn stat(&self, id: &Value) -> Result<Value, &'static str> {
        let g = self
            .grants
            .get(id.as_str().ok_or("文件路径无效")?)
            .ok_or("文件未经选择")?;
        let current = read_optional(&g.path)?;
        Ok(
            json!({"exists":current.is_some(),"dir":false,"mtime":g.revision + if current != g.baseline { 4 } else { 0 }}),
        )
    }

    pub fn write(
        &mut self,
        id: &Value,
        value: &Value,
        options: &Value,
    ) -> Result<Value, &'static str> {
        let grant = self.find(id)?;
        if !grant.write {
            return Err("文件为只读");
        }
        let content = value
            .as_str()
            .filter(|x| x.len() as u64 <= LIMIT)
            .ok_or("文档内容无效或超限")?;
        let disk = read_optional(&grant.path)?;
        if disk != grant.baseline {
            return Err("磁盘文件已改变，请重新打开后再保存");
        }
        let normalized = content.replace("\r\n", "\n");
        let (bom, crlf) = if let Some(old) = &disk {
            let previous = decode(old)?;
            if previous.text == normalized {
                return Ok(json!(grant.revision));
            }
            if previous.mixed {
                return Err("原文件混用换行格式；当前版本不会自动规范化并覆盖");
            }
            (previous.bom, previous.crlf)
        } else {
            (
                options["encoding"] == "utf-8-bom",
                options["lineEnding"] == "crlf",
            )
        };
        let content = if crlf {
            normalized.replace('\n', "\r\n")
        } else {
            normalized
        };
        let capacity = content.len() + if bom { 3 } else { 0 };
        if capacity as u64 > LIMIT {
            return Err("原格式编码后文件超限");
        }
        let mut next = Vec::with_capacity(capacity);
        if bom {
            next.extend(UTF8_BOM);
        }
        next.extend(content.as_bytes());
        replace(&grant.path, &next, &disk)?;
        grant.baseline = Some(next);
        grant.revision = grant.revision.checked_add(8).ok_or("修订号超限")?;
        Ok(json!(grant.revision))
    }

    pub fn rename(&mut self, id: &Value, name: &Value) -> Result<Value, &'static str> {
        let id = id.as_str().ok_or("文件路径无效")?;
        let name = name
            .as_str()
            .filter(|n| {
                !n.is_empty()
                    && n.len() <= 240
                    && !n.starts_with('.')
                    && !n.ends_with([' ', '.'])
                    && !n
                        .chars()
                        .any(|c| c.is_control() || "/\\:*?\"<>|".contains(c))
            })
            .ok_or("请输入同一文件夹内的有效文件名")?;
        let grant = self.grants.get(id).ok_or("文件未经选择")?;
        if !grant.write {
            return Err("文件为只读");
        }
        let target = grant.path.with_file_name(name);
        if !allowed_extension(&target) {
            return Err("仅允许 Markdown 或文本文件名");
        }
        let target_id = target.to_str().ok_or("文件路径不是 UTF-8")?.to_owned();
        if target_id == id {
            return Ok(json!(id));
        }
        if self.grants.contains_key(&target_id) {
            return Err("EEXIST");
        }
        let disk = read_optional(&grant.path)?.ok_or("文件已移除")?;
        if grant.baseline.as_ref() != Some(&disk) {
            return Err("文件已被其他应用修改，请重开后再改名");
        }
        crate::platform_file::rename_new(&grant.path, &target).map_err(|e| {
            if e.kind() == std::io::ErrorKind::AlreadyExists {
                "EEXIST"
            } else {
                "磁盘改名失败，原文件未覆盖"
            }
        })?;
        let mut grant = self.grants.remove(id).expect("validated grant");
        grant.path = target;
        self.grants.insert(target_id.clone(), grant);
        Ok(json!(target_id))
    }

    fn find(&mut self, id: &Value) -> Result<&mut Grant, &'static str> {
        self.grants
            .get_mut(id.as_str().ok_or("文件路径无效")?)
            .ok_or("文件未经选择")
    }
}

pub(crate) fn allowed_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|s| s.to_str())
        .is_some_and(|ext| {
            matches!(
                ext.to_ascii_lowercase().as_str(),
                "md" | "markdown" | "mdx" | "mdown" | "mkd" | "qmd" | "txt"
            )
        })
}

pub(crate) struct Decoded {
    pub(crate) text: String,
    pub(crate) bom: bool,
    pub(crate) crlf: bool,
    mixed: bool,
}
pub(crate) fn decode(bytes: &[u8]) -> Result<Decoded, &'static str> {
    let bom = bytes.starts_with(UTF8_BOM);
    let raw = std::str::from_utf8(if bom { &bytes[3..] } else { bytes })
        .map_err(|_| "目前仅支持 UTF-8 与 UTF-8 BOM")?;
    if raw.contains('\0') {
        return Err("不是支持的文本文件");
    }
    let crlf = raw.contains("\r\n");
    let text = raw.replace("\r\n", "\n");
    let mixed = text.contains('\r')
        || (crlf && text.bytes().filter(|x| *x == b'\n').count() != raw.matches("\r\n").count());
    Ok(Decoded {
        text,
        bom,
        crlf,
        mixed,
    })
}
fn read_optional(path: &Path) -> Result<Option<Vec<u8>>, &'static str> {
    match fs::symlink_metadata(path) {
        Ok(m) if is_regular(&m) && m.len() <= LIMIT => {}
        Ok(_) => return Err("拒绝链接、非常规文件或超限文件"),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(_) => return Err("无法确认已选文件状态"),
    }
    let mut f = open_regular(OpenOptions::new().read(true), path)
        .map_err(|_| "无法读取已选文件")?
        .take(LIMIT + 1);
    let mut bytes = Vec::new();
    f.read_to_end(&mut bytes).map_err(|_| "读取文件失败")?;
    if bytes.len() as u64 > LIMIT {
        return Err("文件超过预览单文件上限");
    }
    Ok(Some(bytes))
}

fn replace(path: &Path, next: &[u8], previous: &Option<Vec<u8>>) -> Result<(), &'static str> {
    let parent = path.parent().ok_or("无有效文件目录")?;
    let temporary = parent.join(format!(
        ".inkora-save-{}-{}",
        std::process::id(),
        TEMP_ID.fetch_add(1, Ordering::Relaxed)
    ));
    let mut output = private_options(OpenOptions::new().write(true).create_new(true))
        .open(&temporary)
        .map_err(|_| "无法在文件旁写入临时保存")?;
    let result = (|| {
        output
            .write_all(next)
            .and_then(|_| output.sync_all())
            .map_err(|_| "文件写入失败")?;
        drop(output);
        if &read_optional(path)? != previous {
            return Err("文件在保存期间已修改");
        }
        if previous.is_none() {
            fs::hard_link(&temporary, path).map_err(|_| "无法创建文件，目标可能已存在")?;
            let _ = fs::remove_file(&temporary);
            return Ok(());
        }
        let source_permissions = fs::symlink_metadata(path)
            .map_err(|_| "无法确认原文件权限")?
            .permissions();
        fs::set_permissions(&temporary, source_permissions).map_err(|_| "无法保留原文件权限")?;
        fs::rename(&temporary, path).map_err(|_| "无法替换文件")?;
        Ok(())
    })();
    if result.is_err() {
        let _ = fs::remove_file(&temporary);
    }
    result
}
