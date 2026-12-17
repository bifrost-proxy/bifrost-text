use crate::documents::{Documents, LIMIT};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{
    collections::BTreeMap,
    time::{SystemTime, UNIX_EPOCH},
};

const MAX_DRAFTS: usize = 8;
const MAX_SNAPSHOTS: usize = 8;

#[derive(Clone, Serialize, Deserialize)]
struct Snapshot {
    id: u64,
    time: u64,
    content: String,
}

#[derive(Clone, Default, Serialize, Deserialize)]
pub struct Recovery {
    drafts: BTreeMap<String, Value>,
    history: BTreeMap<String, Vec<Snapshot>>,
    next_id: u64,
}
impl Recovery {
    pub fn save_draft(&mut self, draft: &Value, granted_file: bool) -> Result<Value, &'static str> {
        let id = draft["id"]
            .as_str()
            .filter(|s| !s.is_empty() && s.len() <= 512)
            .ok_or("草稿 ID 无效")?;
        let path = &draft["path"];
        let virtual_path = path.is_null() || Documents::allowed(path);
        if !(virtual_path || granted_file && path.is_string()) {
            return Err("草稿超出工作区");
        }
        let title = draft["title"]
            .as_str()
            .filter(|s| s.len() <= 1024)
            .ok_or("草稿标题无效")?;
        let content = body(&draft["content"])?;
        if !self.drafts.contains_key(id) && self.drafts.len() >= MAX_DRAFTS {
            return Err("草稿数量已达上限");
        }
        self.drafts.insert(
            id.into(),
            json!({"id":id,"path":path,"title":title,"content":content,"time":now()}),
        );
        Ok(Value::Null)
    }
    pub fn delete_draft(&mut self, id: &Value) -> Value {
        if let Some(id) = id.as_str() {
            self.drafts.remove(id);
        }
        Value::Null
    }
    pub fn drafts(&self) -> Value {
        let recovered: Vec<_> = self
            .drafts
            .values()
            .cloned()
            .map(|mut draft| {
                if draft["path"].is_string() && !Documents::allowed(&draft["path"]) {
                    // The approval belonged to the interrupted process.
                    // Recover a new editable document, never a file grant.
                    let title: String = draft["title"]
                        .as_str()
                        .unwrap_or("Markdown")
                        .chars()
                        .take(250)
                        .collect();
                    draft["title"] = json!(format!("{title}（恢复副本）"));
                    draft["path"] = Value::Null;
                }
                draft
            })
            .collect();
        json!(recovered)
    }
    pub fn save_snapshot(&mut self, path: &Value, content: &Value) -> Result<Value, &'static str> {
        let path = check_path(path)?;
        let content = body(content)?;
        let list = self.history.entry(path.into()).or_default();
        if list.first().is_some_and(|s| s.content == content) {
            return Ok(Value::Null);
        }
        self.next_id = self.next_id.checked_add(1).ok_or("历史修订号已达上限")?;
        list.insert(
            0,
            Snapshot {
                id: self.next_id,
                time: now(),
                content: content.into(),
            },
        );
        list.truncate(MAX_SNAPSHOTS);
        Ok(Value::Null)
    }
    pub fn snapshots(&self, path: &Value) -> Result<Value, &'static str> {
        Ok(json!(
            self.history
                .get(check_path(path)?)
                .into_iter()
                .flatten()
                .map(|s| json!({"id":s.id,"time":s.time,"size":s.content.len()}))
                .collect::<Vec<_>>()
        ))
    }
    pub fn read_snapshot(&self, path: &Value, id: &Value) -> Result<Value, &'static str> {
        let id = id.as_u64().ok_or("历史版本号无效")?;
        let entry = self
            .history
            .get(check_path(path)?)
            .into_iter()
            .flatten()
            .find(|s| s.id == id)
            .ok_or("历史版本不存在")?;
        Ok(json!(entry.content))
    }
}
fn check_path(path: &Value) -> Result<&str, &'static str> {
    path.as_str()
        .filter(|_| Documents::allowed(path))
        .ok_or("文档超出工作区")
}
fn body(value: &Value) -> Result<&str, &'static str> {
    value
        .as_str()
        .filter(|s| s.len() <= LIMIT)
        .ok_or("正文无效或超限")
}
fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |x| x.as_millis().min(u64::MAX as u128) as u64)
}
