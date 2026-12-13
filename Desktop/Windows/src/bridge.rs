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

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Pick {
    Folder,
    Open,
    Save,
}

pub fn select(
    core: &mut Core,
    mode: Pick,
    args: &[Value],
    choose: impl FnOnce(Pick) -> Result<Vec<std::path::PathBuf>, &'static str>,
) -> Result<Value, &'static str> {
    if mode == Pick::Folder && !args.is_empty() {
        return Err("文件夹选择不接受参数");
    }
    // Ignore renderer options (e.g. a suggested filename). No path is
    // available to the picker unless it came from the user's dialog.
    if args.len() > 1 {
        return Err("选择参数无效");
    }
    let paths = choose(mode)?;
    if paths.len() > if mode == Pick::Open { 24 } else { 1 } {
        return Err("选择的文档过多");
    }
    match (mode, paths.first()) {
        (Pick::Open, _) => paths
            .iter()
            .map(|path| core.grant_local_file(path, true, false).map(Value::String))
            .collect::<Result<Vec<Value>, _>>()
            .map(Value::Array),
        (_, None) => Ok(Value::Null),
        (Pick::Folder, Some(path)) => core.grant_folder(path).map(Value::String),
        (Pick::Save, Some(path)) => core.grant_local_file(path, true, true).map(Value::String),
    }
}

#[cfg(test)]
pub fn response(
    source: &str,
    body: &str,
    dispatch: impl FnOnce(&Value, &str, &[Value]) -> Result<Value, &'static str>,
) -> Option<String> {
    route(source, body, |_, request, channel, args| {
        dispatch(request, channel, args).map(Some)
    })
}

// None defers delivery until the native print callback, not a successful reply.
pub fn route(
    source: &str,
    body: &str,
    dispatch: impl FnOnce(u64, &Value, &str, &[Value]) -> Result<Option<Value>, &'static str>,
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
            let channel = request["channel"].as_str().ok_or("缺少命令")?;
            let args = request["args"]
                .as_array()
                .filter(|a| a.len() <= 8)
                .ok_or("参数无效")?;
            dispatch(id, &request, channel, args)
        });
    reply(id, result.transpose()?)
}

pub fn reply(id: u64, result: Result<Value, &'static str>) -> Option<String> {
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
