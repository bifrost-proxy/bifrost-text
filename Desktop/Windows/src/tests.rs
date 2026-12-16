use super::bridge::{self, ENTRY};
use std::{
    io::{BufRead, BufReader, Write},
    process::{Command, Stdio},
    time::{SystemTime, UNIX_EPOCH},
};

#[test]
fn resources_are_exact_read_only_and_staged() {
    for path in ["index.html?other", "fixture.json", "bridge/unknown.mjs", ""] {
        assert!(bridge::resource("GET", &format!("bifrost://localhost/{path}")).is_none());
    }
    assert!(bridge::resource("GET", ENTRY).is_none());
    assert!(bridge::resource("POST", "bifrost://localhost/index.html").is_none());
    if let Some(root) = option_env!("BIFROST_TEXT_WINDOWS_WEB") {
        let (mime, index) = bridge::resource("GET", "bifrost://localhost/index.html").unwrap();
        assert!(mime.starts_with("text/html"));
        assert!(
            std::str::from_utf8(index)
                .unwrap()
                .contains("./bridge/startup.mjs")
        );
        let (mime, _) = bridge::resource("GET", "bifrost://localhost/bridge/startup.mjs").unwrap();
        assert!(mime.starts_with("text/javascript"));
        // Compare the actual staged JS, CSS, fonts, and bridge modules byte
        // for byte. A newly introduced filename convention must not silently
        // leave the offline editor with missing dependencies.
        let root = std::path::Path::new(root);
        let mut directories = vec![root.to_path_buf()];
        let mut files = 0;
        while let Some(dir) = directories.pop() {
            for entry in std::fs::read_dir(dir).unwrap() {
                let entry = entry.unwrap();
                let path = entry.path();
                if entry.file_type().unwrap().is_dir() {
                    directories.push(path);
                } else if entry.file_type().unwrap().is_file()
                    && !entry.file_name().to_string_lossy().starts_with('.')
                {
                    let name = path
                        .strip_prefix(root)
                        .unwrap()
                        .to_str()
                        .unwrap()
                        .replace('\\', "/");
                    let (_, bytes) =
                        bridge::resource("GET", &format!("bifrost://localhost/{name}"))
                            .unwrap_or_else(|| panic!("Missing staged asset: {name}"));
                    assert!(
                        std::fs::read(path).unwrap() == bytes,
                        "Wrong bytes for {name}"
                    );
                    files += 1;
                }
            }
        }
        assert!(files > 4, "No editor assets were staged");
    }
}

