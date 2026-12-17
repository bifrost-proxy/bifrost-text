use crate::platform_file::{is_regular, open_regular, private_dir, private_options};
use serde::{Serialize, de::DeserializeOwned};
use std::{
    fs::{self, File, OpenOptions},
    io::{Read, Write},
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

pub const MAX_SNAPSHOT: u64 = 32 * 1024 * 1024;
const STATE_FILE: &str = "workspace-v1.json";

pub struct Storage {
    root: PathBuf,
    // The OS releases the lock on crash and exit.
    _lock: File,
}

impl Storage {
    pub fn open(root: &Path) -> Result<Self, &'static str> {
        private_dir(root).map_err(|_| "无法创建隔离工作区")?;
        let root = root.canonicalize().map_err(|_| "隔离工作区无效")?;
        let lock_path = root.join(".workspace.lock");
        if fs::symlink_metadata(&lock_path).is_ok_and(|m| !is_regular(&m)) {
            return Err("工作区锁不是常规文件");
        }
        let lock = open_regular(
            private_options(
                OpenOptions::new()
                    .read(true)
                    .write(true)
                    .create(true)
                    .truncate(false),
            ),
            &lock_path,
        )
        .map_err(|_| "无法创建工作区锁")?;
        lock.try_lock().map_err(|_| "工作区正在被另一实例使用")?;
        Ok(Self { root, _lock: lock })
    }

    pub(crate) fn root(&self) -> &Path {
        &self.root
    }

    pub fn read<T: DeserializeOwned>(&self) -> Result<Option<T>, &'static str> {
        let path = self.root.join(STATE_FILE);
        let metadata = match fs::symlink_metadata(&path) {
            Ok(value) => value,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            Err(_) => return Err("无法检查工作区存档"),
        };
        if !is_regular(&metadata) || metadata.len() > MAX_SNAPSHOT {
            return Err("工作区存档无效或超限");
        }
        let mut f = open_regular(OpenOptions::new().read(true), &path)
            .map_err(|_| "无法读取工作区存档")?
            .take(MAX_SNAPSHOT + 1);
        let mut raw = Vec::new();
        f.read_to_end(&mut raw).map_err(|_| "无法读完工作区存档")?;
        if raw.len() as u64 > MAX_SNAPSHOT {
            return Err("工作区存档超限");
        }
        serde_json::from_slice(&raw)
            .map(Some)
            .map_err(|_| "工作区存档损坏；原件已保留")
    }

    pub fn write<T: Serialize>(&self, snapshot: &T) -> Result<(), &'static str> {
        let bytes = serde_json::to_vec(snapshot).map_err(|_| "工作区无法序列化")?;
        if bytes.len() as u64 > MAX_SNAPSHOT {
            return Err("工作区容量已达上限");
        }
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|_| "系统时间无效")?
            .as_nanos();
        let temporary = self
            .root
            .join(format!(".pending-{}-{stamp}", std::process::id()));
        let outcome = (|| {
            let mut f = private_options(OpenOptions::new().create_new(true).write(true))
                .open(&temporary)
                .map_err(|_| "无法创建临时存档")?;
            f.write_all(&bytes)
                .and_then(|_| f.sync_all())
                .map_err(|_| "存档写入失败")?;
            drop(f);
            fs::rename(&temporary, self.root.join(STATE_FILE)).map_err(|_| "存档替换失败")?;
            Ok(())
        })();
        if outcome.is_err() {
            let _ = fs::remove_file(&temporary);
        }
        outcome
    }
}
