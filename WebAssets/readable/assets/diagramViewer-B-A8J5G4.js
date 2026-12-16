import { l as e } from "./index-Duzg9UqK.js";
var t = navigator.userAgent.includes(`Macintosh`),
  n = 28,
  r = 40,
  i = 84,
  a = 2,
  o = 8,
  s = 1.25,
  c = {
    minus: `<path d="M5 12h14"/>`,
    plus: `<path d="M5 12h14"/><path d="M12 5v14"/>`,
    fit: `<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>`,
    close: `<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,
  };
function l(e, t = 16) {
  return `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c[e]}</svg>`;
}
var u = null;
function d() {
  u?.(!1);
}
function f(e) {
  let t = e.id,
    n = e.outerHTML;
  t && (n = n.split(t).join(`${t}-view`));
  let r = document.createElement(`div`);
  r.innerHTML = n;
  let i = r.firstElementChild;
  if (!i) return null;
  let a = 0,
    o = 0,
    s = e.viewBox?.baseVal;
  if (s && s.width > 0 && s.height > 0) ((a = s.width), (o = s.height));
  else {
    let t = e.querySelector(`:scope > g`),
      n = i.querySelector(`:scope > g`);
    if (!t || !n) return null;
    let r = t.getBBox();
    if (!(r.width > 0 && r.height > 0)) return null;
    (n.removeAttribute(`transform`),
      i.setAttribute(`viewBox`, `${r.x - 12} ${r.y - 12} ${r.width + 24} ${r.height + 24}`),
      (a = r.width + 24),
      (o = r.height + 24));
  }
  return (
    i.removeAttribute(`width`),
    i.removeAttribute(`height`),
    i.removeAttribute(`style`),
    { svg: i, w: a, h: o }
  );
}
function p(e, t, n, r) {
  let i = document.createElement(`button`);
  return (
    (i.type = `button`),
    (i.className = e),
    (i.title = t),
    i.setAttribute(`aria-label`, t),
    (i.innerHTML = n),
    i.addEventListener(`click`, r),
    i
  );
}
function m(c) {
  d();
  let m = f(c);
  if (!m) return;
  let { svg: h, w: g, h: _ } = m,
    v = matchMedia(`(prefers-reduced-motion: reduce)`).matches,
    y = document.activeElement instanceof HTMLElement ? document.activeElement : null,
    b = document.createElement(`div`);
  ((b.className = `diagram-viewer`),
    (b.tabIndex = -1),
    b.setAttribute(`role`, `dialog`),
    b.setAttribute(`aria-modal`, `true`),
    b.setAttribute(`aria-label`, e(`Diagram`)));
  let x = document.createElement(`div`);
  x.className = `dv-backdrop`;
  let S = document.createElement(`div`);
  ((S.className = `dv-sheet`), S.append(h));
  let C = document.createElement(`div`);
  C.className = `dv-bar`;
  let w = p(`dv-btn dv-pct`, e(`Actual Size`), ``, () => I(1)),
    T = document.createElement(`span`);
  ((T.className = `dv-sep`),
    C.append(
      p(`dv-btn`, e(`Zoom Out`), l(`minus`), () => I(D / s)),
      w,
      p(`dv-btn`, e(`Zoom In`), l(`plus`), () => I(D * s)),
      T,
      p(`dv-btn`, e(`Fit to Window`), l(`fit`), () => F()),
    ));
  let E = p(`dv-close`, e(`Close`), l(`close`, 18), () => G(!0));
  (b.append(x, S, C, E), document.body.append(b));
  let D = 1,
    O = 0,
    k = 0,
    A = !0,
    j = () => {
      let e = (b.clientWidth - 80 - 56) / g,
        t = (b.clientHeight - r - i - 56) / _;
      return Math.max(0.02, Math.min(e, t, a));
    },
    M = () => Math.min(j(), 1) / 4,
    N = () => {
      S.style.transform = `translate(${Math.round(O)}px, ${Math.round(k)}px)`;
    },
    P = () => {
      ((h.style.width = `${g * D}px`),
        (h.style.height = `${_ * D}px`),
        N(),
        (w.textContent = `${Math.round(D * 100)}%`));
    },
    F = () => {
      ((D = j()),
        (O = (b.clientWidth - g * D - 56) / 2),
        (k = r + (b.clientHeight - r - i - _ * D - 56) / 2),
        (A = !0),
        P());
    },
    I = (e, t = b.clientWidth / 2, a = (b.clientHeight - i + r) / 2) => {
      if (((e = Math.min(o, Math.max(M(), e))), e === D)) return;
      let s = e / D;
      ((O = t - n - (t - O - n) * s), (k = a - n - (a - k - n) * s), (D = e), (A = !1), P());
    },
    L = (e, t) => {
      ((O += e), (k += t), (A = !1), N());
    },
    R = null;
  (b.addEventListener(`pointerdown`, (e) => {
    e.button !== 0 ||
      C.contains(e.target) ||
      E.contains(e.target) ||
      (e.preventDefault(),
      b.focus({ preventScroll: !0 }),
      (R = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        x: O,
        y: k,
        moved: !1,
        onSheet: S.contains(e.target),
      }),
      b.setPointerCapture(e.pointerId));
  }),
    b.addEventListener(`pointermove`, (e) => {
      if (!R || e.pointerId !== R.id) return;
      let t = e.clientX - R.sx,
        n = e.clientY - R.sy;
      (!R.moved && Math.abs(t) + Math.abs(n) < 4) ||
        (R.moved || b.classList.add(`is-dragging`),
        (R.moved = !0),
        (O = R.x + t),
        (k = R.y + n),
        (A = !1),
        N());
    }));
  let z = (e) => {
    if (!R || e.pointerId !== R.id) return;
    let { moved: t, onSheet: n } = R;
    ((R = null), b.classList.remove(`is-dragging`), e.type === `pointerup` && !t && !n && G(!0));
  };
  (b.addEventListener(`pointerup`, z),
    b.addEventListener(`pointercancel`, z),
    S.addEventListener(`dblclick`, (e) => {
      A ? I(D * 2, e.clientX, e.clientY) : F();
    }));
  let B = 0;
  (b.addEventListener(
    `wheel`,
    (e) => {
      if ((e.preventDefault(), B)) return;
      let n = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? b.clientHeight : 1;
      if (t && !e.ctrlKey && !e.metaKey) {
        L(-e.deltaX * n, -e.deltaY * n);
        return;
      }
      let r = Math.max(-0.25, Math.min(0.25, -e.deltaY * n * 0.01));
      I(D * Math.exp(r), e.clientX, e.clientY);
    },
    { passive: !1 },
  ),
    b.addEventListener(`gesturestart`, (e) => {
      (e.preventDefault(), (B = D));
    }),
    b.addEventListener(`gesturechange`, (e) => {
      (e.preventDefault(), B && I(B * e.scale, e.clientX, e.clientY));
    }),
    b.addEventListener(`gestureend`, (e) => {
      (e.preventDefault(), (B = 0));
    }));
  let V = (e) => {
      if (e.isComposing) return;
      let t = e.metaKey || e.ctrlKey,
        n = !0;
      if (e.key === `Escape`) G(!0);
      else if (e.key === `+` || e.key === `=`) I(D * s);
      else if (e.key === `-` || e.key === `_`) I(D / s);
      else if (e.key === `0`) F();
      else if (!t && e.key === `ArrowLeft`) L(60, 0);
      else if (!t && e.key === `ArrowRight`) L(-60, 0);
      else if (!t && e.key === `ArrowUp`) L(0, 60);
      else if (!t && e.key === `ArrowDown`) L(0, -60);
      else if (e.key === `Tab`) {
        let t = [...C.querySelectorAll(`button`), E],
          n = t.indexOf(document.activeElement),
          r = t.length;
        t[n < 0 ? (e.shiftKey ? r - 1 : 0) : (n + (e.shiftKey ? r - 1 : 1)) % r].focus();
      } else n = !1;
      n && (e.preventDefault(), e.stopPropagation());
    },
    H = () => {
      A && F();
    };
  (window.addEventListener(`keydown`, V, !0), window.addEventListener(`resize`, H));
  let U = (e) => {
      let t = e.width / (g * D);
      return `translate(${e.left - n * t}px, ${e.top - n * t}px) scale(${t})`;
    },
    W = !1,
    G = (e) => {
      if (W) return;
      ((W = !0),
        (u = null),
        window.removeEventListener(`keydown`, V, !0),
        window.removeEventListener(`resize`, H));
      let t = !1,
        n = () => {
          t || ((t = !0), b.remove(), y?.isConnected && y.focus({ preventScroll: !0 }));
        };
      if (!e || v || document.hidden) {
        n();
        return;
      }
      (window.setTimeout(n, 450), (b.style.pointerEvents = `none`));
      let r = c.isConnected ? c.getBoundingClientRect() : null,
        i = { duration: 200, easing: `cubic-bezier(0.4, 0, 0.2, 1)`, fill: `forwards` },
        a = S.style.transform,
        o = [
          x.animate([{ opacity: 1 }, { opacity: 0 }], i),
          C.animate([{ opacity: 1 }, { opacity: 0 }], { ...i, duration: 120 }),
          E.animate([{ opacity: 1 }, { opacity: 0 }], { ...i, duration: 120 }),
          r && r.width > 1 && r.bottom > 0 && r.top < innerHeight
            ? S.animate([{ transform: a }, { transform: U(r) }], i)
            : S.animate([{ opacity: 1 }, { opacity: 0, transform: `${a} scale(0.96)` }], i),
        ];
      Promise.all(o.map((e) => e.finished)).then(n, n);
    };
  if (((u = G), F(), b.focus({ preventScroll: !0 }), !v)) {
    let e = c.getBoundingClientRect();
    e.width > 1 &&
      e.height > 1 &&
      S.animate([{ transform: U(e) }, { transform: S.style.transform }], {
        duration: 300,
        easing: `cubic-bezier(0.16, 1, 0.3, 1)`,
      });
  }
}
export { m as openDiagramViewer };
