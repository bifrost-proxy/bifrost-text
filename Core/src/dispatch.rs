use crate::folders::Folders;
use crate::local_files::LocalFiles;
use crate::{
    documents::{DEMO, Documents, NEW},
    recovery::Recovery,
    session::Session,
    storage::Storage,
};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::path::{Path, PathBuf};

#[derive(Clone, Serialize, Deserialize)]
struct Workspace {
    schema: u32,
    session: Session,
    documents: Documents,
    recovery: Recovery,
}
pub struct Core {
    workspace: Workspace,
    storage: Option<Storage>,
    theme_workspace: Option<PathBuf>,
    local: LocalFiles,
    folders: Folders,
}

impl Core {
    pub fn new(fixture: Value) -> Result<Self, &'static str> {
        let markdown = fixture["markdown"].as_str().ok_or("缺少示例 Markdown")?;
        let storage = fixture["workspace"]
            .as_str()
            .map(|path| Storage::open(Path::new(path)))
            .transpose()?;
        // The native host may point a secondary window at its own app
        // profile's themes. Never let the renderer select another profile.
        let theme_workspace = storage.as_ref().map(|storage| {
            let own = storage.root();
            fixture["themeWorkspace"]
                .as_str()
                .and_then(|path| Path::new(path).canonicalize().ok())
                .filter(|profile| {
                    own == profile
                        || own.parent().is_some_and(|dir| {
                            dir.file_name().is_some_and(|name| name == "windows")
                                && dir.parent() == Some(profile.as_path())
                        })
                })
                .unwrap_or_else(|| own.to_path_buf())
        });
        let mut workspace: Workspace = match &storage {
            Some(s) => s.read()?,
            None => None,
        }
        .map_or_else(
            || -> Result<Workspace, &'static str> {
                Ok(Workspace {
                    schema: 1,
                    session: Session::new(&fixture["defaults"])?,
                    documents: Documents::new(markdown)?,
                    recovery: Recovery::default(),
                })
            },
            Ok,
        )?;
        if workspace.schema != 1 {
            return Err("不支持此工作区存档版本");
        }
        if Session::new(
            &json!({"settings":workspace.session.settings(),"appState":workspace.session.state()}),
        )
        .is_err()
        {
            return Err("工作区配置损坏；原存档已保留");
        }
        workspace.session.enforce_preview_policy();
        Ok(Self {
            workspace,
            storage,
            theme_workspace,
            local: LocalFiles::default(),
            folders: Folders::default(),
        })
    }

    pub fn grant_local_file(
        &mut self,
        path: &Path,
        write: bool,
        may_create: bool,
    ) -> Result<String, &'static str> {
        self.local.grant(path, write, may_create)
    }

    pub fn grant_folder(&mut self, path: &Path) -> Result<String, &'static str> {
        self.folders.grant(path)
    }

    pub fn call(&mut self, request: &Value) -> Result<Value, &'static str> {
        let channel = request["channel"].as_str().ok_or("缺少命令")?;
        let args = request["args"]
            .as_array()
            .filter(|a| a.len() <= 8)
            .ok_or("参数无效")?;
        let first = args.first().unwrap_or(&Value::Null);
        let second = args.get(1).unwrap_or(&Value::Null);
        if Folders::handles(first) {
            return match channel {
                "fs:read" => self.folders.read(first),
                "fs:stat" => Ok(self.folders.stat(first)),
                "fs:tree" => self.folders.tree(first),
                "fs:articles" => self.folders.articles(first),
                "fs:search" => self.folders.search(first, second),
                "fs:watch" if first.as_str() == self.folders.root_id() => Ok(Value::Null),
                "history:list" => Ok(json!([])),
                _ => Err("目录工作区目前只读"),
            };
        }
        if self.local.contains(first) {
            match channel {
                "fs:read" => return self.local.read(first),
                "fs:stat" => return self.local.stat(first),
                "fs:rename" => return self.local.rename(first, second),
                "import:file" => {
                    let local = self.local.read(first)?;
                    return Ok(json!({"kind":"markdown","text":local["content"]}));
                }
                "fs:write" => {
                    return self
                        .local
                        .write(first, second, args.get(2).unwrap_or(&Value::Null));
                }
                "history:save" => return Ok(Value::Null), // Do not copy real files into the preview archive.
                "history:list" => return Ok(json!([])),
                _ => {}
            }
        }
        // Changes become visible only after the atomic write succeeds.
        match channel {
            "fs:write" | "settings:set" | "settings:replace" | "state:set" | "draft:save"
            | "draft:delete" | "history:save" => {
                let mut candidate = self.workspace.clone();
                let result = match channel {
                    "fs:write" => candidate.documents.write(first, second)?,
                    "settings:set" | "settings:replace" => candidate.session.patch_settings(first),
                    "state:set" => {
                        candidate.session.patch_state(first);
                        Value::Null
                    }
                    "draft:save" => candidate
                        .recovery
                        .save_draft(first, self.local.contains(&first["path"]))?,
                    "draft:delete" => candidate.recovery.delete_draft(first),
                    "history:save" => candidate.recovery.save_snapshot(first, second)?,
                    _ => unreachable!(),
                };
                if let Some(storage) = &self.storage {
                    storage.write(&candidate)?;
                }
                self.workspace = candidate;
                return Ok(result);
            }
            _ => {}
        }
        let w = &self.workspace;
        match channel {
            "window:init" => Ok(json!({
                "home":"/preview", "platform":if cfg!(windows) { "win32" } else { "darwin" }, "version":"0.3.2-parity-workspace",
                "themesDir":"/preview/themes", "lang":"zh", "settings":w.session.settings(),
                "fullscreen":false, "beta":null, "init":{"restore":true, "folder":null, "files":[DEMO]}
            })),
            "fs:read" => w.documents.read(first),
            "fs:stat" => Ok(w.documents.stat(first)),
            "settings:get" => Ok(w.session.settings()),
            "state:get" => Ok(w.session.state()),
            "dialog:openFiles" => Ok(json!([DEMO])),
            "dialog:save" => Ok(json!(NEW)),
            "draft:list" => Ok(w.recovery.drafts()),
            "history:list" => w.recovery.snapshots(first),
            "history:read" => w.recovery.read_snapshot(first, second),
            "themes:list" | "theme:list" if args.is_empty() => self
                .theme_workspace
                .as_deref()
                .map_or_else(|| Ok(json!([])), crate::folders::installed_themes),
            "links:docs" | "links:backlinks" | "fs:articles" => Ok(json!([])),
            "dialog:openFolder"
            | "menu:data"
            | "menu:update"
            | "window:set"
            | "fs:watch"
            | "window:close-confirmed"
            | "window:close-cancelled" => Ok(Value::Null),
            "update:state" => Ok(json!({"status":"idle"})),
            _ => Err("当前离线重建版本未开放此操作"),
        }
    }
}
