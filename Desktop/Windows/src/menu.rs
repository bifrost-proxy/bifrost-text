// No renderer string is ever interpreted as a Win32 command ID, shell
// operation, path, or script. Only known editor actions can leave this model.
use serde_json::Value;
use std::collections::{HashMap, HashSet};

#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Action {
    Editor(String, Option<String>),
    Edit(&'static str),
    Minimize,
    Zoom,
    Front,
    Recent(String),
}

impl Action {
    pub fn checked(&self, state: &Value) -> bool {
        match self {
            Self::Editor(id, Some(arg)) => {
                let key = if id == "theme.set" {
                    "theme"
                } else {
                    "codeTheme"
                };
                state[key].as_str() == Some(arg)
            }
            Self::Editor(id, None) => state["checks"][id] == true,
            _ => false,
        }
    }

    pub fn script(&self) -> Option<String> {
        let js = match self {
            Self::Editor(id, arg) => format!(
                "window.__inkoraNativeMenu?.({},{})",
                serde_json::to_string(id).ok()?,
                serde_json::to_string(arg).ok()?
            ),
            Self::Edit(operation) => format!("document.execCommand('{}')", operation),
            Self::Recent(path) => format!(
                "window.__inkoraNativeEvent?.('app:open-paths',{})",
                serde_json::json!({"files":[path]})
            ),
            _ => return None,
        };
        Some(
            format!(
                "if(window===window.top && location.href==='{}'){{{js}}}",
                crate::bridge::ENTRY
            )
            .replace('\u{2028}', "\\u2028")
            .replace('\u{2029}', "\\u2029"),
        )
    }
}

#[derive(Debug)]
pub enum Item {
    Separator,
    Sub(String, Vec<Item>),
    Leaf(String, Option<Action>),
}

// Match the reviewed desktop capabilities. Unknown commands, even from a
// valid catalog, are deliberately disabled rather than forwarded as IPC.
fn editor(id: &str) -> Option<Action> {
    const COMMANDS: &str = "
        app.preferences help.about help.shortcuts help.quickStart help.markdownRef
        file.new file.newFromTemplate file.open file.openFolder file.quickOpen file.reopenClosed
        file.clearRecent file.save file.saveAs file.saveAll file.properties file.history file.closeTab
        file.rename file.import file.print export.pdf export.html export.htmlPlain export.slides export.text export.again
        edit.undo edit.redo edit.selectWord edit.selectLine edit.selectScope edit.selectBlock
        edit.addCaretAbove edit.addCaretBelow edit.deleteWord edit.deleteLine edit.deleteScope edit.deleteBlock
        edit.moveUp edit.moveDown edit.jumpTop edit.jumpSelection edit.jumpBottom edit.find edit.findNext
        edit.findPrev edit.replace edit.findInFolder edit.lineEnding.lf edit.lineEnding.crlf edit.pangu edit.spellcheck
        view.sidebar view.outline view.fileTree view.commandPalette view.source view.split view.focus view.typewriter
        view.readonly view.zen view.foldCode view.unfoldCode view.mindmap view.presentation view.wordCount
        view.toolbar view.statusBar view.outlineRail view.verticalTabs view.headingNumbering view.fullscreen
        theme.openFolder view.alwaysOnTop view.actualSize view.zoomIn view.zoomOut view.nextTab view.prevTab
        para.h1 para.h2 para.h3 para.h4 para.h5 para.h6 para.p para.headingUp para.headingDown para.table
        para.codeBlock para.mathBlock para.quote para.alert.note para.alert.tip para.alert.important
        para.alert.warning para.alert.caution para.ol para.ul para.task para.taskToggle para.indent
        para.outdent para.insertBefore para.insertAfter para.footnote para.hr para.toc para.yaml para.htmlBlock para.diagram
        table.addRowAbove table.addRowBelow table.addColLeft table.addColRight table.moveRowUp table.moveRowDown
        table.moveColLeft table.moveColRight table.deleteRow table.deleteCol table.alignLeft table.alignCenter
        table.alignRight table.transpose table.delete fmt.bold fmt.italic fmt.underline fmt.code fmt.strike
        fmt.highlight fmt.inlineMath fmt.sub fmt.sup fmt.comment fmt.link fmt.image fmt.clear";
    COMMANDS
        .split_ascii_whitespace()
        .any(|s| s == id)
        .then(|| Action::Editor(id.into(), None))
}

fn safe_text(s: &str) -> Option<String> {
    (!s.trim().is_empty() && s.len() <= 1024 && !s.chars().any(char::is_control))
        .then(|| s.replace('&', "&&").replace("Inkora", "Bdoc"))
}

struct Catalog<'a> {
    menu: &'a Value,
    commands: HashMap<&'a str, &'a Value>,
    custom: &'a [Value],
    recent: &'a [String],
    remaining: usize,
}

