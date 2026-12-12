import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const transport = readFileSync(new URL('../src/transport.js', import.meta.url), 'utf8');
const entry = 'http://bifrost.localhost/index.html';
function load(href = entry, main = true) {
  const sent = [];
  const window = { ipc: { postMessage(payload) { sent.push(JSON.parse(payload)); } } };
  window.top = main ? window : {};
  vm.runInNewContext(transport, { window, location: { href }, setTimeout, clearTimeout, TextEncoder });
  return { window, sent };
}
test('transport is installed only for the exact top-level document', () => {
  for (const [url, isMain] of [[entry, false], ['https://example.invalid', true], [entry+'?x', true]]) {
    const { window } = load(url, isMain);
    assert.equal(window.webkit, undefined);
  }
});
test('native replies resolve the matching request even out of order', async () => {
  const { window, sent } = load();
  const send = window.webkit.messageHandlers.inkoraCore.postMessage;
  const one = send('{"channel":"window:init","args":[]}');
  const two = send('{"channel":"fs:read","args":["示例.md"]}');
  assert.equal(sent.length, 2);
  window.__bifrostReply(sent[1].id, 'two');
  window.__bifrostReply(sent[1].id, 'duplicate');
  window.__bifrostReply(sent[0].id, 'one');
  assert.deepEqual(await Promise.all([one, two]), ['one', 'two']);
  await assert.rejects(send(null), /Invalid/);
});
test('wire limit applies to escaped UTF-8 bytes before sending, not UTF-16 length', async () => {
  const { window, sent } = load();
  const send = window.webkit.messageHandlers.inkoraCore.postMessage;
  await assert.rejects(send('字'.repeat(3 * 1024 * 1024)), /wire limit/);
  assert.equal(sent.length, 0);
});
test('synchronous send errors do not leak request slots', async () => {
  const { window } = load();
  const send = window.webkit.messageHandlers.inkoraCore.postMessage;
  window.ipc.postMessage = () => { throw Error('Host closed'); };
  for (let i = 0; i < 65; i++) await assert.rejects(send('{}'), /Host closed/);
});
