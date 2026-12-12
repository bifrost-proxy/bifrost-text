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
        let pick = || {
            assert_eq!(mode, "folder", "Unexpected picker");
            let count = picked.get();
            picked.set(count + 1);
            Ok((count == 0).then(|| folder.clone()))
        };
        let mut core = bridge::open(&workspace).unwrap();
        let sample = r#"{"id":1,"raw":"{}"}"#;
        assert!(bridge::response(&mut core, "https://example.invalid/", sample, pick).is_none());
        assert!(bridge::response(&mut core, ENTRY, r#"{"id":0,"raw":"{}"}"#, pick).is_none());
        assert!(bridge::response(&mut core, ENTRY, "invalid", pick).is_none());
        let mut js = Command::new("node")
            .args(["tests/adapter.mjs", mode])
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()
            .unwrap();
        let mut requests = 0;
        for line in BufReader::new(js.stdout.take().unwrap()).lines() {
            let reply = bridge::response(&mut core, ENTRY, &line.unwrap(), pick).unwrap();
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
