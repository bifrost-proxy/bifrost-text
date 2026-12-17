use inkora_preview_core::dispatch::Core;
use serde_json::{Value, json};

fn core() -> Core {
    let defaults: Value =
        serde_json::from_str(include_str!("../../Fixtures/defaults.json")).unwrap();
    Core::new(json!({ "markdown":"# 示例", "defaults":defaults })).unwrap()
}
fn call(c: &mut Core, channel: &str, args: Value) -> Result<Value, &'static str> {
    c.call(&json!({ "channel":channel, "args":args }))
}
#[test]
fn starts_and_reads_fixture() {
    let mut c = core();
    let info = call(&mut c, "window:init", json!([])).unwrap();
    assert_eq!(
        call(&mut c, "fs:read", json!([info["init"]["files"][0]])).unwrap()["content"],
        "# 示例"
    );
}
#[test]
fn saves_two_revisions() {
    let mut c = core();
    let id = call(&mut c, "dialog:save", json!([])).unwrap();
    let a = call(&mut c, "fs:write", json!([id, "# 第一次"]))
        .unwrap()
        .as_u64()
        .unwrap();
    let b = call(&mut c, "fs:write", json!([id, "# 第二次"]))
        .unwrap()
        .as_u64()
        .unwrap();
    assert!(b > a);
    assert_eq!(
        call(&mut c, "fs:read", json!([id])).unwrap()["content"],
        "# 第二次"
    );
}
#[test]
fn isolated_sessions() {
    let mut c = core();
    let mut d = core();
    let id = call(&mut c, "dialog:save", json!([])).unwrap();
    call(&mut c, "fs:write", json!([id, "# 一次会话"])).unwrap();
    assert_eq!(
        call(&mut d, "fs:stat", json!([id])).unwrap()["exists"],
        false
    );
}
#[test]
fn refuses_foreign_path() {
    let mut c = core();
    assert!(call(&mut c, "fs:read", json!(["/outside"])).is_err());
    assert!(call(&mut c, "fs:write", json!(["/outside", "text"])).is_err());
}
#[test]
fn refuses_large_or_wrong_document_values() {
    let mut c = core();
    let id = call(&mut c, "dialog:save", json!([])).unwrap();
    assert!(call(&mut c, "fs:write", json!([id, 42])).is_err());
    assert!(call(&mut c, "fs:write", json!([id, "x".repeat(1024 * 1024 + 1)])).is_err());
}
#[test]
fn partial_settings_and_malformed_type_preserve_other_fields() {
    let mut c = core();
    let a = call(&mut c, "settings:get", json!([])).unwrap();
    let v = call(
        &mut c,
        "settings:set",
        json!([{"appearance":{"fontSize":19},"image":"wrong"}]),
    )
    .unwrap();
    assert_eq!(v["appearance"]["fontSize"], 19);
    assert_eq!(a["appearance"]["lineHeight"], v["appearance"]["lineHeight"]);
    assert!(v["image"].is_object());
}
#[test]
fn unsafe_settings_remain_disabled() {
    let mut c = core();
    let v=call(&mut c,"settings:set",json!([{"general":{"keepHistory":true,"recoverDrafts":true},"image":{"uploadCommand":"unused","insertAction":"upload"}}])).unwrap();
    assert_eq!(v["general"]["keepHistory"], true);
    assert_eq!(v["general"]["recoverDrafts"], true);
    assert_eq!(v["image"]["uploadCommand"], "");
    assert_eq!(v["image"]["insertAction"], "copyAssets");
}
#[test]
fn throws_on_disabled_or_malformed_commands() {
    let mut c = core();
    for name in [
        "update:install",
        "shell:openExternal",
        "image:upload",
        "plugin:fs|read_file",
        "fs:trash",
    ] {
        assert!(call(&mut c, name, json!([])).is_err(), "{name}");
    }
    assert!(call(&mut c, "window:init", json!("invalid")).is_err());
}

