import { createHostEvents } from "./HostEvents.mjs";

// This adapter only translates frontend requests. Documents and state live in native Rust.
export function createBridge() {
  const native = window.webkit.messageHandlers.inkoraCore;
  const events = createHostEvents();
  Object.defineProperty(window, '__inkoraNativeMenu', {value: events.command});
  return Object.freeze({
    metadata: Object.freeze({ currentWindow: { label: 'main' }, currentWebview: { label: 'main' } }),
    transformCallback: events.register,
    async invoke(command, payload = {}) {
      if (command === 'plugin:event|listen') return events.listen(payload);
      if (command === 'plugin:event|unlisten') return events.unlisten(payload);
      if (command !== 'ipc' || !Array.isArray(payload.args) || typeof payload.channel !== 'string') {
        throw new Error('预览不提供该原生 API');
      }
      const raw = await native.postMessage(JSON.stringify({ channel: payload.channel, args: payload.args }));
      const response = JSON.parse(raw);
      if (!response.ok) throw new Error(response.error || '内核处理失败');
      return response.value;
    }
  });
}
