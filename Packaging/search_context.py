"""Pin the only edits made to the recovered editor's search state."""
from pathlib import Path

def apply(path: Path):
    text = path.read_text()
    patches = [
        ('t.set({ folder: null, tree: null, articles: [] })',
         't.set({ folder: null, tree: null, articles: [], search: { ...t.search, results: [], busy: !1, ran: !1 } })'),
        ('        folder: e,\n        tree: null,\n        articles: [],',
         '        folder: e,\n        tree: null,\n        articles: [],\n        search: { ...t.search, results: [], busy: !1, ran: !1 },'),
        ('''              r = K.getState().search;
            r.query === t.query &&
              K.getState().set({ search: { ...r, results: n, busy: !1, ran: !0 } });
          } catch {
            K.getState().set({ search: { ...K.getState().search, busy: !1, ran: !0 } });''',
         '''              current = K.getState();
            if (current.folder === e.folder && sameSearch(current.search, t))
              current.set({ search: { ...current.search, results: n, busy: !1, ran: !0 } });
          } catch {
            const current = K.getState();
            if (current.folder === e.folder && sameSearch(current.search, t))
              current.set({ search: { ...current.search, results: [], busy: !1, ran: !0 } });'''),
        ('''function PR() {
''',
         '''function sameSearch(a, b) {
  return ['query', 'caseSensitive', 'wholeWord', 'regex'].every(k => a[k] === b[k]);
}
function PR() {
'''),
        ('''    t.query && !t.ran && i();
  }, []);''',
         '''    if (e && t.query) i();
  }, [e]);'''),
    ]
    for before, after in patches:
        if text.count(before) != 1:
            raise ValueError('Unsupported recovered Web search bundle')
        text = text.replace(before, after, 1)
    path.write_text(text)
