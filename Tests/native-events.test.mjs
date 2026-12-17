import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHostEvents} from '../Bridge/Adapter/HostEvents.mjs';
import {createBridge} from '../Bridge/Adapter/TauriPreview.mjs';
test('only built-in file menu commands dispatch to the recovered UI',()=>{
  const events=createHostEvents(), received=[];
  const id=events.register(x=>received.push(x.payload.args[0]));
  assert.equal(events.listen({event:'inkora',handler:id}),id);
  assert.equal(events.command('file.open'),true);
  assert.equal(events.command('file.save'),true);
  assert.equal(events.command('update:install'),false);
  assert.deepEqual(received,['file.open','file.save']);
  events.unlisten({eventId:id});
  events.command('file.saveAs');
  assert.equal(received.length,2);
});
test('catalog options dispatch safely and preserve the native event namespace',()=>{
  const events=createHostEvents(), payloads=[];
  events.listen({event:'inkora',handler:events.register(x=>payloads.push(x.payload))});
  assert.equal(events.command('view.split'),false);
  events.catalog({
    commands:[{id:'view.split'},{id:'update:install'},{id:'file.encoding:utf-8'}],
    themes:[{id:'dusk'}],codeThemes:[{id:''},{id:'solarized'}]
  });
  events.customThemes([{id:'custom-0123456789abcdef'},{id:'fake'}]);
  assert.equal(events.command('view.split'),true);
  assert.equal(events.command('update:install'),false);
  assert.equal(events.command('file.encoding:utf-8'),true);
  assert.equal(events.command('theme.set','dusk'),true);
  assert.equal(events.command('theme.set','custom-0123456789abcdef'),true);
  assert.equal(events.command('theme.set','fake'),false);
  assert.equal(events.command('codeTheme.set',''),true);
  assert.equal(events.event('unknown',true),false);
  assert.equal(events.event('window:fullscreen',true),true);
  assert.deepEqual(payloads.map(x=>x.args),[
    ['view.split'],['file.encoding:utf-8'],['theme.set','dusk'],['theme.set','custom-0123456789abcdef'],['codeTheme.set',''],[true]
  ]);
});

test('Open Documents cannot be acknowledged by just the generic Tauri listener', async()=>{
  const nativeCalls=[], delivered=[], consumers=new Map();
  const previous=globalThis.window;
  try {
    globalThis.window={webkit:{messageHandlers:{inkoraCore:{async postMessage(raw) {
      nativeCalls.push(JSON.parse(raw));
      return '{"ok":true,"value":null}';
    }}}}};
    const tauri=createBridge();
    const handler=tauri.transformCallback(({payload})=>consumers.get(payload.channel)?.(...payload.args));
    await tauri.invoke('plugin:event|listen',{event:'inkora',handler});
    window.inkoraBridge={on(channel,fn) {
      consumers.set(channel,fn);
      return ()=>consumers.delete(channel);
    }};
    const payload={files:['/temporary/approved.md']};
    assert.equal(window.__inkoraNativeEvent('app:open-paths',payload),false);
    assert.deepEqual(nativeCalls,[]);
    const remove=window.inkoraBridge.on('app:open-paths',event=>delivered.push(event));
    assert.deepEqual(nativeCalls,[{channel:'app:open-paths-ready',args:[]}]);
    assert.equal(window.__inkoraNativeEvent('app:open-paths',payload),true);
    assert.deepEqual(delivered,[{...payload,folder:null}]);
    remove();
    remove(); // Renderer cleanup may be called more than once.
    assert.equal(window.__inkoraNativeEvent('app:open-paths',payload),false);
  } finally {
    if (previous===undefined) delete globalThis.window;
    else globalThis.window=previous;
  }
});
