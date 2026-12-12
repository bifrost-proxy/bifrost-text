// Wry injects its IPC endpoint before this script. Expose the narrow promise
// transport expected by the shared adapter, never a general native host object.
(() => {
  'use strict';
  if (window !== window.top || location.href !== 'http://bifrost.localhost/index.html') return;
  const pending = new Map();
  const encoder = new TextEncoder();
  const maxBytes = 8 * 1024 * 1024;
  let sequence = 0;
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
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('Native request timed out'));
      }, 30000);
      pending.set(id, { resolve, timer });
      try {
        window.ipc.postMessage(body);
      } catch (error) {
        pending.delete(id);
        clearTimeout(timer);
        reject(error);
      }
    });
  };
  const reply = (id, raw) => {
    const request = pending.get(id);
    if (!request || typeof raw !== 'string') return;
    clearTimeout(request.timer);
    pending.delete(id);
    request.resolve(raw);
  };
  const messageHandlers = Object.freeze({ inkoraCore: Object.freeze({ postMessage }) });
  Object.defineProperties(window, {
    webkit: { value: Object.freeze({ messageHandlers }) },
    __bifrostReply: { value: reply },
  });
})();
