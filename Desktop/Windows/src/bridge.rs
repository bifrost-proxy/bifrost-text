use inkora_preview_core::dispatch::Core;
use serde::Deserialize;
use serde_json::{Value, json};
use std::path::Path;

pub const ENTRY: &str = "http://bifrost.localhost/index.html";
pub const MAX_MESSAGE: usize = 8 * 1024 * 1024;

pub fn resource(method: &str, uri: &str) -> Option<(&'static str, &'static [u8])> {
    if method != "GET" {
        return None;
    }
    let path = uri.strip_prefix("bifrost://localhost")?;
    if !path.starts_with('/') {
        return None;
    }
    include!(concat!(env!("OUT_DIR"), "/assets.rs"))
}

pub fn open(workspace: &Path) -> Result<Core, &'static str> {
    let defaults: Value = serde_json::from_str(include_str!("../../../Fixtures/defaults.json"))
        .map_err(|_| "Invalid defaults")?;
    let workspace = workspace.to_str().ok_or("Unsupported workspace path")?;
    Core::new(json!({
        "defaults":defaults,
        "markdown":include_str!("../../../Fixtures/demo.md").replace("\r\n", "\n"),
        "workspace":workspace,
    }))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Envelope {
    id: u64,
    raw: String,
}

#[cfg(windows)]
pub fn window_request(source: &str, body: &str) -> Option<serde_json::Map<String, Value>> {
    if source != ENTRY || body.len() > MAX_MESSAGE {
        return None;
    }
    let Envelope { id, raw } = serde_json::from_str(body).ok()?;
    if !(1..=9_007_199_254_740_991).contains(&id) {
        return None;
    }
    let mut request = serde_json::from_str::<Value>(&raw).ok()?;
    if request["channel"] != "window:set" || request["args"].as_array()?.len() != 1 {
        return None;
    }
    request["args"][0].take().as_object().cloned()
}

pub fn response(
    core: &mut Core,
    source: &str,
    body: &str,
    pick_folder: impl FnOnce() -> Result<Option<std::path::PathBuf>, &'static str>,
) -> Option<String> {
    if source != ENTRY || body.len() > MAX_MESSAGE {
        return None;
    }
    let Envelope { id, raw } = serde_json::from_str(body).ok()?;
    if !(1..=9_007_199_254_740_991).contains(&id) {
        return None;
    }
    let result = serde_json::from_str::<Value>(&raw)
        .map_err(|_| "Invalid native request")
        .and_then(|request| {
            if request["channel"] == "dialog:openFolder" {
                if request["args"]
                    .as_array()
                    .is_none_or(|args| !args.is_empty())
                {
                    return Err("文件夹选择不接受参数");
                }
                return match pick_folder()? {
                    Some(folder) => core.grant_folder(&folder).map(Value::String),
                    None => Ok(Value::Null),
                };
            }
            core.call(&request)
        });
    let payload = match result {
        Ok(value) => json!({"ok":true, "value":value}),
        Err(error) => json!({"ok":false, "error":error}),
    };
    // The WebKit-compatible adapter expects a JSON string; quote it again as
    // a JS literal. Never interpolate raw document text into a script.
    let quoted = serde_json::to_string(&payload.to_string())
        .ok()?
        .replace('\u{2028}', "\\u2028")
        .replace('\u{2029}', "\\u2029");
    Some(format!("window.__bifrostReply({id},{quoted})"))
}
