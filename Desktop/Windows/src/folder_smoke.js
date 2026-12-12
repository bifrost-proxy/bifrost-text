// The diagnostic host uses a synthetic folder instead of showing a picker.
// The renderer exercises the same trusted IPC and shared editor as manual use.
async function smokeFolder() {
  if (window !== window.top || location.href !== 'http://bifrost.localhost/index.html') return;
  const report = ok => window.ipc.postMessage('smoke:' + JSON.stringify(ok));
  const call = (channel, ...args) => window.__TAURI_INTERNALS__.invoke('ipc', {channel, args});
  const wait = async fn => {
    for (let n = 0; n < 75; ++n) {
      const result = fn();
      if (result) return result;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw Error('Folder UI did not reach its expected state');
  };
  try {
    await wait(() => document.querySelector('.ProseMirror') && window.__bdocNativeMenuReady);
    window.ipc.postMessage('smoke-menu:file.openFolder');
    const first = await wait(() => [...document.querySelectorAll('[role=treeitem]')].find(
      node => node.dataset.path?.endsWith('/中文 笔记/one')));
    const root = first.dataset.path.slice(0, -'/one'.length);
    window.ipc.postMessage('smoke-menu:edit.findInFolder');
    const input = await wait(() => document.querySelector('.search-panel input'));
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'fixture-token');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    await wait(() => document.querySelectorAll('.search-match').length === 2);
    const files = [...document.querySelectorAll('.search-file')];
    for (const [dir, title, eol] of [['one', 'first note', 'lf'], ['two', 'second note', 'crlf']]) {
      const group = files.find(node => node.textContent.includes(dir + '/notes'));
      const match = group?.querySelector('.search-match');
      if (!match) throw Error('Search did not display a distinct folder path');
      const path = root + '/' + dir + '/notes.md';
      const doc = await call('fs:read', path);
      if (!doc.readOnly || doc.lineEnding !== eol || !doc.content.includes(title)) {
        throw Error('Wrong search document or line ending');
      }
      if (!await call('fs:write', path, doc.content + 'read-only probe').then(() => false, () => true)) {
        throw Error('The folder accepted an unexpected write');
      }
    }
    const nestedHit = files.find(node => node.textContent.includes('two/notes')).querySelector('.search-match');
    nestedHit.click();
    await wait(() => [...document.querySelectorAll('.ProseMirror')].some(
      editor => editor.textContent.includes('second note')));
    report(true);
  } catch (error) {
    report(String(error));
  }
}
