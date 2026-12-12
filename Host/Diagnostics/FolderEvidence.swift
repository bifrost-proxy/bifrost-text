import AppKit
import WebKit

enum FolderEvidence {
    static func verify(_ web: WKWebView, folder: String) {
        let script = """
        const invoke = (channel, ...args) => window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
        const wait = async (pred, label) => {
          for (let n=0;n<60;n++) {
            if (pred()) return;
            await new Promise(resolve=>setTimeout(resolve,50));
          }
          throw Error('Timed out: '+label);
        };
        window.__inkoraNativeMenu('file.openFolder');
        await wait(()=>[...document.querySelectorAll('[role=treeitem]')].some(x=>x.dataset.path===folder+'/same.md'),'folder root file displayed');
        const root = await invoke('fs:stat', folder);
        const tree = await invoke('fs:tree', folder);
        const results = await invoke('fs:search', folder, {query:'fixture-token',caseSensitive:true});
        if (!root.dir || !tree.children.some(x=>x.name==='notes' && x.dir) || results.length!==2) return false;
        const file = [...document.querySelectorAll('[role=treeitem]')]
          .find(x=>x.dataset.path===folder+'/same.md');
        file.click();
        await wait(()=>[...document.querySelectorAll('.ProseMirror')].some(x=>x.textContent.includes('root copy')), 'clicking a tree document');
        window.__inkoraNativeMenu('edit.findInFolder');
        await wait(()=>document.querySelector('.search-panel input'),'search field rendered');
        const input=document.querySelector('.search-panel input');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'fixture-token');
        input.dispatchEvent(new Event('input',{bubbles:true}));
        await wait(()=>document.querySelectorAll('.search-match').length===2, 'both matches rendered');
        const nested=[...document.querySelectorAll('.search-file')].find(x=>x.textContent.includes('notes/same'));
        if (!nested) throw Error('Nested result needs a distinct visible path');
        nested.querySelector('.search-match').click();
        await wait(()=>[...document.querySelectorAll('.ProseMirror')].some(x=>x.textContent.includes('nested copy')), 'clicking a result document');
        const docs = await Promise.all(results.map(x=>invoke('fs:read',x.path)));
        return results.map(x=>x.rel).sort().join(',')==='notes/same.md,same.md' &&
          docs.every(x=>x.readOnly) && docs.some(x=>x.content.includes('root copy')) &&
          docs.some(x=>x.content.includes('nested copy'));
        """
        web.callAsyncJavaScript(script, arguments:["folder":folder], in:nil, in:.page) { result in
            guard case .success(let value) = result, (value as? Bool) == true else {
                previewFail("Folder bridge test failed: \(result)")
            }
            print("FOLDER_BRIDGE_OK")
            fflush(stdout)
            NSApp.terminate(nil)
        }
    }
}
