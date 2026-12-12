use crate::dispatch::Core;
use serde_json::{Value, json};
use std::ffi::{CString, c_char, c_void};
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::{ptr, slice};

// The Swift main-thread adapter owns this opaque pointer and frees it once.
// Only this file uses unsafe Rust. Length is checked before reading the borrowed buffer.
const MAX_MESSAGE_BYTES: usize = 8 * 1024 * 1024;

unsafe fn parse(data: *const u8, len: usize) -> Result<Value, &'static str> {
    if data.is_null() || len == 0 || len > MAX_MESSAGE_BYTES {
        return Err("消息长度无效");
    }
    // SAFETY: the caller provides a valid buffer of len bytes for the duration of the call.
    serde_json::from_slice(unsafe { slice::from_raw_parts(data, len) })
        .map_err(|_| "消息不是有效 JSON")
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn inkora_core_new(data: *const u8, len: usize) -> *mut c_void {
    catch_unwind(|| {
        let fixture = unsafe { parse(data, len) }.ok()?;
        let core = Core::new(fixture).ok()?;
        Some(Box::into_raw(Box::new(core)).cast())
    })
    .ok()
    .flatten()
    .unwrap_or(ptr::null_mut())
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn inkora_core_call(
    core: *mut c_void,
    data: *const u8,
    len: usize,
) -> *mut c_char {
    let result = catch_unwind(AssertUnwindSafe(|| {
        if core.is_null() {
            return Err("内核已关闭");
        }
        let request = unsafe { parse(data, len) }?;
        // SAFETY: the caller serializes all calls and cannot use a freed handle.
        unsafe { &mut *core.cast::<Core>() }.call(&request)
    }))
    .unwrap_or(Err("内核处理失败"));
    let response = match result {
        Ok(value) => json!({"ok":true,"value":value}),
        Err(error) => json!({"ok":false,"error":error}),
    };
    CString::new(response.to_string()).map_or(ptr::null_mut(), CString::into_raw)
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn inkora_core_free(core: *mut c_void) {
    if !core.is_null() {
        drop(unsafe { Box::from_raw(core.cast::<Core>()) });
    }
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn inkora_response_free(response: *mut c_char) {
    if !response.is_null() {
        drop(unsafe { CString::from_raw(response) });
    }
}

/// Grants one pathname selected by the native picker; this symbol is not routed from Web IPC.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn inkora_core_grant(
    core: *mut c_void,
    bytes: *const u8,
    len: usize,
    write: u8,
    create: u8,
) -> *mut c_char {
    let result = catch_unwind(AssertUnwindSafe(|| {
        if core.is_null() || bytes.is_null() || len == 0 || len > 16 * 1024 {
            return Err("文件授权格式无效");
        }
        // SAFETY: NativeBridge owns the live handle and the borrowed bytes for this call on the UI thread.
        let path = std::str::from_utf8(unsafe { slice::from_raw_parts(bytes, len) })
            .map_err(|_| "不支持该路径编码")?;
        unsafe { &mut *core.cast::<Core>() }.grant_local_file(
            std::path::Path::new(path),
            write != 0,
            create != 0,
        )
    }))
    .unwrap_or(Err("文件授权失败"));
    let response = match result {
        Ok(path) => json!({"ok":true,"value":path}),
        Err(error) => json!({"ok":false,"error":error}),
    };
    CString::new(response.to_string()).map_or(ptr::null_mut(), CString::into_raw)
}

/// Folder grants are sent by native picker or the headless synthetic fixture only.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn inkora_core_grant_folder(
    core: *mut c_void,
    bytes: *const u8,
    len: usize,
) -> *mut c_char {
    let result = catch_unwind(AssertUnwindSafe(|| {
        if core.is_null() || bytes.is_null() || len == 0 || len > 16 * 1024 {
            return Err("目录授权格式无效");
        }
        // SAFETY: NativeBridge owns the live handle and the borrowed buffer on the UI thread.
        let path = std::str::from_utf8(unsafe { slice::from_raw_parts(bytes, len) })
            .map_err(|_| "不支持该目录编码")?;
        unsafe { &mut *core.cast::<Core>() }.grant_folder(std::path::Path::new(path))
    }))
    .unwrap_or(Err("目录授权失败"));
    let response = match result {
        Ok(path) => json!({"ok":true,"value":path}),
        Err(error) => json!({"ok":false,"error":error}),
    };
    CString::new(response.to_string()).map_or(ptr::null_mut(), CString::into_raw)
}
