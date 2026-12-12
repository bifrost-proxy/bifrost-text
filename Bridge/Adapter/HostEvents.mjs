// Only native menu events used by this app are translated here.
const commands = new Set(['file.open','file.openFolder','file.save','file.saveAs','edit.findInFolder']);
export function createHostEvents() {
  let next = 1;
  const callbacks = new Map();
  const listeners = new Map();
  return {
    register(callback, once = false) {
      const id=next++;
      if (typeof callback === 'function') callbacks.set(id,{callback,once});
      return id;
    },
    listen(payload) {
      if (payload?.event !== 'inkora' || !callbacks.has(payload.handler)) return 0;
      listeners.set(payload.handler,payload.event);
      return payload.handler;
    },
    unlisten(payload) { listeners.delete(payload?.eventId); callbacks.delete(payload?.eventId); return null; },
    command(command) {
      if (!commands.has(command)) return false;
      for (const id of listeners.keys()) {
        const handle=callbacks.get(id);
        if (!handle) continue;
        if (handle.once) { listeners.delete(id); callbacks.delete(id); }
        handle.callback({id,event:'inkora',payload:{channel:'command',args:[command]}});
      }
      return true;
    },
  };
}
