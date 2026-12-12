use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::BTreeMap;

pub const DEMO: &str = "/preview/示例.md";
pub const NEW: &str = "/preview/新文档.md";
pub const LIMIT: usize = 1024 * 1024;

#[derive(Clone, Serialize, Deserialize)]
struct Entry {
    text: String,
    revision: u64,
}

/// Bound to two fictional document IDs. This type never handles OS file paths.
#[derive(Clone, Serialize, Deserialize)]
pub struct Documents {
    files: BTreeMap<String, Entry>,
    revision: u64,
}

impl Documents {
    pub fn new(markdown: &str) -> Result<Self, &'static str> {
        if markdown.len() > LIMIT {
            return Err("示例文档超限");
        }
        let entry = Entry {
            text: markdown.into(),
            revision: 1,
        };
        Ok(Self {
            files: BTreeMap::from([(DEMO.into(), entry)]),
            revision: 1,
        })
    }

    pub fn allowed(path: &Value) -> bool {
        Self::id(path).is_ok()
    }

    fn id(path: &Value) -> Result<&str, &'static str> {
        match path.as_str() {
            Some(p @ (DEMO | NEW)) => Ok(p),
            _ => Err("只允许访问合成文档"),
        }
    }

    pub fn read(&self, path: &Value) -> Result<Value, &'static str> {
        let entry = self.files.get(Self::id(path)?).ok_or("文档不存在")?;
        Ok(
            json!({"content":entry.text, "mtime":entry.revision, "encoding":"utf-8", "lineEnding":"lf", "readOnly":false}),
        )
    }

    pub fn write(&mut self, path: &Value, text: &Value) -> Result<Value, &'static str> {
        let id = Self::id(path)?;
        let text = text
            .as_str()
            .filter(|s| s.len() <= LIMIT)
            .ok_or("文档无效或超限")?;
        self.revision = self.revision.checked_add(1).ok_or("文档修订号超限")?;
        self.files.insert(
            id.into(),
            Entry {
                text: text.into(),
                revision: self.revision,
            },
        );
        Ok(json!(self.revision))
    }

    pub fn stat(&self, path: &Value) -> Value {
        let entry = Self::id(path).ok().and_then(|id| self.files.get(id));
        json!({"exists": entry.is_some(), "dir":false, "mtime":entry.map_or(0, |e| e.revision)})
    }
}