struct Temp(std::path::PathBuf);
impl Temp {
    fn new() -> Self {
        use std::sync::atomic::{AtomicUsize, Ordering};
        static NEXT: AtomicUsize = AtomicUsize::new(0);
        loop {
            let n = NEXT.fetch_add(1, Ordering::Relaxed);
            let path =
                std::env::temp_dir().join(format!("inkora-parity-{}-{n}", std::process::id()));
            match std::fs::create_dir(&path) {
                Ok(()) => return Self(path),
                Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
                Err(e) => panic!("Cannot create test workspace: {e}"),
            }
        }
    }
    fn open(&self) -> Result<Core, &'static str> {
        let defaults: Value =
            serde_json::from_str(include_str!("../../Fixtures/defaults.json")).unwrap();
        Core::new(json!({"markdown":"# 示例","defaults":defaults,"workspace":self.0}))
    }
}
impl Drop for Temp {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

#[test]
fn persists_document_settings_draft_history_and_state_across_open() {
    let temp = Temp::new();
    let path = {
        let mut c = temp.open().unwrap();
        let path = call(&mut c, "dialog:save", json!([])).unwrap();
        call(&mut c, "fs:write", json!([path, "# 已保存"])).unwrap();
        call(
            &mut c,
            "settings:set",
            json!([{"appearance":{"fontSize":23}}]),
        )
        .unwrap();
        call(&mut c, "state:set", json!([{"recentFiles":[path]}])).unwrap();
        call(
            &mut c,
            "draft:save",
            json!([{"id":"one","path":path,"title":"标题","content":"# 草稿"}]),
        )
        .unwrap();
        call(&mut c, "history:save", json!([path, "# 旧版本"])).unwrap();
        path
    };
    let mut c = temp.open().unwrap();
    assert_eq!(
        call(&mut c, "fs:read", json!([path])).unwrap()["content"],
        "# 已保存"
    );
    assert_eq!(
        call(&mut c, "settings:get", json!([])).unwrap()["appearance"]["fontSize"],
        23
    );
    assert_eq!(
        call(&mut c, "state:get", json!([])).unwrap()["recentFiles"][0],
        path
    );
    assert_eq!(
        call(&mut c, "draft:list", json!([])).unwrap()[0]["content"],
        "# 草稿"
    );
    let list = call(&mut c, "history:list", json!([path])).unwrap();
    assert_eq!(
        call(&mut c, "history:read", json!([path, list[0]["id"]])).unwrap(),
        "# 旧版本"
    );
    call(&mut c, "draft:delete", json!(["one"])).unwrap();
    drop(c);
    let mut c = temp.open().unwrap();
    assert_eq!(call(&mut c, "draft:list", json!([])).unwrap(), json!([]));
}
#[test]
fn refuses_concurrent_open() {
    let temp = Temp::new();
    let c = temp.open().unwrap();
    assert!(temp.open().is_err());
    drop(c);
    assert!(temp.open().is_ok());
}
#[test]
fn refuses_corrupt_snapshot_without_overwriting() {
    let temp = Temp::new();
    drop(temp.open().unwrap());
    let file = temp.0.join("workspace-v1.json");
    std::fs::write(&file, b"broken").unwrap();
    assert!(temp.open().is_err());
    assert_eq!(std::fs::read(&file).unwrap(), b"broken");
}
#[test]
fn failed_disk_commit_does_not_modify_document_in_memory() {
    let temp = Temp::new();
    let mut c = temp.open().unwrap();
    let path = call(&mut c, "dialog:save", json!([])).unwrap();
    std::fs::create_dir(temp.0.join("workspace-v1.json")).unwrap();
    assert!(call(&mut c, "fs:write", json!([path, "should not commit"])).is_err());
    assert!(call(&mut c, "fs:read", json!([path])).is_err());
}

#[test]
fn chosen_file_round_trips_utf8_bom_and_crlf() {
    let dir = Temp::new();
    let mut c = dir.open().unwrap();
    let path = dir.0.join("chosen.md");
    std::fs::write(&path, b"\xef\xbb\xbf# original\r\n").unwrap();
    let id = c.grant_local_file(&path, true, false).unwrap();
    let text = call(&mut c, "fs:read", json!([id])).unwrap();
    assert_eq!(text["content"], "# original\n");
    assert_eq!(text["encoding"], "utf-8-bom");
    assert_eq!(text["lineEnding"], "crlf");
    call(&mut c, "fs:write", json!([id, "# original\n"])).unwrap();
    assert_eq!(std::fs::read(&path).unwrap(), b"\xef\xbb\xbf# original\r\n");
    call(&mut c, "fs:write", json!([id, "# edited\n"])).unwrap();
    assert_eq!(std::fs::read(&path).unwrap(), b"\xef\xbb\xbf# edited\r\n");
}
#[test]
fn external_edit_is_preserved_and_reopening_grant_is_session_only() {
    let dir = Temp::new();
    let mut c = dir.open().unwrap();
    let path = dir.0.join("chosen.md");
    std::fs::write(&path, b"old\n").unwrap();
    let id = c.grant_local_file(&path, true, false).unwrap();
    let old = call(&mut c, "fs:read", json!([id])).unwrap();
    std::fs::write(&path, b"external\n").unwrap();
    let stat = call(&mut c, "fs:stat", json!([id])).unwrap();
    assert!(stat["mtime"].as_u64().unwrap() > old["mtime"].as_u64().unwrap() + 2);
    assert!(call(&mut c, "fs:write", json!([id, "other"])).is_err());
    assert_eq!(std::fs::read(&path).unwrap(), b"external\n");
    drop(c);
    let mut c = dir.open().unwrap();
    assert!(call(&mut c, "fs:read", json!([id])).is_err());
}
#[test]
fn chosen_new_file_creation_and_ungranted_files() {
    let dir = Temp::new();
    let mut c = dir.open().unwrap();
    let p = dir.0.join("new.md");
    assert!(call(&mut c, "fs:write", json!([p, "unapproved"])).is_err());
    assert!(!p.exists());
    let id = c.grant_local_file(&p, true, true).unwrap();
    call(
        &mut c,
        "fs:write",
        json!([id,"line 1\nline 2\n",{"lineEnding":"crlf"}]),
    )
    .unwrap();
    assert_eq!(std::fs::read(&p).unwrap(), b"line 1\r\nline 2\r\n");
    let p = dir.0.join("other.exe");
    assert!(c.grant_local_file(&p, true, true).is_err());
}
#[test]
fn refuses_unsupported_bytes_mixed_endings_changes_and_links() {
    let dir = Temp::new();
    let mut c = dir.open().unwrap();
    let p = dir.0.join("bad.md");
    std::fs::write(&p, [255, 254, 0]).unwrap();
    assert!(c.grant_local_file(&p, true, false).is_err());
    let mixed = dir.0.join("mixed.md");
    std::fs::write(&mixed, b"a\r\nb\n").unwrap();
    let id = c.grant_local_file(&mixed, true, false).unwrap();
    call(&mut c, "fs:write", json!([id, "a\nb\n"])).unwrap();
    assert!(call(&mut c, "fs:write", json!([id, "changed\n"])).is_err());
    assert_eq!(std::fs::read(&mixed).unwrap(), b"a\r\nb\n");
    #[cfg(unix)]
    {
        let link = dir.0.join("link.md");
        std::os::unix::fs::symlink(&mixed, &link).unwrap();
        assert!(c.grant_local_file(&link, true, false).is_err());
    }
}

#[test]
fn folder_tree_and_search_resolve_duplicate_names_and_utf16_columns() {
    let temp = Temp::new();
    let root = temp.0.join("笔记 空格");
    std::fs::create_dir_all(root.join("notes")).unwrap();
    std::fs::write(root.join("same.md"), "😀 Needle root\nNEEDLEs ignored\n").unwrap();
    std::fs::write(root.join("notes/same.md"), b"needle nested\r\n").unwrap();
    let mut c = core();
    let id = c.grant_folder(&root).unwrap();
    assert_eq!(call(&mut c, "fs:stat", json!([id])).unwrap()["dir"], true);
    assert_eq!(
        call(&mut c, "fs:tree", json!([id])).unwrap()["children"]
            .as_array()
            .unwrap()
            .len(),
        2
    );
    let res = call(
        &mut c,
        "fs:search",
        json!([id,{"query":"needle","wholeWord":true}]),
    )
    .unwrap();
    let res = res.as_array().unwrap();
    assert_eq!(res[0]["rel"], "notes/same.md");
    assert_eq!(res[1]["rel"], "same.md");
    assert_eq!(res[1]["matches"][0]["col"], 3);
    assert_eq!(res[1]["matches"].as_array().unwrap().len(), 1);
    assert_eq!(
        call(&mut c, "fs:read", json!([res[0]["path"]])).unwrap()["content"],
        "needle nested\n"
    );
    assert_eq!(
        call(&mut c, "fs:read", json!([res[0]["path"]])).unwrap()["lineEnding"],
        "crlf"
    );
    assert_eq!(
        call(&mut c, "fs:read", json!([res[1]["path"]])).unwrap()["readOnly"],
        true
    );
    assert!(
        call(
            &mut c,
            "fs:write",
            json!([res[1]["path"], "should not write"])
        )
        .is_err()
    );
}

#[cfg(unix)]
#[test]
fn folder_switch_invalidates_previous_ids_and_does_not_follow_links() {
    use std::os::unix::fs::symlink;
    let one = Temp::new();
    let two = Temp::new();
    std::fs::write(one.0.join("same.md"), "one").unwrap();
    std::fs::write(two.0.join("same.md"), "two").unwrap();
    symlink(two.0.join("same.md"), one.0.join("alias.md")).unwrap();
    symlink(&two.0, one.0.join("linked-dir")).unwrap();
    let mut c = core();
    let a = c.grant_folder(&one.0).unwrap();
    assert_eq!(
        call(&mut c, "fs:tree", json!([a])).unwrap()["children"]
            .as_array()
            .unwrap()
            .len(),
        1
    );
    for path in ["alias.md", "linked-dir/same.md", "../same.md", "same.md/"] {
        assert!(call(&mut c, "fs:read", json!([format!("{a}/{path}")])).is_err());
    }
    let b = c.grant_folder(&two.0).unwrap();
    assert!(call(&mut c, "fs:tree", json!([a])).is_err());
    assert!(call(&mut c, "fs:read", json!([format!("{a}/same.md")])).is_err());
    assert_eq!(
        call(&mut c, "fs:read", json!([format!("{b}/same.md")])).unwrap()["content"],
        "two"
    );
    assert!(call(&mut c, "fs:search", json!([b,{"query":"[","regex":true}])).is_err());
}

#[cfg(windows)]
#[test]
fn windows_grants_only_selected_local_roots_and_rejects_linked_files() {
    let one = Temp::new();
    let two = Temp::new();
    std::fs::write(one.0.join("same.md"), b"first\r\n").unwrap();
    std::fs::write(two.0.join("same.md"), b"second\n").unwrap();
    // Creating a hard link on NTFS does not require symbolic link privileges.
    std::fs::hard_link(two.0.join("same.md"), one.0.join("hard.md")).unwrap();
    let mut c = core();
    assert!(c.grant_folder(std::path::Path::new("relative")).is_err());
    let a = c.grant_folder(&one.0).unwrap();
    assert_eq!(
        call(&mut c, "fs:tree", json!([a])).unwrap()["children"]
            .as_array()
            .unwrap()
            .len(),
        1
    );
    assert!(call(&mut c, "fs:read", json!([format!("{a}/hard.md")])).is_err());
    let b = c.grant_folder(&two.0).unwrap();
    assert!(call(&mut c, "fs:tree", json!([a])).is_err());
    assert!(call(&mut c, "fs:read", json!([format!("{a}/same.md")])).is_err());
    // The source with a second hard link is also hidden.
    assert!(call(&mut c, "fs:read", json!([format!("{b}/same.md")])).is_err());
}

#[test]
fn custom_css_themes_are_bounded_local_and_stable() {
    let root = Temp::new();
    let mut c = root.open().unwrap();
    assert_eq!(call(&mut c, "themes:list", json!([])).unwrap(), json!([]));
    let themes = root.0.join("themes");
    std::fs::create_dir(&themes).unwrap();
    std::fs::write(themes.join("细节-dark.css"), b":root { --paper: #172839 }").unwrap();
    std::fs::write(themes.join("too-big.css"), vec![b'x'; 65537]).unwrap();
    std::fs::write(themes.join("unrelated.md"), b"not css").unwrap();
    #[cfg(unix)]
    {
        let outside = Temp::new();
        let private = outside.0.join("private.css");
        std::fs::write(&private, b"private").unwrap();
        std::os::unix::fs::symlink(&private, themes.join("shortcut.css")).unwrap();
        assert_eq!(
            call(&mut c, "themes:list", json!([]))
                .unwrap()
                .as_array()
                .unwrap()
                .len(),
            1
        );
    }
    let original = call(&mut c, "themes:list", json!([])).unwrap();
    assert_eq!(original.as_array().unwrap().len(), 1);
    assert_eq!(original[0]["name"], "细节-dark");
    assert_eq!(original[0]["kind"], "dark");
    assert!(original[0]["id"].as_str().unwrap().starts_with("custom-"));
    assert!(call(&mut c, "themes:list", json!(["/outside"])).is_err());
    drop(c);
    assert_eq!(
        call(&mut root.open().unwrap(), "themes:list", json!([])).unwrap(),
        original
    );
}

#[test]
fn child_themes_are_scoped_to_its_own_app_profile() {
    let parent = Temp::new();
    let other = Temp::new();
    for (profile, theme) in [(&parent, "shared-dark.css"), (&other, "outside-dark.css")] {
        let themes = profile.0.join("themes");
        std::fs::create_dir(&themes).unwrap();
        std::fs::write(themes.join(theme), b":root { --paper: #172839 }").unwrap();
    }
    let defaults: Value =
        serde_json::from_str(include_str!("../../Fixtures/defaults.json")).unwrap();
    let child = parent.0.join("windows").join("child");
    std::fs::create_dir_all(&child).unwrap();
    let open = |profile: &Temp| {
        Core::new(json!({
            "markdown":"# 示例", "defaults":defaults, "workspace":child,
            "themeWorkspace":profile.0.canonicalize().unwrap(),
        }))
        .unwrap()
    };
    let mut accepted = open(&parent);
    let themes = call(&mut accepted, "themes:list", json!([])).unwrap();
    assert_eq!(themes.as_array().unwrap().len(), 1);
    assert_eq!(themes[0]["name"], "shared-dark");
    drop(accepted);
    assert_eq!(
        call(&mut open(&other), "themes:list", json!([])).unwrap(),
        json!([])
    );
}

#[test]
fn chosen_file_drafts_persist_as_detached_copies_without_reviving_approval() {
    let root = Temp::new();
    let source = root.0.join("笔记.md");
    std::fs::write(&source, "# 原件\n").unwrap();
    let mut opened = root.open().unwrap();
    let draft = |path: &std::path::Path| {
        json!({"id":"selected","path":path,"title":"笔记.md","content":"# 修改后\n"})
    };
    assert!(call(&mut opened, "draft:save", json!([draft(&source)])).is_err());
    let grant = opened.grant_local_file(&source, true, false).unwrap();
    let scoped = draft(std::path::Path::new(&grant));
    call(&mut opened, "draft:save", json!([scoped])).unwrap();
    assert_eq!(std::fs::read_to_string(&source).unwrap(), "# 原件\n");
    let on_disk: Value =
        serde_json::from_slice(&std::fs::read(root.0.join("workspace-v1.json")).unwrap()).unwrap();
    assert_eq!(on_disk["recovery"]["drafts"]["selected"]["path"], grant);
    drop(opened);

    let mut reopened = root.open().unwrap();
    assert!(call(&mut reopened, "fs:read", json!([grant])).is_err());
    assert!(call(&mut reopened, "fs:write", json!([grant, "overwrite"])).is_err());
    let copies = call(&mut reopened, "draft:list", json!([])).unwrap();
    assert_eq!(copies.as_array().unwrap().len(), 1);
    assert_eq!(copies[0]["id"], "selected");
    assert_eq!(copies[0]["path"], Value::Null);
    assert_eq!(copies[0]["title"], "笔记.md（恢复副本）");
    assert_eq!(copies[0]["content"], "# 修改后\n");
}

#[test]
fn chosen_file_rename_transfers_grant_and_never_overwrites() {
    let temp = Temp::new();
    let src = temp.0.join("原 文件.md");
    let existing = temp.0.join("冲突.md");
    let dst = temp.0.join("改名 后.md");
    let exact = b"\xef\xbb\xbf# old\r\n";
    std::fs::write(&src, exact).unwrap();
    std::fs::write(&existing, b"keep").unwrap();
    let mut c = temp.open().unwrap();
    let id = c.grant_local_file(&src, true, false).unwrap();
    for name in ["../escape.md", "nested/file.md", "file.exe", "冲突.md"] {
        assert!(
            call(&mut c, "fs:rename", json!([id, name])).is_err(),
            "{name}"
        );
    }
    assert_eq!(std::fs::read(&src).unwrap(), exact);
    assert_eq!(std::fs::read(&existing).unwrap(), b"keep");
    let new = call(&mut c, "fs:rename", json!([id, "改名 后.md"])).unwrap();
    assert!(!src.exists());
    assert_eq!(std::fs::read(&dst).unwrap(), exact);
    assert!(call(&mut c, "fs:write", json!([id, "no"])).is_err());
    assert_eq!(
        call(&mut c, "import:file", json!([new])).unwrap(),
        json!({"kind":"markdown","text":"# old\n"})
    );
    call(&mut c, "fs:write", json!([new, "# next\n"])).unwrap();
    assert_eq!(std::fs::read(&dst).unwrap(), b"\xef\xbb\xbf# next\r\n");
}
