// Wry injects its IPC endpoint before this script. Expose the narrow promise
// transport expected by the shared adapter, never a general native host object.
(() => {
  'use strict';
  if (window !== window.top || location.href !== 'http://bifrost.localhost/index.html') return;
  const pending = new Map();
  const encoder = new TextEncoder();
  const maxBytes = 8 * 1024 * 1024;
  const interactive = new Set(['dialog:save', 'dialog:openFiles', 'dialog:openFolder', 'dialog:message']);
  let sequence = 0;
  let activeDialog = null;
  const modal = raw => {
    if (!/"channel"\s*:\s*"dialog:/.test(raw)) return false;
    try { return interactive.has(JSON.parse(raw)?.channel); }
    catch { return false; }
  };
  const take = id => {
    const request = pending.get(id);
    if (!request) return null;
    if (request.timer !== null) clearTimeout(request.timer);
    if (activeDialog === id) activeDialog = null;
    pending.delete(id);
    return request;
  };
  const postMessage = raw => {
    if (typeof raw !== 'string' || pending.size >= 64 || raw.length > maxBytes) {
      return Promise.reject(new Error('Invalid or busy native transport'));
    }
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const body = JSON.stringify({ id, raw });
      if (encoder.encode(body).length > maxBytes) {
        reject(new Error('Native request exceeds the wire limit'));
        return;
      }
      const dialog = modal(raw);
      if (dialog && activeDialog !== null) {
        reject(new Error('A native dialog is already open'));
        return;
      }
      // The OS modal may wait arbitrarily long for the user. Allow just one
      // such promise and release it on native reply, failed send, or unload.
      if (dialog) activeDialog = id;
      const timer = dialog ? null : setTimeout(() => {
        take(id)?.reject(new Error('Native request timed out'));
      }, 30000);
      pending.set(id, { resolve, reject, timer });
      try {
        window.ipc.postMessage(body);
      } catch (error) {
        take(id)?.reject(error);
      }
    });
  };
  const reply = (id, raw) => {
    if (typeof raw === 'string') take(id)?.resolve(raw);
  };
  window.addEventListener('pagehide', () => {
    for (const id of pending.keys()) take(id)?.reject(new Error('Native transport closed'));
  });
  const messageHandlers = Object.freeze({ inkoraCore: Object.freeze({ postMessage }) });
  Object.defineProperties(window, {
    webkit: { value: Object.freeze({ messageHandlers }) },
    __bifrostReply: { value: reply },
  });
})();
