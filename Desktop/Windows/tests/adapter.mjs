// Connect the shared JS adapter and Windows transport to the real dispatcher
// over stdio. This does not run a browser or exercise WebView2.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import vm from 'node:vm';
import { createBridge } from '../../../Bridge/Adapter/TauriPreview.mjs';
const context = {
  window: Object.assign(new EventTarget(), { ipc: { postMessage: body => process.stdout.write(body + '\n') } }),
  location: { href: 'http://bifrost.localhost/index.html' },
  setTimeout, clearTimeout, TextEncoder,
};
globalThis.window = context.window;
window.top = window;
vm.createContext(context);
vm.runInContext(readFileSync(new URL('../src/transport.js', import.meta.url), 'utf8'), context);
const input = createInterface({input: process.stdin});
input.on('line', source => vm.runInContext(source, context));
const bridge = createBridge();
const call = (channel, ...args) => bridge.invoke('ipc', { channel, args });
if (process.argv[2] === 'folder') {
  const root = await call('dialog:openFolder');
  assert.match(root, /\/笔记 空格$/);
  assert.equal((await call('fs:stat', root)).dir, true);
  const results = await call('fs:search', root, {query: 'needle marker'});
  assert.deepEqual(results.map(hit => hit.rel), ['one/notes.md', 'two/notes.md']);
  const first = await call('fs:read', results[0].path);
  const second = await call('fs:read', results[1].path);
  assert.equal(first.content, 'first note\nneedle marker\n');
  assert.equal(second.content, 'second note\nneedle marker\n');
  assert.equal(first.lineEnding, 'lf');
  assert.equal(second.lineEnding, 'crlf');
  assert.ok(first.readOnly && second.readOnly);
  await assert.rejects(call('fs:write', results[0].path, 'must not write'), /只读/);
  await assert.rejects(call('dialog:openFolder', root), /不接受参数/);
  assert.equal(await call('dialog:openFolder'), null);
} else {
  const init = await call('window:init');
  const path = init.init.files[0];
  assert.equal(path, '/preview/示例.md');
  const expected = '# 中文测试\r\n\n"引号"\\行末\n\u2028\u2029';
  if (process.argv[2] === 'edit') {
    const original = await call('fs:read', path);
    assert.match(original.content, /合成文档/);
    assert.ok(await call('fs:write', path, expected) > original.mtime);
  }
  assert.equal((await call('fs:read', path)).content, expected);
  await assert.rejects(call('fs:read', '/preview/未授权.md'));
  await assert.rejects(call('dialog:grant', path));
}
input.close();
process.stdin.pause();
