// Only immutable staged resources are visible to the renderer. No request is
// ever translated to an OS path while the application is running.
use std::{env, fs, path::PathBuf};

fn main() {
    #[cfg(windows)]
    if env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        app_icon();
    }
    println!("cargo:rerun-if-env-changed=BIFROST_TEXT_WINDOWS_WEB");
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("assets.rs");
    let Some(folder) = env::var_os("BIFROST_TEXT_WINDOWS_WEB") else {
        assert!(
            env::var("CARGO_CFG_TARGET_OS").unwrap() != "windows",
            "Stage Web assets first (see Desktop/Windows/README.md)"
        );
        fs::write(out, "None").unwrap();
        return;
    };
    let root = PathBuf::from(folder)
        .canonicalize()
        .expect("missing staged Web directory");
    println!("cargo:rerun-if-changed={}", root.display());
    let mut inputs = vec!["index.html".to_owned()];
    for dir in [
        "assets",
        "bridge",
        "bridge/Adapter",
        "bridge/Domain",
        "bridge/Session",
    ] {
        let parent = root.join(dir);
        if !parent.exists() {
            continue;
        }
        assert!(parent.is_dir() && !parent.is_symlink());
        for item in fs::read_dir(parent).unwrap() {
            let item = item.unwrap();
            if !item.file_type().unwrap().is_file() {
                continue;
            }
            let name = item.file_name().into_string().unwrap();
            let Some((stem, ext)) = name.rsplit_once('.') else {
                continue;
            };
            let asset = dir == "assets";
            let valid = !stem.is_empty()
                && stem.bytes().all(|b| {
                    b.is_ascii_alphanumeric() || b == b'-' || (asset && b"._".contains(&b))
                });
            if valid
                && (if asset {
                    matches!(ext, "js" | "css" | "woff" | "woff2" | "ttf")
                } else {
                    ext == "mjs"
                })
            {
                inputs.push(format!("{dir}/{name}"));
            }
        }
    }
    inputs.sort();
    for required in [
        "bridge/startup.mjs",
        "bridge/Adapter/TauriPreview.mjs",
        "bridge/Adapter/HostEvents.mjs",
    ] {
        assert!(
            inputs.iter().any(|s| s == required),
            "missing staged {required}"
        );
    }
    let mut code = String::from("match path {\n");
    for name in inputs {
        let file = root.join(&name);
        assert!(!file.is_symlink() && file.canonicalize().unwrap().starts_with(&root));
        let mime = match name.rsplit_once('.').unwrap().1 {
            "html" => "text/html; charset=utf-8",
            "mjs" | "js" => "text/javascript; charset=utf-8",
            "css" => "text/css; charset=utf-8",
            "woff2" => "font/woff2",
            "woff" => "font/woff",
            "ttf" => "font/ttf",
            _ => unreachable!(),
        };
        code.push_str(&format!(
            "\"/{name}\" => Some(({mime:?}, include_bytes!({file:?}).as_slice())),\n"
        ));
    }
    code.push_str("_ => None,\n}");
    fs::write(out, code).unwrap();
}

#[cfg(windows)]
fn app_icon() {
    use std::process::Command;
    const ICON: &str = "../Branding/Bdoc.ico";
    println!("cargo:rerun-if-changed={ICON}");
    let out = PathBuf::from(env::var_os("OUT_DIR").expect("Cargo output directory"));
    fs::copy(ICON, out.join("Bdoc.ico")).expect("stage Bdoc application icon");
    fs::write(out.join("Bdoc.rc"), "1 ICON \"Bdoc.ico\"\r\n").expect("write Windows icon resource");
    // Native CI uses the installed Windows SDK. If its tools are not on
    // PATH, discover the newest SDK that has an x64 resource compiler.
    let mut compilers = vec![PathBuf::from("rc.exe")];
    if let Some(kits) = env::var_os("ProgramFiles(x86)") {
        let bin = PathBuf::from(kits).join("Windows Kits/10/bin");
        let mut installed = fs::read_dir(bin)
            .into_iter()
            .flatten()
            .filter_map(Result::ok)
            .map(|entry| entry.path().join("x64/rc.exe"))
            .filter(|file| file.is_file())
            .collect::<Vec<_>>();
        installed.sort_unstable_by(|a, b| b.cmp(a));
        compilers.extend(installed);
    }
    let compiler = compilers.into_iter().find_map(|path| {
        match Command::new(&path)
            .args(["/fo", "Bdoc.res", "Bdoc.rc"])
            .current_dir(&out)
            .status()
        {
            Ok(status) => {
                assert!(status.success(), "Windows SDK failed to compile Bdoc icon");
                Some(path)
            }
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => None,
            Err(error) => panic!("Could not start Windows SDK resource compiler: {error}"),
        }
    });
    assert!(
        compiler.is_some(),
        "A Windows SDK with rc.exe is required for Bdoc"
    );
    println!(
        "cargo:rustc-link-arg-bin=bifrost-text={}",
        out.join("Bdoc.res").display()
    );
}
