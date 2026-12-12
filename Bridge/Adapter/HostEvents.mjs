// The native host chooses eligible commands; the renderer advertises its catalog.
// This transport has no native privileges and never dispatches IPC channel names.
const bootstrap = ['file.open','file.openFolder','file.save','file.saveAs','edit.findInFolder','app.preferences','help.about'];
const allowedEvents = new Set(['window:fullscreen','app:request-close','app:open-paths']);
const isID = value => typeof value === 'string' && value.length < 96 && /^[A-Za-z][\w-]*(?:[.:][\w-]+)+$/.test(value);
export function createHostEvents() {
  let next = 1;
  let commands = new Set(bootstrap);
  let themes = new Set(), codeThemes = new Set(), custom = new Set();
  const callbacks = new Map(), listeners = new Map();
  const emit = (channel,args) => {
    if (!listeners.size) return false;
    for (const id of listeners.keys()) {
      const handle = callbacks.get(id);
      if (!handle) continue;
      if (handle.once) { listeners.delete(id); callbacks.delete(id); }
      handle.callback({id,event:'inkora',payload:{channel,args}});
    }
    return true;
  };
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
    catalog(menu) {
      const items = menu?.commands;
      if (!Array.isArray(items) || items.length > 500 || !items.every(item => isID(item?.id))) return;
      // IPC request names use colons (for example update:install). Catalog
      // command names have a dotted namespace; any colon follows that namespace.
      commands = new Set([...bootstrap, ...items.map(x=>x.id).filter(id=>id.split(':')[0].includes('.'))]);
      const ids = list => (Array.isArray(list)&&list.length<=100?list:[]).map(x=>x?.id).filter(x=>typeof x==='string' && /^[\w-]{0,60}$/.test(x));
      themes = new Set(ids(menu.themes));
      codeThemes = new Set(ids(menu.codeThemes));
    },
    customThemes(list) {
      custom = new Set((Array.isArray(list) ? list : []).slice(0,32).map(x=>x?.id).filter(x=>typeof x==='string' && /^custom-[a-f0-9]{16}$/.test(x)));
    },
    event(channel,arg) {
      if(!allowedEvents.has(channel))return false;
      if(channel==='app:open-paths') {
        if(!Array.isArray(arg?.files) || arg.files.length>24 || !arg.files.every(f=>typeof f==='string'&&f.length<=4096))return false;
        return emit(channel,[{files:arg.files,folder:null}]);
      }
      return emit(channel,channel==='window:fullscreen'?[arg===true]:[]);
    },
    command(command,arg) {
      if(command==='theme.set' || command==='codeTheme.set'){
        const palette=command==='theme.set'?themes:codeThemes;
        return (palette.has(arg) || command==='theme.set' && custom.has(arg)) && emit('command',[command,arg]);
      }
      if (!commands.has(command) || arg!==undefined&&arg!==null) return false;
      return emit('command',[command]);
    },
  };
}
