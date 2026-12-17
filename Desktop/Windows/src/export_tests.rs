use super::*;
use serde_json::json;

const HEAD: &str = "<!doctype html>\n<html lang=\"en\">\n<head>";

fn args(ext: &str) -> Vec<Value> {
    vec![
        json!({"title":"Export","defaultPath":format!("C:/ignored/标题.{ext}"),"filters":[{"extensions":[ext]}]}),
    ]
}

struct Workspace(PathBuf);
impl Workspace {
    fn new() -> Self {
        let root = std::env::temp_dir().join(format!(
            "bdoc-export-tests-{}-{}",
            std::process::id(),
            NEXT.fetch_add(1, Ordering::Relaxed)
        ));
        fs::create_dir(&root).unwrap();
        Self(root)
    }
}
impl Drop for Workspace {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

#[test]
fn dialog_defaults_are_only_a_basename_and_unknown_formats_are_blocked() {
    let mut export = Exports::default();
    assert!(is_save("dialog:save", &args("html")));
    assert!(!is_save(
        "dialog:save",
        &[json!({"defaultPath":"draft.md"})]
    ));
    assert_eq!(
        export
            .pick(&args("html"), |kind, name| {
                assert_eq!((kind, name), (Format::Html, "标题.html"));
                Ok(None)
            })
            .unwrap(),
        Value::Null
    );
    for kind in ["docx", "exe", "svg"] {
        assert!(
            export
                .pick(&args(kind), |_, _| panic!("invalid format reached dialog"))
                .is_err()
        );
    }
    for name in [
        "C:/dev/NUL.html",
        "C:/foo/Report:stream.html",
        "report.html ",
        "CON.any.html",
    ] {
        let mut arg = args("html");
        arg[0]["defaultPath"] = json!(name);
        assert!(
            export
                .pick(&arg, |_, _| panic!("invalid name reached dialog"))
                .is_err()
        );
    }
    assert!(
        export
            .text(&[json!("/export/never-granted/x.txt"), json!("test")])
            .is_err()
    );
}

#[test]
fn first_export_and_repeat_only_update_the_dialog_destination() {
    let workspace = Workspace::new();
    let path = workspace.0.join("中文.txt");
    let before = workspace.0.join("unrelated.txt");
    fs::write(&before, "retain").unwrap();
    let mut export = Exports::default();
    let token = export
        .pick(&args("txt"), |_, _| Ok(Some(path.clone())))
        .unwrap();
    assert!(!path.exists());
    assert!(export.last(std::slice::from_ref(&token)).is_err());
    export
        .text(&[token.clone(), json!("第一行\r\n第二行")])
        .unwrap();
    assert_eq!(fs::read(&path).unwrap(), "第一行\r\n第二行".as_bytes());
    assert_eq!(
        export.last(std::slice::from_ref(&token)).unwrap(),
        path.canonicalize().unwrap()
    );
    export.text(&[token.clone(), json!("再导出")]).unwrap();
    assert_eq!(fs::read(&path).unwrap(), "再导出".as_bytes());
    let later = export
        .pick(&args("txt"), |_, _| Ok(Some(path.clone())))
        .unwrap();
    assert_ne!(token, later);
    fs::write(&path, "外部改动").unwrap();
    assert!(export.text(&[later.clone(), json!("不覆盖")]).is_err());
    assert!(export.text(&[token.clone(), json!("不覆盖")]).is_err());
    assert!(export.last(&[token]).is_err());
    assert_eq!(fs::read_to_string(&path).unwrap(), "外部改动");
    assert_eq!(fs::read_to_string(&before).unwrap(), "retain");
    assert_eq!(fs::read_dir(&workspace.0).unwrap().count(), 2);
}

#[test]
fn missing_destination_appearance_and_cancel_do_not_reuse_authority() {
    let workspace = Workspace::new();
    let path = workspace.0.join("existing.txt");
    let mut export = Exports::default();
    let token = export
        .pick(&args("txt"), |_, _| Ok(Some(path.clone())))
        .unwrap();
    fs::write(&path, "created by another writer").unwrap();
    assert!(export.text(&[token.clone(), json!("forbidden")]).is_err());
    assert_eq!(
        fs::read_to_string(&path).unwrap(),
        "created by another writer"
    );
    export.pick(&args("txt"), |_, _| Ok(None)).unwrap();
    assert!(export.text(&[token, json!("forbidden")]).is_err());
    assert!(
        export
            .pick(&args("txt"), |_, _| Ok(Some(
                workspace.0.join("misleading.html")
            )))
            .is_err()
    );
}

#[test]
fn approved_existing_file_can_be_atomically_replaced() {
    let workspace = Workspace::new();
    let path = workspace.0.join("already.txt");
    fs::write(&path, "preexisting bytes").unwrap();
    let mut export = Exports::default();
    let token = export
        .pick(&args("txt"), |_, _| Ok(Some(path.clone())))
        .unwrap();
    export.text(&[token, json!("短")]).unwrap();
    assert_eq!(fs::read_to_string(&path).unwrap(), "短");
    assert_eq!(fs::read_dir(&workspace.0).unwrap().count(), 1);
}

#[cfg(windows)]
#[test]
fn failed_repeat_keeps_previous_export_and_can_retry() {
    use std::os::windows::fs::OpenOptionsExt;
    use windows::Win32::Storage::FileSystem::FILE_SHARE_READ;

    let workspace = Workspace::new();
    let path = workspace.0.join("双语报告.txt");
    let mut export = Exports::default();
    let token = export
        .pick(&args("txt"), |_, _| Ok(Some(path.clone())))
        .unwrap();
    let original = "正文 / Original";
    export.text(&[token.clone(), json!(original)]).unwrap();

    assert_eq!(export.pick(&args("txt"), |_, _| Ok(None)), Ok(Value::Null));
    assert_eq!(fs::read(&path).unwrap(), original.as_bytes());

    // A reader that does not share DELETE denies the final replacement,
    // but still allows validation of the existing file before the rename.
    let reader = OpenOptions::new()
        .read(true)
        .share_mode(FILE_SHARE_READ.0)
        .open(&path)
        .unwrap();
    let replacement = "更新 / Updated";
    assert_eq!(export.text(&[token.clone(), json!(replacement)]), Err(IO));
    assert_eq!(fs::read(&path).unwrap(), original.as_bytes());
    assert_eq!(fs::read_dir(&workspace.0).unwrap().count(), 1);
    drop(reader);

    export.text(&[token.clone(), json!(replacement)]).unwrap();
    assert_eq!(fs::read(&path).unwrap(), replacement.as_bytes());
    assert_eq!(export.last(&[token]).unwrap(), path.canonicalize().unwrap());
    assert_eq!(fs::read_dir(&workspace.0).unwrap().count(), 1);
}

#[test]
fn html_rewrites_output_and_constrains_script_execution() {
    let simple = format!(
        r#"{HEAD}<meta name="generator" content="Inkora"></head><body><h1>正文</h1></body></html>"#
    );
    let result = html(&simple).unwrap();
    assert!(result.contains(r#"content="Bdoc""#));
    assert!(result.contains("script-src 'none'"));
    assert!(result.contains("<h1>正文</h1>"));
    assert!(result.starts_with(&format!(
        "{HEAD}\n<meta charset=\"utf-8\">\n<meta http-equiv=\"Content-Security-Policy\""
    )));
    let styled =
        format!("{HEAD}<style>h1 {{color:red}}</style></head><body><h1>正文</h1></body></html>");
    assert!(html(&styled).unwrap().contains("<style>"));
    for body in [
        "<script>alert(1)</script>",
        "<SCRIPT src=x></SCRIPT>",
        "<meta http-equiv=refresh>",
        "<iframe src=x>",
        "<object data=x>",
        "<base href=x>",
    ] {
        assert!(html(&format!("{HEAD}</head><body>{body}</body>")).is_err());
    }
    assert!(html(&format!("<script>{HEAD}")).is_err());
}

#[test]
fn packaged_math_css_uses_local_fonts_when_available() {
    if crate::bridge::resource("GET", "bifrost://localhost/assets/index-CAHpGxz8.css").is_some() {
        let data = math_css().unwrap();
        assert!(data.contains(".katex") && data.contains("data:font/woff2;base64,"));
        assert!(!data.contains("url(./KaTeX_"));
    } else {
        assert!(math_css().is_err());
    }
}

#[test]
fn slides_only_allow_a_pinned_controller_and_refuse_other_script_blocks() {
    let script = "document.documentElement.className='sample-slide'";
    let hash = STANDARD.encode(Sha256::digest(script.as_bytes()));
    let deck = format!(
        "{HEAD}</head><body><section class=\"slide\">sample</section><script>{script}</script></body></html>"
    );
    assert!(
        secure_markup(&deck, &hash)
            .unwrap()
            .contains(&format!("script-src 'sha256-{hash}'"))
    );
    assert!(html(&deck).is_err());
    for bad in [
        deck.replace("<script>", "<script defer>"),
        deck.replace("</script>", "</script><script>second</script>"),
        deck.replace("sample-slide", "edited-slide"),
    ] {
        assert!(secure_markup(&bad, &hash).is_err());
    }
}

#[test]
fn route_yields_opaque_handle_before_html_write() {
    let workspace = Workspace::new();
    let target = workspace.0.join("交付.html");
    let mut exports = Exports::default();
    let dispatch = |exports: &mut Exports, channel: &str, physical_args: &[Value]| {
        let request =
            json!({"id":11,"raw":json!({"channel":channel,"args":physical_args}).to_string()});
        crate::bridge::response(
            crate::bridge::ENTRY,
            &request.to_string(),
            |_, channel, args| {
                exports
                    .dispatch(channel, args, |_, _| Ok(Some(target.clone())))
                    .unwrap()
            },
        )
        .unwrap()
    };
    let first = dispatch(&mut exports, "dialog:save", &args("html"));
    let encoded = first
        .strip_prefix("window.__bifrostReply(11,")
        .unwrap()
        .strip_suffix(')')
        .unwrap();
    let content = serde_json::from_str::<String>(encoded).unwrap();
    let response: Value = serde_json::from_str(&content).unwrap();
    assert!(response["value"].as_str().unwrap().starts_with("/export/"));
    assert!(!first.contains(workspace.0.to_string_lossy().as_ref()));
    let sent = dispatch(
        &mut exports,
        "export:text",
        &[
            response["value"].clone(),
            json!(format!(
                "{HEAD}</head><body><strong>交付</strong></body></html>"
            )),
        ],
    );
    assert!(sent.contains("true"));
    assert!(
        fs::read_to_string(&target)
            .unwrap()
            .contains("<strong>交付</strong>")
    );
}

#[test]
fn pagination_is_typed_and_cannot_write_an_arbitrary_path() {
    let workspace = Workspace::new();
    let path = workspace.0.join("双语文档.pdf");
    let mut exports = Exports::default();
    let doc = json!(format!("{HEAD}</head><body>正文</body></html>"));
    assert!(
        exports
            .pages("export:pdf", &[doc.clone(), json!(path), json!({})], "")
            .is_err()
    );
    let token = exports
        .pick(&args("pdf"), |_, _| Ok(Some(path.clone())))
        .unwrap();
    assert!(exports.text(&[token.clone(), json!("%PDF-1.7")]).is_err());
    for config in [
        json!({"pageSize":"poster"}),
        json!({"margin":51}),
        json!({"landscape":"yes"}),
        json!(false),
    ] {
        assert!(
            exports
                .pages("export:pdf", &[doc.clone(), token.clone(), config], "")
                .is_err()
        );
    }
    let page = exports
        .pages(
            "export:pdf",
            &[
                doc.clone(),
                token.clone(),
                json!({
                    "pageSize":"Letter","margin":15,"landscape":true,
                    "header":"${title} ${today}","title":"</style><script>oops</script>",
                    "footer":"${pageNo}/${totalPages}"
                }),
            ],
            "2026-12-13",
        )
        .unwrap();
    assert!(
        page.landscape
            && (page.width - 8.5).abs() < 0.01
            && (page.height - 11.).abs() < 0.01
            && (page.margin - 15. / 25.4).abs() < 0.01
    );
    assert!(
        page.markup.contains("counter(page)")
            && page.markup.contains("counter(pages)")
            && !page.markup.contains("<script")
    );
    assert_eq!(page.token.as_deref(), token.as_str());
    assert!(
        exports
            .publish_pdf(token.as_str().unwrap(), b"%PDF-1.7\ntruncated")
            .is_err()
    );
    assert!(!path.exists());
    assert!(
        exports
            .pages("export:print", &[doc.clone(), token], "")
            .is_err()
    );
    assert!(
        exports
            .pages("export:print", &[doc], "")
            .unwrap()
            .token
            .is_none()
    );
    assert!(
        exports
            .pages(
                "export:print",
                &[json!(format!("{HEAD}<script>alert(1)</script></head>"))],
                ""
            )
            .is_err()
    );
}

#[test]
fn deferred_replies_are_not_reported_as_initial_success() {
    use crate::bridge::{ENTRY, reply, route};
    let raw =
        json!({"id":5,"raw":json!({"channel":"export:pdf","args":[]}).to_string()}).to_string();
    assert!(
        route(ENTRY, &raw, |id, _, channel, _| {
            assert_eq!(id, 5);
            assert_eq!(channel, "export:pdf");
            Ok(None)
        })
        .is_none()
    );
    assert!(
        reply(5, Err("render failed"))
            .unwrap()
            .contains("render failed")
    );
}
