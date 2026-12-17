// Only injected into the real WebView2 for a newly created synthetic profile.
async function smokeImport(reopen) {
  if (window !== window.top || location.href !== 'http://bifrost.localhost/index.html') return;
  const wait = async (test, message) => {
    for (let n = 0; n < 160; n++) {
      const found = test();
      if (found) return found;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw Error(message);
  };
  const menu = id => window.ipc.postMessage('smoke-menu:' + id);
  const mark = '可编辑标记';
  try {
    await wait(() => window.__bdocNativeMenuReady, 'Menu not ready');
    menu(reopen ? 'file.open' : 'file.import');
    const editor = await wait(() => {
      const element = document.querySelector('.pane.is-active .ProseMirror[contenteditable="true"]');
      return element?.querySelector('h1')?.textContent === '中文导入' && element;
    }, 'Markdown not opened');
    if (reopen) {
      if (!editor.textContent.includes(mark) || !editor.textContent.includes('原始段落'))
        throw Error('Save As did not round trip');
    } else {
      const paragraph = editor.querySelector('p');
      if (!paragraph?.querySelector('strong') || editor.textContent.includes(mark))
        throw Error('Markdown formatting was lost');
      editor.focus();
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      range.collapse(false);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (!document.execCommand('insertText', false, mark)) throw Error('Could not edit imported text');
      await wait(() => editor.textContent.includes(mark), 'Editor did not update');
      menu('file.saveAs');
      await wait(() => document.querySelector('.tab.is-active')?.textContent.includes('中文 另存.md')
          || document.title.includes('中文 另存.md'), 'Saved document not active');
    }
    window.ipc.postMessage('smoke:true');
  } catch (error) {
    window.ipc.postMessage('smoke:' + JSON.stringify(String(error)));
  }
}
