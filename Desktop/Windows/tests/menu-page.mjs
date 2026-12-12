// A test-only local document. No editor/recovery assets, external resources,
// permission flags, user files or clipboard are needed.
import { createBridge } from './TauriPreview.mjs';

const bridge = createBridge();
const call = (channel, ...args) => bridge.invoke('ipc', {channel, args});
const report = result => window.ipc.postMessage('test:' + result);
try {
  const handler = bridge.transformCallback(async event => {
    const {channel, args} = event.payload;
    if (channel !== 'command' || args.length !== 1 || args[0] !== 'view.sidebar') {
      report('unexpected action');
      return;
    }
    await call('menu:update', {checks:{'view.sidebar':true}});
    report('passed');
  });
  await bridge.invoke('plugin:event|listen', {event:'inkora', handler});
  await call('menu:data', {
    commands: [
      {id:'view.sidebar', label:'Sidebar', check:true},
      {id:'app.checkUpdates', label:'Unavailable'},
    ],
    template: [{label:'View', items:['view.sidebar']}],
    zh:{View:'视图',Sidebar:'侧边栏'},
  });
  await call('menu:update', {checks:{'view.sidebar':false}});
  await call('test:click');
} catch (error) {
  report(String(error));
}
