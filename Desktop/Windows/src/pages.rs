// Offline pagination model shared by native printing and PDF export. No path
// from an HTML document or page configuration is ever forwarded to WebView2.
use super::{Exports, Format, INVALID, LIMIT, SCRIPT, html};
use serde::Deserialize;
use serde_json::Value;
use std::fmt::Write;

#[derive(Default, Deserialize)]
#[serde(default, rename_all = "camelCase")]
struct Options {
    page_size: Option<String>,
    landscape: bool,
    margin: Option<f64>,
    title: Option<String>,
    header: Option<String>,
    footer: Option<String>,
}

pub struct Page {
    pub width: f64,
    pub height: f64,
    pub margin: f64,
    pub landscape: bool,
    pub markup: String,
    pub token: Option<String>,
}

fn literal(css: &mut String, text: &str) {
    css.push('"');
    for ch in text.chars() {
        // Hex escapes cannot terminate CSS strings or HTML style elements.
        write!(css, "\\{:x} ", ch as u32).unwrap();
    }
    css.push('"');
}

fn content(pattern: &str, title: &str, today: &str) -> String {
    let mut css = String::new();
    let mut rest = pattern;
    while let Some((head, tail)) = rest.split_once("${") {
        literal(&mut css, head);
        if let Some(end) = tail.strip_prefix("pageNo}") {
            css.push_str(" counter(page) ");
            rest = end;
        } else if let Some(end) = tail.strip_prefix("totalPages}") {
            css.push_str(" counter(pages) ");
            rest = end;
        } else if let Some(end) = tail.strip_prefix("title}") {
            literal(&mut css, title);
            rest = end;
        } else if let Some(end) = tail.strip_prefix("today}") {
            literal(&mut css, today);
            rest = end;
        } else {
            literal(&mut css, "${");
            rest = tail;
        }
        css.push(' ');
    }
    literal(&mut css, rest);
    css
}

impl Exports {
    fn pdf_target(&mut self, token: &str) -> Result<(&mut super::Destination, bool), &'static str> {
        let pending = self.pending.as_ref().is_some_and(|d| d.token == token);
        let target = if pending {
            self.pending.as_mut()
        } else {
            self.last.as_mut()
        };
        let dest = target
            .filter(|d| d.kind == Format::Pdf && d.token == token)
            .ok_or(INVALID)?;
        Ok((dest, pending))
    }

    pub fn pages(
        &mut self,
        channel: &str,
        args: &[Value],
        today: &str,
    ) -> Result<Page, &'static str> {
        let (source, token, opt) = match (channel, args) {
            ("export:pdf", [source, Value::String(token), options]) => {
                self.pdf_target(token)?.0.verify()?;
                (
                    source,
                    Some(token.clone()),
                    Options::deserialize(options).map_err(|_| INVALID)?,
                )
            }
            ("export:print", [source]) => (source, None, Options::default()),
            _ => return Err(INVALID),
        };
        let source = source
            .as_str()
            .filter(|s| s.len() <= LIMIT && !SCRIPT.is_match(s))
            .ok_or(INVALID)?;
        let mut markup = html(source)?;
        let (width, height) = match opt.page_size.as_deref().unwrap_or("A4") {
            "A4" => (210., 297.),
            "A3" => (297., 420.),
            "A5" => (148., 210.),
            "Letter" => (215.9, 279.4),
            "Legal" => (215.9, 355.6),
            "Tabloid" => (279.4, 431.8),
            _ => return Err(INVALID),
        };
        let margin = opt.margin.unwrap_or(18.);
        if !(0.0..=50.).contains(&margin) {
            return Err(INVALID);
        }
        let header = opt.header.as_deref().unwrap_or("");
        let footer = opt.footer.as_deref().unwrap_or("");
        let title = opt.title.as_deref().unwrap_or("Bdoc");
        if header.chars().count() > 512
            || footer.chars().count() > 512
            || title.chars().count() > 255
        {
            return Err(INVALID);
        }
        if token.is_some() {
            let (w, h) = if opt.landscape {
                (height, width)
            } else {
                (width, height)
            };
            let edge = |s: &str| if s.is_empty() { margin } else { margin.max(9.) };
            let mut styles = format!(
                "<style>@page{{size:{w}mm {h}mm!important;margin:{}mm {margin}mm {}mm!important;",
                edge(header),
                edge(footer)
            );
            for (place, pattern) in [("top-left", header), ("bottom-left", footer)] {
                if !pattern.is_empty() {
                    write!(
                        styles,
                        "@{place}{{content:{};font:10pt sans-serif;color:black;}}",
                        content(pattern, title, today)
                    )
                    .unwrap();
                }
            }
            styles.push_str("}</style>");
            let end = markup.find("</head>").ok_or(INVALID)?;
            markup.insert_str(end, &styles);
        }
        if markup.len() > LIMIT {
            return Err(INVALID);
        }
        Ok(Page {
            width: width / 25.4,
            height: height / 25.4,
            margin: margin / 25.4,
            landscape: opt.landscape,
            markup,
            token,
        })
    }

    pub fn publish_pdf(&mut self, token: &str, bytes: &[u8]) -> Result<Value, &'static str> {
        if bytes.len() > LIMIT
            || !bytes.starts_with(b"%PDF-")
            || !bytes.trim_ascii_end().ends_with(b"%%EOF")
        {
            return Err(INVALID);
        }
        let (dest, pending) = self.pdf_target(token)?;
        dest.commit(bytes)?;
        if pending {
            self.last = self.pending.take();
        }
        Ok(Value::Null)
    }
}