impl Catalog<'_> {
    fn tr(&self, label: &str) -> Option<String> {
        safe_text(self.menu["zh"][label].as_str().unwrap_or(label))
    }
    fn leaf(&self, id: &str) -> Option<Item> {
        let cmd = self.commands.get(id)?;
        let mut label = self.tr(cmd["label"].as_str()?)?;
        if let Some(key) = cmd["key"].as_str().filter(|s| !s.is_empty()) {
            label.push('\t');
            label.push_str(&safe_text(key)?.replace("CmdOrCtrl", "Ctrl"));
        }
        Some(Item::Leaf(label, editor(id)))
    }
    fn items(&mut self, nodes: &[Value], depth: u8) -> Option<Vec<Item>> {
        if depth > 6 || nodes.len() > 150 {
            return None;
        }
        self.remaining = self.remaining.checked_sub(nodes.len())?;
        let mut out = vec![];
        for node in nodes {
            if let Some(id) = node.as_str() {
                out.push(if id == "-" {
                    Item::Separator
                } else {
                    self.leaf(id)?
                });
            } else if let Some(children) = node["items"].as_array() {
                let label = self.tr(node["label"].as_str()?)?;
                let items = match node["dynamic"].as_str() {
                    None => self.items(children, depth + 1)?,
                    Some(key @ ("themes" | "codeThemes")) => {
                        let themes = self.menu[key].as_array()?;
                        let (cmd, local) = if key == "themes" {
                            ("theme.set", self.custom)
                        } else {
                            ("codeTheme.set", &[][..])
                        };
                        if themes.len() > 80 || local.len() > 32 {
                            return None;
                        }
                        self.remaining = self.remaining.checked_sub(themes.len() + local.len())?;
                        let mut ids = HashSet::new();
                        let mut items = vec![];
                        for (n, theme) in themes.iter().chain(local).enumerate() {
                            let id = theme["id"].as_str()?;
                            if id.len() > 60
                                || (!id
                                    .bytes()
                                    .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-')))
                                || (key == "themes" && id.is_empty())
                                || !ids.insert(id)
                            {
                                return None;
                            }
                            if n >= themes.len()
                                && !id.strip_prefix("custom-").is_some_and(|x| {
                                    x.len() == 16
                                        && x.bytes().all(|c| {
                                            c.is_ascii_hexdigit() && !c.is_ascii_uppercase()
                                        })
                                })
                            {
                                return None;
                            }
                            let name = theme["zh"]
                                .as_str()
                                .filter(|s| !s.is_empty())
                                .or_else(|| theme["name"].as_str())?;
                            items.push(Item::Leaf(
                                safe_text(name)?,
                                Some(Action::Editor(cmd.into(), Some(id.into()))),
                            ));
                        }
                        items
                    }
                    Some("recent") => {
                        self.remaining = self.remaining.checked_sub(self.recent.len() + 2)?;
                        if self.recent.is_empty() {
                            vec![Item::Leaf(self.tr("No Recent Files")?, None)]
                        } else {
                            let mut entries = vec![];
                            for id in self.recent {
                                let label = id.trim_start_matches(r"\\?\");
                                entries.push(Item::Leaf(
                                    safe_text(label).unwrap_or_else(|| "文档".into()),
                                    Some(Action::Recent(id.clone())),
                                ));
                            }
                            entries.push(Item::Separator);
                            entries.push(self.leaf("file.clearRecent")?);
                            entries
                        }
                    }
                    _ => return None,
                };
                out.push(Item::Sub(label, items));
            } else {
                let (label, action) = match node["role"].as_str()? {
                    "cut" => ("Cut", Action::Edit("cut")),
                    "copy" => ("Copy", Action::Edit("copy")),
                    "paste" => ("Paste", Action::Edit("paste")),
                    "selectAll" => ("Select All", Action::Edit("selectAll")),
                    "minimize" => ("Minimize", Action::Minimize),
                    "zoom" => ("Zoom", Action::Zoom),
                    "front" => ("Bring All to Front", Action::Front),
                    _ => return None,
                };
                out.push(Item::Leaf(self.tr(label)?, Some(action)));
            }
        }
        Some(out)
    }
}

pub fn build(menu: &Value, custom: &[Value], recent: &[String]) -> Option<Vec<Item>> {
    let commands = menu["commands"].as_array()?;
    let template = menu["template"].as_array()?;
    if commands.len() > 500
        || template.is_empty()
        || template.len() > 16
        || recent.len() > 24
        || menu.to_string().len() > 300_000
    {
        return None;
    }
    let mut catalog = Catalog {
        menu,
        commands: HashMap::new(),
        custom,
        recent,
        remaining: 1024,
    };
    for cmd in commands {
        let id = cmd["id"].as_str()?;
        if id.len() >= 96
            || !id.split(':').next()?.contains('.')
            || !id
                .bytes()
                .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-' | b'.' | b':'))
            || catalog.commands.insert(id, cmd).is_some()
        {
            return None;
        }
    }
    let app = ["help.about", "app.preferences", "app.checkUpdates"]
        .into_iter()
        .filter_map(|id| catalog.leaf(id))
        .collect::<Vec<_>>();
    let mut bar = catalog.items(template, 0)?;
    if !bar.iter().all(|t| matches!(t, Item::Sub(_, _))) {
        return None;
    }
    if !app.is_empty() {
        bar.insert(0, Item::Sub("Bdoc".into(), app));
    }
    Some(bar)
}
