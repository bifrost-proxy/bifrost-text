import { createHostEvents } from "./HostEvents.mjs";

// This adapter only translates frontend requests. Documents and state live in native Rust.
export function createBridge() {
  const native = window.webkit.messageHandlers.inkoraCore;
  const events = createHostEvents();
  Object.defineProperty(window, '__inkoraNativeMenu', {value: events.command});

  // The transport listener attaches at module load, before the pinned
  // renderer's Open Documents consumer finishes restoring its session.
  let rendererBridge;
  let openConsumers = 0;
  Object.defineProperty(window, 'inkoraBridge', {
    get: () => rendererBridge,
    set(bridge) {
      rendererBridge = bridge;
      if (typeof bridge?.on !== 'function') return;
      rendererBridge = {...bridge, on(channel, listener) {
        const remove = bridge.on(channel, listener);
        if (channel !== 'app:open-paths') return remove;
        if (++openConsumers === 1) {
          native.postMessage(JSON.stringify({channel: 'app:open-paths-ready', args: []})).catch(() => {});
        }
        let active = true;
        return () => {
          if (!active) return;
          active = false;
          --openConsumers;
          return remove();
        };
      }};
    },
  });
  Object.defineProperty(window, '__inkoraNativeEvent', {
    value: (channel, value) => (channel !== 'app:open-paths' || openConsumers > 0) &&
      events.event(channel, value),
  });
  return Object.freeze({
    metadata: Object.freeze({ currentWindow: { label: 'main' }, currentWebview: { label: 'main' } }),
    transformCallback: events.register,
    async invoke(command, payload = {}) {
      if (command === 'plugin:event|listen') return events.listen(payload);
      if (command === 'plugin:event|unlisten') return events.unlisten(payload);
      if (command !== 'ipc' || !Array.isArray(payload.args) || typeof payload.channel !== 'string') {
        throw new Error('预览不提供该原生 API');
      }
      if (payload.channel === 'menu:data') events.catalog(payload.args[0]);
      const raw = await native.postMessage(JSON.stringify({ channel: payload.channel, args: payload.args }));
      const response = JSON.parse(raw);
      if (!response.ok) throw new Error(response.error || '内核处理失败');
      if (payload.channel === 'themes:list') events.customThemes(response.value);
      return response.value;
    }
  });
}
