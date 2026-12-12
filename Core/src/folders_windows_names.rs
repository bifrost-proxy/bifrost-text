// Also refuse alternate streams, DOS aliases, invisible entries and any
// components that Win32 might normalize into a different name.
pub(super) fn valid_component(name: &str) -> bool {
    if name.is_empty()
        || name.starts_with('.')
        || name.ends_with([' ', '.'])
        || name.encode_utf16().count() > 255
        || name
            .chars()
            .any(|c| c.is_control() || r#"\/:<>|?*""#.contains(c))
    {
        return false;
    }
    let stem = name
        .split('.')
        .next()
        .unwrap_or_default()
        .trim_end_matches(' ')
        .to_ascii_uppercase();
    !matches!(
        stem.as_str(),
        "CON" | "PRN" | "AUX" | "NUL" | "CONIN$" | "CONOUT$"
    ) && !["COM", "LPT"].iter().any(|p| {
        stem.strip_prefix(p).is_some_and(|d| {
            matches!(
                d,
                "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "¹" | "²" | "³"
            )
        })
    })
}

#[cfg(test)]
mod tests {
    use super::valid_component;
    #[test]
    fn accepts_ordinary_windows_names_without_path_syntax() {
        for allowed in ["notes.md", "笔记 归档", "重名.md", "AUXILIARY", "© 2026.md"] {
            assert!(valid_component(allowed), "{allowed}");
        }
        for rejected in [
            "",
            ".",
            "..",
            ".hidden.md",
            "name.",
            "name ",
            "a/b",
            "a\\b",
            "C:folder",
            "note.md:stream",
            "NUL.md",
            "cOm².md",
            "PRN .md",
            "line\nbreak.md",
        ] {
            assert!(!valid_component(rejected), "{rejected}");
        }
        assert!(!valid_component(&"中".repeat(256)));
    }
}