#[test]
fn js_transport_adapter_and_core_reopen() {
    let id = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let workspace = std::env::temp_dir().join(format!("bifrost-text test 中文-{id}"));
    std::fs::create_dir(&workspace).unwrap();
    let folder = workspace.join("笔记 空格");
    std::fs::create_dir_all(folder.join("one")).unwrap();
    std::fs::create_dir_all(folder.join("two")).unwrap();
    std::fs::write(folder.join("one/notes.md"), b"first note\nneedle marker\n").unwrap();
    std::fs::write(
        folder.join("two/notes.md"),
        b"second note\r\nneedle marker\r\n",
    )
    .unwrap();
    for mode in ["edit", "reopen", "folder"] {
        let picked = std::cell::Cell::new(0);
        let pick = |kind| {
            assert_eq!(kind, bridge::Pick::Folder);
            assert_eq!(mode, "folder", "Unexpected picker");
            let count = picked.get();
            picked.set(count + 1);
            Ok(if count == 0 {
                vec![folder.clone()]
            } else {
                vec![]
            })
        };
        let mut core = bridge::open(&workspace).unwrap();
        let mut reply = |source: &str, message: &str| {
            bridge::response(source, message, |request, channel, args| {
                if channel == "dialog:openFolder" {
                    bridge::select(&mut core, bridge::Pick::Folder, args, pick)
                } else {
                    core.call(request)
                }
            })
        };
        let sample = r#"{"id":1,"raw":"{}"}"#;
        assert!(reply("https://example.invalid/", sample).is_none());
        assert!(reply(ENTRY, r#"{"id":0,"raw":"{}"}"#).is_none());
        assert!(reply(ENTRY, "invalid").is_none());
        let mut js = Command::new("node")
            .args(["tests/adapter.mjs", mode])
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()
            .unwrap();
        let mut requests = 0;
        for line in BufReader::new(js.stdout.take().unwrap()).lines() {
            let reply = reply(ENTRY, &line.unwrap()).unwrap();
            writeln!(js.stdin.as_mut().unwrap(), "{reply}").unwrap();
            requests += 1;
        }
        assert!(js.wait().unwrap().success());
        assert!(requests >= 4);
        assert_eq!(picked.get(), if mode == "folder" { 2 } else { 0 });
        assert_eq!(
            std::fs::read(folder.join("one/notes.md")).unwrap(),
            b"first note\nneedle marker\n"
        );
        assert_eq!(
            std::fs::read(folder.join("two/notes.md")).unwrap(),
            b"second note\r\nneedle marker\r\n"
        );
    }
    std::fs::remove_dir_all(workspace).unwrap();
}

use super::menu::{self, Action, Item};
use serde_json::{Value, json};

fn catalog() -> Value {
    json!({
        "commands":[
            {"id":"app.preferences","label":"Preferences"},
            {"id":"file.clearRecent","label":"Clear Recent Files"},
            {"id":"file.open","label":"Open","key":"CmdOrCtrl+O"},
            {"id":"file.import","label":"Import"},
            {"id":"file.rename","label":"Rename"},
            {"id":"fmt.bold","label":"Bold"},
            {"id":"view.sidebar","label":"Sidebar"},
            {"id":"app.checkUpdates","label":"Update"},
            {"id":"fmt.unreviewed","label":"Unreviewed"}],
        "template":[
            {"label":"File","items":["file.open","file.import","file.rename","-",{"label":"Recent","items":[],"dynamic":"recent"}]},
            {"label":"Edit","items":[{"role":"copy"},"fmt.bold","fmt.unreviewed"]},
            {"label":"View","items":["view.sidebar",{"label":"More","items":["view.sidebar"]}]},
            {"label":"Themes","items":[{"label":"Styles","dynamic":"themes","items":[]},{"label":"Code","dynamic":"codeThemes","items":[]}]},
            {"label":"Window","role":"window","items":[{"role":"minimize"},{"role":"zoom"},{"role":"front"}]}
        ],
        "themes":[{"id":"paper","name":"Xuan Paper","zh":"宣纸"}],
        "codeThemes":[{"id":"","name":"Match Theme","zh":"跟随主题"},{"id":"dark","name":"Dark"}],
        "zh":{"Open":"打开","File":"文件","Sidebar":"侧边栏"}
    })
}

fn flatten(items: &[Item]) -> Vec<(&str, Option<&Action>)> {
    let mut out = vec![];
    for item in items {
        match item {
            Item::Sub(label, children) => {
                assert!(!label.is_empty());
                out.extend(flatten(children))
            }
            Item::Leaf(label, action) => out.push((label.as_str(), action.as_ref())),
            Item::Separator => {}
        }
    }
    out
}

#[test]
fn native_menu_has_explicit_actions_and_synced_checks() {
    let recent = String::from("C:\\a&b\\读书.md");
    let rows = menu::build(
        &catalog(),
        &[json!({"id":"custom-0123456789abcdef","name":"A&B"})],
        std::slice::from_ref(&recent),
    )
    .unwrap();
    assert!(matches!(&rows[1],Item::Sub(label,_) if label=="文件"));
    let flat = flatten(&rows);
    let action = |name| flat.iter().find(|(label, _)| *label == name).unwrap().1;
    assert!(action("Update").is_none());
    assert!(action("Unreviewed").is_none());
    assert_eq!(
        action("打开\tCtrl+O"),
        Some(&Action::Editor("file.open".into(), None))
    );
    assert_eq!(action("Copy"), Some(&Action::Edit("copy")));
    assert_eq!(action("Minimize"), Some(&Action::Minimize));
    assert!(action("Import").is_some() && action("Rename").is_some());
    assert_eq!(action("C:\\a&&b\\读书.md"), Some(&Action::Recent(recent)));
    let state =
        json!({"checks":{"view.sidebar":true},"theme":"custom-0123456789abcdef","codeTheme":""});
    let checked = flat
        .iter()
        .filter_map(|(label, action)| action.is_some_and(|a| a.checked(&state)).then_some(*label))
        .collect::<Vec<_>>();
    assert_eq!(checked, ["侧边栏", "侧边栏", "A&&B", "跟随主题"]);
    assert!(action("宣纸").unwrap().checked(&json!({"theme":"paper"})));
    assert!(
        action("Dark")
            .unwrap()
            .checked(&json!({"codeTheme":"dark"}))
    );
}

#[test]
fn malformed_or_privileged_catalog_is_rejected() {
    let mut data = catalog();
    let original = data.clone();
    for invalid in ["update:install", "shell:openPath", "view.bad'", "a.b\0"] {
        data["commands"][0]["id"] = json!(invalid);
        assert!(menu::build(&data, &[], &[]).is_none());
    }
    data = original.clone();
    data["commands"][0]["id"] = json!("file.open");
    assert!(menu::build(&data, &[], &[]).is_none());
    data = original.clone();
    data["template"][1]["items"][0] = json!({"role":"launch"});
    assert!(menu::build(&data, &[], &[]).is_none());
    data = original.clone();
    data["themes"][0]["id"] = json!("a');alert('b");
    assert!(menu::build(&data, &[], &[]).is_none());
    data = original.clone();
    data["template"][0]["items"] = json!(vec!["file.open"; 151]);
    assert!(menu::build(&data, &[], &[]).is_none());
    assert!(
        menu::build(
            &original,
            &[json!({"id":"custom-invalid","name":"Theme"})],
            &[]
        )
        .is_none()
    );
    assert!(menu::build(&original, &[], &vec![String::new(); 25]).is_none());
}

#[test]
fn dispatch_is_local_and_crosses_the_real_js_listener() {
    let web = include_str!("../../../Bridge/Adapter/HostEvents.mjs");
    let path = "C:\\notes\\'你好\u{2028}x.md";
    let mut js = Command::new("node")
        .args(["--input-type=module", "-"])
        .stdin(Stdio::piped())
        .spawn()
        .unwrap();
    let mut input = js.stdin.take().unwrap();
    writeln!(
        input,
        r#"{web}
        import assert from 'node:assert/strict';
        const events=createHostEvents(),messages=[];
        events.catalog({catalog});
        events.listen({{event:"inkora",handler:events.register(e=>messages.push(e.payload))}});
        globalThis.window=globalThis;
        window.__inkoraNativeMenu=events.command; window.__inkoraNativeEvent=events.event;
        const location={{href:"https://example.invalid"}};
        window.top=window;
        {open}
        location.href="{ENTRY}";
        window.top={{}};
        {open}
        assert.equal(messages.length,0);
        window.top=window;
        {open}
        {theme}
        {recent}
        assert.deepEqual(messages,[
            {{channel:'command',args:['file.open']}},
            {{channel:'command',args:['codeTheme.set','']}},
            {{channel:'app:open-paths',args:[{{files:[{path}],folder:null}}]}}
        ]);
    "#,
        web = web,
        catalog = catalog(),
        open = Action::Editor("file.open".into(), None).script().unwrap(),
        theme = Action::Editor("codeTheme.set".into(), Some(String::new()))
            .script()
            .unwrap(),
        recent = Action::Recent(path.into()).script().unwrap(),
        path = json!(path)
    )
    .unwrap();
    drop(input);
    assert!(js.wait().unwrap().success());
}

#[test]
fn picker_authority_is_native_and_cancel_never_selects_demo() {
    use bridge::Pick;
    let workspace = std::env::temp_dir().join(format!("bdoc-picker-{}", std::process::id()));
    std::fs::create_dir(&workspace).unwrap();
    let mut core = bridge::open(&workspace.join("state")).unwrap();
    let file = workspace.join("合成.md");
    let target = workspace.join("保存.md");
    std::fs::write(&file, "# 中文导入").unwrap();
    assert_eq!(
        bridge::select(&mut core, Pick::Open, &[], |_| Ok(vec![])).unwrap(),
        json!([])
    );
    assert_eq!(
        bridge::select(&mut core, Pick::Save, &[], |_| Ok(vec![])).unwrap(),
        Value::Null
    );
    assert!(
        bridge::select(&mut core, Pick::Folder, &[json!(file)], |_| panic!(
            "renderer path reached picker"
        ))
        .is_err()
    );
    let approved = bridge::select(&mut core, Pick::Open, &[json!({"path":target})], |_| {
        Ok(vec![file.clone()])
    })
    .unwrap();
    assert_eq!(
        core.call(&json!({"channel":"import:file","args":[approved[0]]}))
            .unwrap(),
        json!({"kind":"markdown","text":"# 中文导入"})
    );
    assert!(
        core.call(&json!({"channel":"import:file","args":[target]}))
            .is_err()
    );
    assert!(
        core.call(&json!({"channel":"fs:write","args":[target,"forbidden"]}))
            .is_err()
    );
    let selected =
        bridge::select(&mut core, Pick::Save, &[], |_| Ok(vec![target.clone()])).unwrap();
    assert!(!target.exists());
    core.call(&json!({"channel":"fs:write","args":[selected,"# Saved"]}))
        .unwrap();
    assert_eq!(std::fs::read_to_string(target).unwrap(), "# Saved");
    assert_eq!(std::fs::read_to_string(file).unwrap(), "# 中文导入");
    std::fs::remove_dir_all(workspace).unwrap();
}

#[test]
fn menu_ipc_does_not_reach_dispatch_from_foreign_sources_or_bad_envelopes() {
    let message =
        json!({"id":1,"raw":json!({"channel":"menu:data","args":[catalog()]}).to_string()});
    for (source, body) in [
        ("https://example.invalid", message.to_string()),
        (ENTRY, json!({"id":0,"raw":message["raw"]}).to_string()),
        (
            ENTRY,
            json!({"id":1,"raw":message["raw"],"extra":true}).to_string(),
        ),
        (ENTRY, "x".repeat(bridge::MAX_MESSAGE + 1)),
    ] {
        assert!(
            bridge::response(source, &body, |_, _, _| panic!(
                "invalid native request reached dispatch"
            ))
            .is_none()
        );
    }
    let reply = bridge::response(ENTRY, &message.to_string(), |_, channel, args| {
        assert_eq!(channel, "menu:data");
        assert!(menu::build(&args[0], &[], &[]).is_some());
        Ok(Value::Null)
    })
    .unwrap();
    assert!(reply.starts_with("window.__bifrostReply(1,"));
}
