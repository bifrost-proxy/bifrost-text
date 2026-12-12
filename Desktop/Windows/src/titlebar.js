// Wry enables WebView2 non-client regions. Only empty chrome should act as a caption.
window.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = `
    .app .titlebar { padding-right: var(--caption-inset, 148px); }
    .app .titlebar.has-traffic, .app .sidebar-top { padding-left: 8px; }
    .app .titlebar, .app .sidebar-top { app-region: drag; }
    :is(.titlebar, .sidebar-top) :is(.no-drag, .tab, button, input, a, [role="button"]) {
      app-region: no-drag;
    }
  `;
  document.head.append(style);
}, { once: true });
