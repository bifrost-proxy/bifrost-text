use crate::{
    host::HostEvent,
    menu::{self, Action, Item},
};
use serde_json::Value;
use std::{cell::RefCell, rc::Rc};
use tao::{event_loop::EventLoopProxy, platform::windows::WindowExtWindows, window::Window};
use windows::{
    Win32::{
        Foundation::{HWND, LPARAM, LRESULT, WPARAM},
        UI::{
            Shell::{DefSubclassProc, RemoveWindowSubclass, SetWindowSubclass},
            WindowsAndMessaging::{
                AppendMenuW, CheckMenuItem, CreateMenu, CreatePopupMenu, DestroyMenu, DrawMenuBar,
                GetMenu, GetMenuState, HMENU, MF_BYCOMMAND, MF_CHECKED, MF_DISABLED, MF_GRAYED,
                MF_POPUP, MF_SEPARATOR, MF_STRING, MF_UNCHECKED, SendMessageW, SetMenu, WM_COMMAND,
                WM_NCDESTROY,
            },
        },
    },
    core::{Error, PCWSTR, Result},
};

const FIRST: usize = 0x4000;
type Actions = Rc<RefCell<Vec<Action>>>;
struct Hook {
    proxy: EventLoopProxy<HostEvent>,
    actions: Actions,
}

// WM_COMMAND is delivered synchronously. Snapshot the action, not the numeric
// ID: a pending catalog change may reuse that ID before Tao drains its queue.
unsafe extern "system" fn events(
    hwnd: HWND,
    msg: u32,
    wp: WPARAM,
    lp: LPARAM,
    id: usize,
    data: usize,
) -> LRESULT {
    unsafe {
        if msg == WM_NCDESTROY {
            let _ = RemoveWindowSubclass(hwnd, Some(events), id);
            // The UI thread owns exactly one Box from install until destruction.
            drop(Box::from_raw(data as *mut Hook));
        } else if msg == WM_COMMAND && lp.0 == 0 && (FIRST..=0xffff).contains(&wp.0) {
            let hook = &*(data as *const Hook);
            let selected = hook
                .actions
                .try_borrow()
                .ok()
                .and_then(|items| items.get(wp.0 - FIRST).cloned());
            if let Some(action) = selected {
                let proxy = hook.proxy.clone();
                let _ = proxy.send_event(HostEvent::Menu(action));
                return LRESULT(0);
            }
        }
        DefSubclassProc(hwnd, msg, wp, lp)
    }
}

// An unattached popup must be destroyed on every failure path. Once
// appended, its parent owns it; SetMenu transfers the bar to the window.
struct Owned(HMENU);
impl Drop for Owned {
    fn drop(&mut self) {
        unsafe {
            let _ = DestroyMenu(self.0);
        }
    }
}
fn fill(parent: HMENU, items: &[Item], actions: &mut Vec<Action>, state: &Value) -> Result<()> {
    for item in items {
        let (label, flags, id, submenu) = match item {
            Item::Separator => ("", MF_SEPARATOR, 0, None),
            Item::Sub(label, children) => {
                let child = Owned(unsafe { CreatePopupMenu()? });
                fill(child.0, children, actions, state)?;
                (label.as_str(), MF_POPUP, child.0.0 as usize, Some(child))
            }
            Item::Leaf(label, Some(action)) => {
                let id = FIRST + actions.len();
                actions.push(action.clone());
                let check = if action.checked(state) {
                    MF_CHECKED
                } else {
                    MF_UNCHECKED
                };
                (label.as_str(), MF_STRING | check, id, None)
            }
            Item::Leaf(label, None) => (label.as_str(), MF_STRING | MF_GRAYED, 0, None),
        };
        let wide = label.encode_utf16().chain([0]).collect::<Vec<_>>();
        unsafe { AppendMenuW(parent, flags, id, PCWSTR(wide.as_ptr()))? }
        if let Some(child) = submenu {
            std::mem::forget(child)
        }
    }
    Ok(())
}

