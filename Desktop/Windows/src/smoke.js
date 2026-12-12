// Injected only in a synthetic diagnostic profile. An actual editor command
// must persist a user-visible change before the second process reopens it.
async function smoke(reopen) {
  if (window !== window.top || location.href !== 'http://bifrost.localhost/index.html') return;
  const wait = () => new Promise(resolve => setTimeout(resolve, 100));
  const mark = '（回归检查）';
  try {
    let editor;
    for (let n = 0; n < 200; ++n) {
      editor = document.querySelector('.ProseMirror[contenteditable="true"]');
      if (editor?.querySelector('table') && editor.querySelector('pre') &&
          editor.textContent.includes('合成文档') && (!reopen || editor.textContent.includes(mark))) break;
      await wait();
    }
    const text = selector => editor.querySelector(selector)?.textContent ?? null;
    const signature = () => [
      text('h1'), text('strong'), text('blockquote'), text('table'), text('pre'), editor.querySelectorAll('li').length,
    ];
    const read = () => window.__TAURI_INTERNALS__.invoke('ipc', {
      channel: 'fs:read', args: ['/preview/示例.md'],
    });
    const before = await read();
    if (!reopen) {
      if (before.content.includes(mark)) throw Error('Expected clean document');
      const p = [...editor.children].find(node => node.matches('p') && node.textContent.includes('合成文档'));
      editor.focus();
      const range = document.createRange();
      range.selectNodeContents(p);
      range.collapse(false);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (!document.execCommand('insertText', false, mark)) throw Error('Input failed');
      await wait();
      if (!window.__inkoraNativeMenu('file.save')) throw Error('Save command failed');
    }
    for (let n = 0; n < 60; ++n) {
      const saved = await read();
      if (editor.textContent.includes(mark) && saved.content.includes(mark) &&
          (reopen || saved.mtime > before.mtime)) {
        window.ipc.postMessage('smoke:' + JSON.stringify({ markdown: saved.content, rendered: signature() }));
        return;
      }
      await wait();
    }
    throw Error('Edit did not persist');
  } catch {
    window.ipc.postMessage('smoke:null');
  }
}
