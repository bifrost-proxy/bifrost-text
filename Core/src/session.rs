use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

#[derive(Clone, Serialize, Deserialize)]
pub struct Session {
    settings: Value,
    state: Value,
}

impl Session {
    pub fn new(defaults: &Value) -> Result<Self, &'static str> {
        let settings = &defaults["settings"];
        let state = &defaults["appState"];
        if !state.is_object()
            || !settings.is_object()
            || ["general", "image", "appearance"]
                .iter()
                .any(|key| !settings[*key].is_object())
        {
            return Err("预览配置缺失");
        }
        let mut result = Self {
            settings: settings.clone(),
            state: state.clone(),
        };
        result.enforce_preview_policy();
        Ok(result)
    }

    pub fn settings(&self) -> Value {
        self.settings.clone()
    }
    pub fn state(&self) -> Value {
        self.state.clone()
    }

    pub fn enforce_preview_policy(&mut self) {
        self.settings["image"]["uploadCommand"] = json!("");
        if self.settings["image"]["insertAction"] == "upload" {
            self.settings["image"]["insertAction"] = json!("copyAssets");
        }
    }

    pub fn patch_settings(&mut self, patch: &Value) -> Value {
        patch_known(&mut self.settings, patch);
        self.enforce_preview_policy();
        self.settings()
    }

    pub fn patch_state(&mut self, patch: &Value) {
        patch_known(&mut self.state, patch);
    }
}

fn patch_known(base: &mut Value, patch: &Value) {
    match (base, patch) {
        (Value::Object(base), Value::Object(patch)) => {
            for (key, value) in base.iter_mut() {
                if let Some(next) = patch.get(key) {
                    patch_known(value, next);
                }
            }
        }
        (value @ Value::Array(_), next @ Value::Array(_))
        | (value @ Value::Bool(_), next @ Value::Bool(_))
        | (value @ Value::String(_), next @ Value::String(_))
        | (value @ Value::String(_), next @ Value::Null)
        | (value @ Value::Null, next @ Value::String(_))
        | (value @ Value::Number(_), next @ Value::Number(_)) => *value = next.clone(),
        _ => {}
    }
}
