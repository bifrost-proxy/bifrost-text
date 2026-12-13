// A test-only local document. No editor/recovery assets, external resources,
// permission flags, user files or clipboard are needed.
import { createBridge } from './TauriPreview.mjs';

const bridge = createBridge();
const call = (channel, ...args) => bridge.invoke('ipc', {channel, args});
const report = result => window.ipc.postMessage('test:' + result);
async function exportPDF() {
  const choose = () => call('dialog:save', {
    title: 'Export', defaultPath:'双语文档.pdf', filters:[{extensions:['pdf']}],
  });
  const token = await choose();
  const exportTo = (title, length) => call('export:pdf',
    '<!doctype html>\n<html lang="zh-CN">\n<head><title>' + title +
    '</title></head><body><h1>First / 第一页</h1>' +
    '<p>测试 / Sample text for a real paginated output.</p>'.repeat(length) +
    '<p>Last / 最后一页</p></body></html>', token, {
      pageSize:'Letter', landscape:true, margin:15, title,
      header:'${title}', footer:'${pageNo}/${totalPages}',
    });
  await exportTo('Bdoc-original', 1);
  if (await choose() !== null) throw Error('cancel returned a destination');
  await call('test:lock');
  let blocked = false;
  try { await exportTo('Bdoc-blocked', 3); }
  catch (error) { blocked = String(error).includes('无法写入导出文件'); }
  if (!blocked) throw Error('replacement did not fail in the guarded save');
  await call('test:unlock');
  await exportTo('Bdoc-retry', 150);
}
try {
  const handler = bridge.transformCallback(async event => {
    try {
      const {channel, args} = event.payload;
      if (channel !== 'command' || args.length !== 1) throw Error('unexpected action');
      if (args[0] === 'view.sidebar') {
        await call('menu:update', {checks:{'view.sidebar':true}});
        await call('test:pdf');
      } else if (args[0] === 'export.pdf') {
        await exportPDF();
        report('passed');
      } else throw Error('unexpected action');
    } catch (error) { report(String(error)); }
  });
  await bridge.invoke('plugin:event|listen', {event:'inkora', handler});
  await call('menu:data', {
    commands: [
      {id:'view.sidebar', label:'Sidebar', check:true},
      {id:'app.checkUpdates', label:'Unavailable'},
      {id:'export.pdf', label:'PDF'},
    ],
    template: [{label:'View', items:['view.sidebar','export.pdf']}],
    zh:{View:'视图',Sidebar:'侧边栏'},
  });
  await call('menu:update', {checks:{'view.sidebar':false}});
  await call('test:click');
} catch (error) {
  report(String(error));
}