pub struct NativeMenu {
    hwnd: HWND,
    catalog: Value,
    custom: Vec<Value>,
    state: Value,
    actions: Actions,
    recent: Vec<String>,
    save_recent: bool,
}
impl NativeMenu {
    pub fn install(window: &Window, proxy: EventLoopProxy<HostEvent>) -> Result<Self> {
        let hwnd = HWND(window.hwnd() as _);
        let actions = Actions::default();
        let hook = Box::into_raw(Box::new(Hook {
            proxy,
            actions: actions.clone(),
        }));
        unsafe {
            if !SetWindowSubclass(hwnd, Some(events), 2, hook as usize).as_bool() {
                drop(Box::from_raw(hook));
                return Err(Error::from_thread());
            }
        }
        Ok(Self {
            hwnd,
            catalog: Value::Null,
            custom: vec![],
            state: Value::Null,
            actions,
            recent: vec![],
            save_recent: false,
        })
    }
    pub fn ready(&self) -> bool {
        !self.catalog.is_null()
    }
    pub fn catalog(&mut self, catalog: &Value) -> Result<()> {
        let items = menu::build(catalog, &self.custom, &self.recent)
            .ok_or_else(|| Error::from_hresult(windows::Win32::Foundation::E_INVALIDARG))?;
        let mut actions = vec![];
        unsafe {
            let bar = Owned(CreateMenu()?);
            fill(bar.0, &items, &mut actions, &self.state)?;
            let old = GetMenu(self.hwnd);
            SetMenu(self.hwnd, Some(bar.0))?;
            std::mem::forget(bar);
            self.actions.replace(actions);
            self.catalog = catalog.clone();
            if !old.is_invalid() {
                let _ = DestroyMenu(old);
            }
            DrawMenuBar(self.hwnd)
        }
    }
    fn refresh(&mut self) {
        if self.ready() && self.catalog(&self.catalog.clone()).is_err() {
            eprintln!("Cannot refresh menu");
        }
    }
    pub fn record(&mut self, path: &str, old: Option<&str>) {
        if !self.save_recent {
            return;
        }
        self.recent.retain(|x| x != path && Some(x.as_str()) != old);
        self.recent.insert(0, path.into());
        self.recent.truncate(24);
        self.refresh();
    }
    pub fn clear(&mut self) {
        self.recent.clear();
        self.refresh();
    }
    pub fn settings(&mut self, settings: &Value) {
        if let Some(save) = settings["general"]["saveRecent"].as_bool() {
            self.save_recent = save;
            if !save && !self.recent.is_empty() {
                self.clear()
            }
        }
    }
    pub fn themes(&mut self, values: &Value) {
        if let Some(rows) = values.as_array()
            && rows.len() <= 32
            && rows != &self.custom
        {
            self.custom = rows.clone();
            self.refresh();
        }
    }
    pub fn update(&mut self, state: &Value) -> Result<()> {
        unsafe {
            let bar = GetMenu(self.hwnd);
            for (index, action) in self.actions.borrow().iter().enumerate() {
                let flag = if action.checked(state) {
                    MF_CHECKED
                } else {
                    MF_UNCHECKED
                };
                CheckMenuItem(bar, (FIRST + index) as u32, (MF_BYCOMMAND | flag).0);
            }
            self.state = state.clone();
            if !bar.is_invalid() {
                DrawMenuBar(self.hwnd)?;
            }
        }
        Ok(())
    }

    // Diagnostic mode only: exercise the actual menu, subclass, and event
    // queue rather than directly invoking the JavaScript command callback.
    pub fn smoke(&self, id: &str) -> bool {
        let Some(index) = self
            .actions
            .borrow()
            .iter()
            .position(|action| matches!(action,Action::Editor(cmd,None) if cmd==id))
        else {
            return false;
        };
        let number = FIRST + index;
        unsafe {
            let state = GetMenuState(GetMenu(self.hwnd), number as u32, MF_BYCOMMAND);
            if state == u32::MAX || state & (MF_DISABLED | MF_GRAYED).0 != 0 {
                return false;
            }
            SendMessageW(self.hwnd, WM_COMMAND, Some(WPARAM(number)), None);
        }
        true
    }
}

#[cfg(test)]
#[test]
fn win32_popup_resolves_only_enabled_command_ids() {
    // Runs on Windows CI without creating a window or touching the clipboard.
    unsafe {
        let bar = Owned(CreateMenu().unwrap());
        let mut actions = vec![];
        let sidebar = Action::Editor("view.sidebar".into(), None);
        let items = vec![Item::Sub(
            "视图".into(),
            vec![
                Item::Leaf("侧边栏".into(), Some(sidebar.clone())),
                Item::Separator,
                Item::Leaf("不支持".into(), None),
            ],
        )];
        fill(
            bar.0,
            &items,
            &mut actions,
            &serde_json::json!({"checks":{"view.sidebar":true}}),
        )
        .unwrap();
        assert_eq!(actions, [sidebar]);
        let flags = GetMenuState(bar.0, FIRST as u32, MF_BYCOMMAND);
        assert_ne!(flags, u32::MAX);
        assert_ne!(flags & MF_CHECKED.0, 0);
        assert_eq!(flags & (MF_DISABLED | MF_GRAYED).0, 0);
        assert_eq!(
            GetMenuState(bar.0, FIRST as u32 + 1, MF_BYCOMMAND),
            u32::MAX
        );
        assert_ne!(
            CheckMenuItem(bar.0, FIRST as u32, (MF_BYCOMMAND | MF_UNCHECKED).0),
            u32::MAX
        );
        assert_eq!(
            GetMenuState(bar.0, FIRST as u32, MF_BYCOMMAND) & MF_CHECKED.0,
            0
        );
    }
}
