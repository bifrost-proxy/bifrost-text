var e = `http://www.w3.org/1999/xhtml`,
  t = {
    svg: `http://www.w3.org/2000/svg`,
    xhtml: e,
    xlink: `http://www.w3.org/1999/xlink`,
    xml: `http://www.w3.org/XML/1998/namespace`,
    xmlns: `http://www.w3.org/2000/xmlns/`,
  };
function n(e) {
  var n = (e += ``),
    r = n.indexOf(`:`);
  return (
    r >= 0 && (n = e.slice(0, r)) !== `xmlns` && (e = e.slice(r + 1)),
    t.hasOwnProperty(n) ? { space: t[n], local: e } : e
  );
}
function r(t) {
  return function () {
    var n = this.ownerDocument,
      r = this.namespaceURI;
    return r === e && n.documentElement.namespaceURI === e
      ? n.createElement(t)
      : n.createElementNS(r, t);
  };
}
function i(e) {
  return function () {
    return this.ownerDocument.createElementNS(e.space, e.local);
  };
}
function a(e) {
  var t = n(e);
  return (t.local ? i : r)(t);
}
function o() {}
function s(e) {
  return e == null
    ? o
    : function () {
        return this.querySelector(e);
      };
}
function c(e) {
  typeof e != `function` && (e = s(e));
  for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i)
    for (var a = t[i], o = a.length, c = (r[i] = Array(o)), l, u, d = 0; d < o; ++d)
      (l = a[d]) &&
        (u = e.call(l, l.__data__, d, a)) &&
        (`__data__` in l && (u.__data__ = l.__data__), (c[d] = u));
  return new V(r, this._parents);
}
function l(e) {
  return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function u() {
  return [];
}
function d(e) {
  return e == null
    ? u
    : function () {
        return this.querySelectorAll(e);
      };
}
function f(e) {
  return function () {
    return l(e.apply(this, arguments));
  };
}
function p(e) {
  e = typeof e == `function` ? f(e) : d(e);
  for (var t = this._groups, n = t.length, r = [], i = [], a = 0; a < n; ++a)
    for (var o = t[a], s = o.length, c, l = 0; l < s; ++l)
      (c = o[l]) && (r.push(e.call(c, c.__data__, l, o)), i.push(c));
  return new V(r, i);
}
function m(e) {
  return function () {
    return this.matches(e);
  };
}
function h(e) {
  return function (t) {
    return t.matches(e);
  };
}
var g = Array.prototype.find;
function _(e) {
  return function () {
    return g.call(this.children, e);
  };
}
function v() {
  return this.firstElementChild;
}
function y(e) {
  return this.select(e == null ? v : _(typeof e == `function` ? e : h(e)));
}
var b = Array.prototype.filter;
function x() {
  return Array.from(this.children);
}
function S(e) {
  return function () {
    return b.call(this.children, e);
  };
}
function C(e) {
  return this.selectAll(e == null ? x : S(typeof e == `function` ? e : h(e)));
}
function w(e) {
  typeof e != `function` && (e = m(e));
  for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i)
    for (var a = t[i], o = a.length, s = (r[i] = []), c, l = 0; l < o; ++l)
      (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
  return new V(r, this._parents);
}
function T(e) {
  return Array(e.length);
}
function E() {
  return new V(this._enter || this._groups.map(T), this._parents);
}
function D(e, t) {
  ((this.ownerDocument = e.ownerDocument),
    (this.namespaceURI = e.namespaceURI),
    (this._next = null),
    (this._parent = e),
    (this.__data__ = t));
}
D.prototype = {
  constructor: D,
  appendChild: function (e) {
    return this._parent.insertBefore(e, this._next);
  },
  insertBefore: function (e, t) {
    return this._parent.insertBefore(e, t);
  },
  querySelector: function (e) {
    return this._parent.querySelector(e);
  },
  querySelectorAll: function (e) {
    return this._parent.querySelectorAll(e);
  },
};
function O(e) {
  return function () {
    return e;
  };
}
function k(e, t, n, r, i, a) {
  for (var o = 0, s, c = t.length, l = a.length; o < l; ++o)
    (s = t[o]) ? ((s.__data__ = a[o]), (r[o] = s)) : (n[o] = new D(e, a[o]));
  for (; o < c; ++o) (s = t[o]) && (i[o] = s);
}
function A(e, t, n, r, i, a, o) {
  var s,
    c,
    l = new Map(),
    u = t.length,
    d = a.length,
    f = Array(u),
    p;
  for (s = 0; s < u; ++s)
    (c = t[s]) &&
      ((f[s] = p = o.call(c, c.__data__, s, t) + ``), l.has(p) ? (i[s] = c) : l.set(p, c));
  for (s = 0; s < d; ++s)
    ((p = o.call(e, a[s], s, a) + ``),
      (c = l.get(p)) ? ((r[s] = c), (c.__data__ = a[s]), l.delete(p)) : (n[s] = new D(e, a[s])));
  for (s = 0; s < u; ++s) (c = t[s]) && l.get(f[s]) === c && (i[s] = c);
}
function j(e) {
  return e.__data__;
}
function M(e, t) {
  if (!arguments.length) return Array.from(this, j);
  var n = t ? A : k,
    r = this._parents,
    i = this._groups;
  typeof e != `function` && (e = O(e));
  for (var a = i.length, o = Array(a), s = Array(a), c = Array(a), l = 0; l < a; ++l) {
    var u = r[l],
      d = i[l],
      f = d.length,
      p = N(e.call(u, u && u.__data__, l, r)),
      m = p.length,
      h = (s[l] = Array(m)),
      g = (o[l] = Array(m));
    n(u, d, h, g, (c[l] = Array(f)), p, t);
    for (var _ = 0, v = 0, y, b; _ < m; ++_)
      if ((y = h[_])) {
        for (_ >= v && (v = _ + 1); !(b = g[v]) && ++v < m; );
        y._next = b || null;
      }
  }
  return ((o = new V(o, r)), (o._enter = s), (o._exit = c), o);
}
function N(e) {
  return typeof e == `object` && `length` in e ? e : Array.from(e);
}
function P() {
  return new V(this._exit || this._groups.map(T), this._parents);
}
function F(e, t, n) {
  var r = this.enter(),
    i = this,
    a = this.exit();
  return (
    typeof e == `function` ? ((r = e(r)), (r &&= r.selection())) : (r = r.append(e + ``)),
    t != null && ((i = t(i)), (i &&= i.selection())),
    n == null ? a.remove() : n(a),
    r && i ? r.merge(i).order() : i
  );
}
function I(e) {
  for (
    var t = e.selection ? e.selection() : e,
      n = this._groups,
      r = t._groups,
      i = n.length,
      a = r.length,
      o = Math.min(i, a),
      s = Array(i),
      c = 0;
    c < o;
    ++c
  )
    for (var l = n[c], u = r[c], d = l.length, f = (s[c] = Array(d)), p, m = 0; m < d; ++m)
      (p = l[m] || u[m]) && (f[m] = p);
  for (; c < i; ++c) s[c] = n[c];
  return new V(s, this._parents);
}
function L() {
  for (var e = this._groups, t = -1, n = e.length; ++t < n; )
    for (var r = e[t], i = r.length - 1, a = r[i], o; --i >= 0; )
      (o = r[i]) &&
        (a && o.compareDocumentPosition(a) ^ 4 && a.parentNode.insertBefore(o, a), (a = o));
  return this;
}
function ee(e) {
  e ||= te;
  function t(t, n) {
    return t && n ? e(t.__data__, n.__data__) : !t - !n;
  }
  for (var n = this._groups, r = n.length, i = Array(r), a = 0; a < r; ++a) {
    for (var o = n[a], s = o.length, c = (i[a] = Array(s)), l, u = 0; u < s; ++u)
      (l = o[u]) && (c[u] = l);
    c.sort(t);
  }
  return new V(i, this._parents).order();
}
function te(e, t) {
  return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function R() {
  var e = arguments[0];
  return ((arguments[0] = this), e.apply(null, arguments), this);
}
function ne() {
  return Array.from(this);
}
function z() {
  for (var e = this._groups, t = 0, n = e.length; t < n; ++t)
    for (var r = e[t], i = 0, a = r.length; i < a; ++i) {
      var o = r[i];
      if (o) return o;
    }
  return null;
}
function B() {
  let e = 0;
  for (let t of this) ++e;
  return e;
}
function re() {
  return !this.node();
}
function ie(e) {
  for (var t = this._groups, n = 0, r = t.length; n < r; ++n)
    for (var i = t[n], a = 0, o = i.length, s; a < o; ++a)
      (s = i[a]) && e.call(s, s.__data__, a, i);
  return this;
}
function ae(e) {
  return function () {
    this.removeAttribute(e);
  };
}
function oe(e) {
  return function () {
    this.removeAttributeNS(e.space, e.local);
  };
}
function se(e, t) {
  return function () {
    this.setAttribute(e, t);
  };
}
function ce(e, t) {
  return function () {
    this.setAttributeNS(e.space, e.local, t);
  };
}
function le(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    n == null ? this.removeAttribute(e) : this.setAttribute(e, n);
  };
}
function ue(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    n == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, n);
  };
}
function de(e, t) {
  var r = n(e);
  if (arguments.length < 2) {
    var i = this.node();
    return r.local ? i.getAttributeNS(r.space, r.local) : i.getAttribute(r);
  }
  return this.each(
    (t == null
      ? r.local
        ? oe
        : ae
      : typeof t == `function`
        ? r.local
          ? ue
          : le
        : r.local
          ? ce
          : se)(r, t),
  );
}
function fe(e) {
  return (e.ownerDocument && e.ownerDocument.defaultView) || (e.document && e) || e.defaultView;
}
function pe(e) {
  return function () {
    this.style.removeProperty(e);
  };
}
function me(e, t, n) {
  return function () {
    this.style.setProperty(e, t, n);
  };
}
function he(e, t, n) {
  return function () {
    var r = t.apply(this, arguments);
    r == null ? this.style.removeProperty(e) : this.style.setProperty(e, r, n);
  };
}
function ge(e, t, n) {
  return arguments.length > 1
    ? this.each((t == null ? pe : typeof t == `function` ? he : me)(e, t, n ?? ``))
    : _e(this.node(), e);
}
function _e(e, t) {
  return e.style.getPropertyValue(t) || fe(e).getComputedStyle(e, null).getPropertyValue(t);
}
function ve(e) {
  return function () {
    delete this[e];
  };
}
function ye(e, t) {
  return function () {
    this[e] = t;
  };
}
function be(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    n == null ? delete this[e] : (this[e] = n);
  };
}
function xe(e, t) {
  return arguments.length > 1
    ? this.each((t == null ? ve : typeof t == `function` ? be : ye)(e, t))
    : this.node()[e];
}
function Se(e) {
  return e.trim().split(/^|\s+/);
}
function Ce(e) {
  return e.classList || new we(e);
}
function we(e) {
  ((this._node = e), (this._names = Se(e.getAttribute(`class`) || ``)));
}
we.prototype = {
  add: function (e) {
    this._names.indexOf(e) < 0 &&
      (this._names.push(e), this._node.setAttribute(`class`, this._names.join(` `)));
  },
  remove: function (e) {
    var t = this._names.indexOf(e);
    t >= 0 && (this._names.splice(t, 1), this._node.setAttribute(`class`, this._names.join(` `)));
  },
  contains: function (e) {
    return this._names.indexOf(e) >= 0;
  },
};
function Te(e, t) {
  for (var n = Ce(e), r = -1, i = t.length; ++r < i; ) n.add(t[r]);
}
function Ee(e, t) {
  for (var n = Ce(e), r = -1, i = t.length; ++r < i; ) n.remove(t[r]);
}
function De(e) {
  return function () {
    Te(this, e);
  };
}
function Oe(e) {
  return function () {
    Ee(this, e);
  };
}
function ke(e, t) {
  return function () {
    (t.apply(this, arguments) ? Te : Ee)(this, e);
  };
}
function Ae(e, t) {
  var n = Se(e + ``);
  if (arguments.length < 2) {
    for (var r = Ce(this.node()), i = -1, a = n.length; ++i < a; ) if (!r.contains(n[i])) return !1;
    return !0;
  }
  return this.each((typeof t == `function` ? ke : t ? De : Oe)(n, t));
}
function je() {
  this.textContent = ``;
}
function Me(e) {
  return function () {
    this.textContent = e;
  };
}
function Ne(e) {
  return function () {
    var t = e.apply(this, arguments);
    this.textContent = t ?? ``;
  };
}
function Pe(e) {
  return arguments.length
    ? this.each(e == null ? je : (typeof e == `function` ? Ne : Me)(e))
    : this.node().textContent;
}
function Fe() {
  this.innerHTML = ``;
}
function Ie(e) {
  return function () {
    this.innerHTML = e;
  };
}
function Le(e) {
  return function () {
    var t = e.apply(this, arguments);
    this.innerHTML = t ?? ``;
  };
}
function Re(e) {
  return arguments.length
    ? this.each(e == null ? Fe : (typeof e == `function` ? Le : Ie)(e))
    : this.node().innerHTML;
}
function ze() {
  this.nextSibling && this.parentNode.appendChild(this);
}
function Be() {
  return this.each(ze);
}
function Ve() {
  this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function He() {
  return this.each(Ve);
}
function Ue(e) {
  var t = typeof e == `function` ? e : a(e);
  return this.select(function () {
    return this.appendChild(t.apply(this, arguments));
  });
}
function We() {
  return null;
}
function Ge(e, t) {
  var n = typeof e == `function` ? e : a(e),
    r = t == null ? We : typeof t == `function` ? t : s(t);
  return this.select(function () {
    return this.insertBefore(n.apply(this, arguments), r.apply(this, arguments) || null);
  });
}
function Ke() {
  var e = this.parentNode;
  e && e.removeChild(this);
}
function qe() {
  return this.each(Ke);
}
function Je() {
  var e = this.cloneNode(!1),
    t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Ye() {
  var e = this.cloneNode(!0),
    t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Xe(e) {
  return this.select(e ? Ye : Je);
}
function Ze(e) {
  return arguments.length ? this.property(`__data__`, e) : this.node().__data__;
}
function Qe(e) {
  return function (t) {
    e.call(this, t, this.__data__);
  };
}
function $e(e) {
  return e
    .trim()
    .split(/^|\s+/)
    .map(function (e) {
      var t = ``,
        n = e.indexOf(`.`);
      return (n >= 0 && ((t = e.slice(n + 1)), (e = e.slice(0, n))), { type: e, name: t });
    });
}
function et(e) {
  return function () {
    var t = this.__on;
    if (t) {
      for (var n = 0, r = -1, i = t.length, a; n < i; ++n)
        ((a = t[n]),
          (!e.type || a.type === e.type) && a.name === e.name
            ? this.removeEventListener(a.type, a.listener, a.options)
            : (t[++r] = a));
      ++r ? (t.length = r) : delete this.__on;
    }
  };
}
function tt(e, t, n) {
  return function () {
    var r = this.__on,
      i,
      a = Qe(t);
    if (r) {
      for (var o = 0, s = r.length; o < s; ++o)
        if ((i = r[o]).type === e.type && i.name === e.name) {
          (this.removeEventListener(i.type, i.listener, i.options),
            this.addEventListener(i.type, (i.listener = a), (i.options = n)),
            (i.value = t));
          return;
        }
    }
    (this.addEventListener(e.type, a, n),
      (i = { type: e.type, name: e.name, value: t, listener: a, options: n }),
      r ? r.push(i) : (this.__on = [i]));
  };
}
function nt(e, t, n) {
  var r = $e(e + ``),
    i,
    a = r.length,
    o;
  if (arguments.length < 2) {
    var s = this.node().__on;
    if (s) {
      for (var c = 0, l = s.length, u; c < l; ++c)
        for (i = 0, u = s[c]; i < a; ++i)
          if ((o = r[i]).type === u.type && o.name === u.name) return u.value;
    }
  } else {
    for (s = t ? tt : et, i = 0; i < a; ++i) this.each(s(r[i], t, n));
    return this;
  }
}
function rt(e, t, n) {
  var r = fe(e),
    i = r.CustomEvent;
  (typeof i == `function`
    ? (i = new i(t, n))
    : ((i = r.document.createEvent(`Event`)),
      n
        ? (i.initEvent(t, n.bubbles, n.cancelable), (i.detail = n.detail))
        : i.initEvent(t, !1, !1)),
    e.dispatchEvent(i));
}
function it(e, t) {
  return function () {
    return rt(this, e, t);
  };
}
function at(e, t) {
  return function () {
    return rt(this, e, t.apply(this, arguments));
  };
}
function ot(e, t) {
  return this.each((typeof t == `function` ? at : it)(e, t));
}
function* st() {
  for (var e = this._groups, t = 0, n = e.length; t < n; ++t)
    for (var r = e[t], i = 0, a = r.length, o; i < a; ++i) (o = r[i]) && (yield o);
}
var ct = [null];
function V(e, t) {
  ((this._groups = e), (this._parents = t));
}
function lt() {
  return new V([[document.documentElement]], ct);
}
function ut() {
  return this;
}
V.prototype = lt.prototype = {
  constructor: V,
  select: c,
  selectAll: p,
  selectChild: y,
  selectChildren: C,
  filter: w,
  data: M,
  enter: E,
  exit: P,
  join: F,
  merge: I,
  selection: ut,
  order: L,
  sort: ee,
  call: R,
  nodes: ne,
  node: z,
  size: B,
  empty: re,
  each: ie,
  attr: de,
  style: ge,
  property: xe,
  classed: Ae,
  text: Pe,
  html: Re,
  raise: Be,
  lower: He,
  append: Ue,
  insert: Ge,
  remove: qe,
  clone: Xe,
  datum: Ze,
  on: nt,
  dispatch: ot,
  [Symbol.iterator]: st,
};
function dt(e) {
  return typeof e == `string`
    ? new V([[document.querySelector(e)]], [document.documentElement])
    : new V([[e]], ct);
}
var ft = 0;
function pt() {
  return new mt();
}
function mt() {
  this._ = `@` + (++ft).toString(36);
}
mt.prototype = pt.prototype = {
  constructor: mt,
  get: function (e) {
    for (var t = this._; !(t in e); ) if (!(e = e.parentNode)) return;
    return e[t];
  },
  set: function (e, t) {
    return (e[this._] = t);
  },
  remove: function (e) {
    return this._ in e && delete e[this._];
  },
  toString: function () {
    return this._;
  },
};
function ht(e) {
  let t;
  for (; (t = e.sourceEvent); ) e = t;
  return e;
}
function gt(e, t) {
  if (((e = ht(e)), t === void 0 && (t = e.currentTarget), t)) {
    var n = t.ownerSVGElement || t;
    if (n.createSVGPoint) {
      var r = n.createSVGPoint();
      return (
        (r.x = e.clientX),
        (r.y = e.clientY),
        (r = r.matrixTransform(t.getScreenCTM().inverse())),
        [r.x, r.y]
      );
    }
    if (t.getBoundingClientRect) {
      var i = t.getBoundingClientRect();
      return [e.clientX - i.left - t.clientLeft, e.clientY - i.top - t.clientTop];
    }
  }
  return [e.pageX, e.pageY];
}
var H = Math.PI,
  _t = 2 * H,
  U = 1e-6,
  vt = _t - U;
function yt(e) {
  this._ += e[0];
  for (let t = 1, n = e.length; t < n; ++t) this._ += arguments[t] + e[t];
}
function bt(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw Error(`invalid digits: ${e}`);
  if (t > 15) return yt;
  let n = 10 ** t;
  return function (e) {
    this._ += e[0];
    for (let t = 1, r = e.length; t < r; ++t) this._ += Math.round(arguments[t] * n) / n + e[t];
  };
}
function xt(e, t, n, r) {
  return e === n && t === r;
}
function St(e) {
  let t = Math.floor(e);
  if (!(t <= 15)) return xt;
  let n = 10 ** t,
    r = function (e) {
      return Math.round(e * n);
    };
  return function (e, t, n, i) {
    return r(e) === r(n) && r(t) === r(i);
  };
}
var Ct = class {
  constructor(e) {
    ((this._x0 = this._y0 = this._x1 = this._y1 = null),
      (this._ = ``),
      (this._append = e == null ? yt : bt(e)),
      (this._equal = e == null ? xt : St(e)));
  }
  moveTo(e, t) {
    this._append`M${(this._x0 = this._x1 = +e)},${(this._y0 = this._y1 = +t)}`;
  }
  closePath() {
    this._x1 !== null && ((this._x1 = this._x0), (this._y1 = this._y0), this._append`Z`);
  }
  lineTo(e, t) {
    this._append`L${(this._x1 = +e)},${(this._y1 = +t)}`;
  }
  quadraticCurveTo(e, t, n, r) {
    this._append`Q${+e},${+t},${(this._x1 = +n)},${(this._y1 = +r)}`;
  }
  bezierCurveTo(e, t, n, r, i, a) {
    this._append`C${+e},${+t},${+n},${+r},${(this._x1 = +i)},${(this._y1 = +a)}`;
  }
  arcTo(e, t, n, r, i) {
    if (((e = +e), (t = +t), (n = +n), (r = +r), (i = +i), i < 0))
      throw Error(`negative radius: ${i}`);
    let a = this._x1,
      o = this._y1,
      s = n - e,
      c = r - t,
      l = a - e,
      u = o - t,
      d = l * l + u * u;
    if (this._x1 === null) this._append`M${(this._x1 = e)},${(this._y1 = t)}`;
    else if (d > U) {
      if (!(Math.abs(u * s - c * l) > U) || !i) this._append`L${(this._x1 = e)},${(this._y1 = t)}`;
      else {
        let f = n - a,
          p = r - o,
          m = s * s + c * c,
          h = f * f + p * p,
          g = Math.sqrt(m),
          _ = Math.sqrt(d),
          v = i * Math.tan((H - Math.acos((m + d - h) / (2 * g * _))) / 2),
          y = v / _,
          b = v / g;
        (Math.abs(y - 1) > U && this._append`L${e + y * l},${t + y * u}`,
          this
            ._append`A${i},${i},0,0,${+(u * f > l * p)},${(this._x1 = e + b * s)},${(this._y1 = t + b * c)}`);
      }
    }
  }
  arc(e, t, n, r, i, a) {
    if (((e = +e), (t = +t), (n = +n), (a = !!a), n < 0)) throw Error(`negative radius: ${n}`);
    let o = n * Math.cos(r),
      s = n * Math.sin(r),
      c = e + o,
      l = t + s,
      u = 1 ^ a,
      d = a ? r - i : i - r;
    if (
      (this._x1 === null
        ? this._append`M${c},${l}`
        : (Math.abs(this._x1 - c) > U || Math.abs(this._y1 - l) > U) && this._append`L${c},${l}`,
      n)
    ) {
      if ((d < 0 && (d = (d % _t) + _t), d > vt))
        this
          ._append`A${n},${n},0,1,${u},${e - o},${t - s}A${n},${n},0,1,${u},${(this._x1 = c)},${(this._y1 = l)}`;
      else if (d > U) {
        let a = e + n * Math.cos(i),
          o = t + n * Math.sin(i);
        if (d >= H && this._equal(c, l, a, o)) {
          d /= 2;
          let i = r + d;
          this
            ._append`A${n},${n},0,${+(d >= H)},${u},${e + n * Math.cos(i)},${t + n * Math.sin(i)}`;
        }
        this._append`A${n},${n},0,${+(d >= H)},${u},${(this._x1 = a)},${(this._y1 = o)}`;
      }
    }
  }
  rect(e, t, n, r) {
    this
      ._append`M${(this._x0 = this._x1 = +e)},${(this._y0 = this._y1 = +t)}h${(n = +n)}v${+r}h${-n}Z`;
  }
  toString() {
    return this._;
  }
};
Ct.prototype;
function W(e) {
  return function () {
    return e;
  };
}
var wt = Math.abs,
  G = Math.atan2,
  K = Math.cos,
  Tt = Math.max,
  Et = Math.min,
  q = Math.sin,
  J = Math.sqrt,
  Y = 1e-12,
  X = Math.PI,
  Dt = X / 2,
  Z = 2 * X;
function Ot(e) {
  return e > 1 ? 0 : e < -1 ? X : Math.acos(e);
}
function kt(e) {
  return e >= 1 ? Dt : e <= -1 ? -Dt : Math.asin(e);
}
function At(e) {
  let t = 3;
  return (
    (e.digits = function (n) {
      if (!arguments.length) return t;
      if (n == null) t = null;
      else {
        let e = Math.floor(n);
        if (!(e >= 0)) throw RangeError(`invalid digits: ${n}`);
        t = e;
      }
      return e;
    }),
    () => new Ct(t)
  );
}
function jt(e) {
  return e.innerRadius;
}
function Mt(e) {
  return e.outerRadius;
}
function Nt(e) {
  return e.startAngle;
}
function Pt(e) {
  return e.endAngle;
}
function Ft(e) {
  return e && e.padAngle;
}
function It(e, t, n, r, i, a, o, s) {
  var c = n - e,
    l = r - t,
    u = o - i,
    d = s - a,
    f = d * c - u * l;
  if (!(f * f < Y)) return ((f = (u * (t - a) - d * (e - i)) / f), [e + f * c, t + f * l]);
}
function Q(e, t, n, r, i, a, o) {
  var s = e - n,
    c = t - r,
    l = (o ? a : -a) / J(s * s + c * c),
    u = l * c,
    d = -l * s,
    f = e + u,
    p = t + d,
    m = n + u,
    h = r + d,
    g = (f + m) / 2,
    _ = (p + h) / 2,
    v = m - f,
    y = h - p,
    b = v * v + y * y,
    x = i - a,
    S = f * h - m * p,
    C = (y < 0 ? -1 : 1) * J(Tt(0, x * x * b - S * S)),
    w = (S * y - v * C) / b,
    T = (-S * v - y * C) / b,
    E = (S * y + v * C) / b,
    D = (-S * v + y * C) / b,
    O = w - g,
    k = T - _,
    A = E - g,
    j = D - _;
  return (
    O * O + k * k > A * A + j * j && ((w = E), (T = D)),
    { cx: w, cy: T, x01: -u, y01: -d, x11: w * (i / x - 1), y11: T * (i / x - 1) }
  );
}
function Lt() {
  var e = jt,
    t = Mt,
    n = W(0),
    r = null,
    i = Nt,
    a = Pt,
    o = Ft,
    s = null,
    c = At(l);
  function l() {
    var l,
      u,
      d = +e.apply(this, arguments),
      f = +t.apply(this, arguments),
      p = i.apply(this, arguments) - Dt,
      m = a.apply(this, arguments) - Dt,
      h = wt(m - p),
      g = m > p;
    if (((s ||= l = c()), f < d && ((u = f), (f = d), (d = u)), !(f > Y))) s.moveTo(0, 0);
    else if (h > Z - Y)
      (s.moveTo(f * K(p), f * q(p)),
        s.arc(0, 0, f, p, m, !g),
        d > Y && (s.moveTo(d * K(m), d * q(m)), s.arc(0, 0, d, m, p, g)));
    else {
      var _ = p,
        v = m,
        y = p,
        b = m,
        x = h,
        S = h,
        C = o.apply(this, arguments) / 2,
        w = C > Y && (r ? +r.apply(this, arguments) : J(d * d + f * f)),
        T = Et(wt(f - d) / 2, +n.apply(this, arguments)),
        E = T,
        D = T,
        O,
        k;
      if (w > Y) {
        var A = kt((w / d) * q(C)),
          j = kt((w / f) * q(C));
        ((x -= A * 2) > Y
          ? ((A *= g ? 1 : -1), (y += A), (b -= A))
          : ((x = 0), (y = b = (p + m) / 2)),
          (S -= j * 2) > Y
            ? ((j *= g ? 1 : -1), (_ += j), (v -= j))
            : ((S = 0), (_ = v = (p + m) / 2)));
      }
      var M = f * K(_),
        N = f * q(_),
        P = d * K(b),
        F = d * q(b);
      if (T > Y) {
        var I = f * K(v),
          L = f * q(v),
          ee = d * K(y),
          te = d * q(y),
          R;
        if (h < X) {
          if ((R = It(M, N, ee, te, I, L, P, F))) {
            var ne = M - R[0],
              z = N - R[1],
              B = I - R[0],
              re = L - R[1],
              ie = 1 / q(Ot((ne * B + z * re) / (J(ne * ne + z * z) * J(B * B + re * re))) / 2),
              ae = J(R[0] * R[0] + R[1] * R[1]);
            ((E = Et(T, (d - ae) / (ie - 1))), (D = Et(T, (f - ae) / (ie + 1))));
          } else E = D = 0;
        }
      }
      (S > Y
        ? D > Y
          ? ((O = Q(ee, te, M, N, f, D, g)),
            (k = Q(I, L, P, F, f, D, g)),
            s.moveTo(O.cx + O.x01, O.cy + O.y01),
            D < T
              ? s.arc(O.cx, O.cy, D, G(O.y01, O.x01), G(k.y01, k.x01), !g)
              : (s.arc(O.cx, O.cy, D, G(O.y01, O.x01), G(O.y11, O.x11), !g),
                s.arc(0, 0, f, G(O.cy + O.y11, O.cx + O.x11), G(k.cy + k.y11, k.cx + k.x11), !g),
                s.arc(k.cx, k.cy, D, G(k.y11, k.x11), G(k.y01, k.x01), !g)))
          : (s.moveTo(M, N), s.arc(0, 0, f, _, v, !g))
        : s.moveTo(M, N),
        !(d > Y) || !(x > Y)
          ? s.lineTo(P, F)
          : E > Y
            ? ((O = Q(P, F, I, L, d, -E, g)),
              (k = Q(M, N, ee, te, d, -E, g)),
              s.lineTo(O.cx + O.x01, O.cy + O.y01),
              E < T
                ? s.arc(O.cx, O.cy, E, G(O.y01, O.x01), G(k.y01, k.x01), !g)
                : (s.arc(O.cx, O.cy, E, G(O.y01, O.x01), G(O.y11, O.x11), !g),
                  s.arc(0, 0, d, G(O.cy + O.y11, O.cx + O.x11), G(k.cy + k.y11, k.cx + k.x11), g),
                  s.arc(k.cx, k.cy, E, G(k.y11, k.x11), G(k.y01, k.x01), !g)))
            : s.arc(0, 0, d, b, y, g));
    }
    if ((s.closePath(), l)) return ((s = null), l + `` || null);
  }
  return (
    (l.centroid = function () {
      var n = (+e.apply(this, arguments) + +t.apply(this, arguments)) / 2,
        r = (+i.apply(this, arguments) + +a.apply(this, arguments)) / 2 - X / 2;
      return [K(r) * n, q(r) * n];
    }),
    (l.innerRadius = function (t) {
      return arguments.length ? ((e = typeof t == `function` ? t : W(+t)), l) : e;
    }),
    (l.outerRadius = function (e) {
      return arguments.length ? ((t = typeof e == `function` ? e : W(+e)), l) : t;
    }),
    (l.cornerRadius = function (e) {
      return arguments.length ? ((n = typeof e == `function` ? e : W(+e)), l) : n;
    }),
    (l.padRadius = function (e) {
      return arguments.length
        ? ((r = e == null ? null : typeof e == `function` ? e : W(+e)), l)
        : r;
    }),
    (l.startAngle = function (e) {
      return arguments.length ? ((i = typeof e == `function` ? e : W(+e)), l) : i;
    }),
    (l.endAngle = function (e) {
      return arguments.length ? ((a = typeof e == `function` ? e : W(+e)), l) : a;
    }),
    (l.padAngle = function (e) {
      return arguments.length ? ((o = typeof e == `function` ? e : W(+e)), l) : o;
    }),
    (l.context = function (e) {
      return arguments.length ? ((s = e ?? null), l) : s;
    }),
    l
  );
}
var Rt = Array.prototype.slice;
function zt(e) {
  return typeof e == `object` && `length` in e ? e : Array.from(e);
}
function Bt(e) {
  this._context = e;
}
Bt.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    this._point = 0;
  },
  lineEnd: function () {
    ((this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
        break;
      case 1:
        this._point = 2;
      default:
        this._context.lineTo(e, t);
    }
  },
};
function Vt(e) {
  return new Bt(e);
}
function Ht(e) {
  return e[0];
}
function Ut(e) {
  return e[1];
}
function Wt(e, t) {
  var n = W(!0),
    r = null,
    i = Vt,
    a = null,
    o = At(s);
  ((e = typeof e == `function` ? e : e === void 0 ? Ht : W(e)),
    (t = typeof t == `function` ? t : t === void 0 ? Ut : W(t)));
  function s(s) {
    var c,
      l = (s = zt(s)).length,
      u,
      d = !1,
      f;
    for (r ?? (a = i((f = o()))), c = 0; c <= l; ++c)
      (!(c < l && n((u = s[c]), c, s)) === d && ((d = !d) ? a.lineStart() : a.lineEnd()),
        d && a.point(+e(u, c, s), +t(u, c, s)));
    if (f) return ((a = null), f + `` || null);
  }
  return (
    (s.x = function (t) {
      return arguments.length ? ((e = typeof t == `function` ? t : W(+t)), s) : e;
    }),
    (s.y = function (e) {
      return arguments.length ? ((t = typeof e == `function` ? e : W(+e)), s) : t;
    }),
    (s.defined = function (e) {
      return arguments.length ? ((n = typeof e == `function` ? e : W(!!e)), s) : n;
    }),
    (s.curve = function (e) {
      return arguments.length ? ((i = e), r != null && (a = i(r)), s) : i;
    }),
    (s.context = function (e) {
      return arguments.length ? (e == null ? (r = a = null) : (a = i((r = e))), s) : r;
    }),
    s
  );
}
function Gt(e, t) {
  return t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function Kt(e) {
  return e;
}
function qt() {
  var e = Kt,
    t = Gt,
    n = null,
    r = W(0),
    i = W(Z),
    a = W(0);
  function o(o) {
    var s,
      c = (o = zt(o)).length,
      l,
      u,
      d = 0,
      f = Array(c),
      p = Array(c),
      m = +r.apply(this, arguments),
      h = Math.min(Z, Math.max(-Z, i.apply(this, arguments) - m)),
      g,
      _ = Math.min(Math.abs(h) / c, a.apply(this, arguments)),
      v = _ * (h < 0 ? -1 : 1),
      y;
    for (s = 0; s < c; ++s) (y = p[(f[s] = s)] = +e(o[s], s, o)) > 0 && (d += y);
    for (
      t == null
        ? n != null &&
          f.sort(function (e, t) {
            return n(o[e], o[t]);
          })
        : f.sort(function (e, n) {
            return t(p[e], p[n]);
          }),
        s = 0,
        u = d ? (h - c * v) / d : 0;
      s < c;
      ++s, m = g
    )
      ((l = f[s]),
        (y = p[l]),
        (g = m + (y > 0 ? y * u : 0) + v),
        (p[l] = { data: o[l], index: s, value: y, startAngle: m, endAngle: g, padAngle: _ }));
    return p;
  }
  return (
    (o.value = function (t) {
      return arguments.length ? ((e = typeof t == `function` ? t : W(+t)), o) : e;
    }),
    (o.sortValues = function (e) {
      return arguments.length ? ((t = e), (n = null), o) : t;
    }),
    (o.sort = function (e) {
      return arguments.length ? ((n = e), (t = null), o) : n;
    }),
    (o.startAngle = function (e) {
      return arguments.length ? ((r = typeof e == `function` ? e : W(+e)), o) : r;
    }),
    (o.endAngle = function (e) {
      return arguments.length ? ((i = typeof e == `function` ? e : W(+e)), o) : i;
    }),
    (o.padAngle = function (e) {
      return arguments.length ? ((a = typeof e == `function` ? e : W(+e)), o) : a;
    }),
    o
  );
}
Yt(Vt);
function Jt(e) {
  this._curve = e;
}
Jt.prototype = {
  areaStart: function () {
    this._curve.areaStart();
  },
  areaEnd: function () {
    this._curve.areaEnd();
  },
  lineStart: function () {
    this._curve.lineStart();
  },
  lineEnd: function () {
    this._curve.lineEnd();
  },
  point: function (e, t) {
    this._curve.point(t * Math.sin(e), t * -Math.cos(e));
  },
};
function Yt(e) {
  function t(t) {
    return new Jt(e(t));
  }
  return ((t._curve = e), t);
}
var Xt = class {
  constructor(e, t) {
    ((this._context = e), (this._x = t));
  }
  areaStart() {
    this._line = 0;
  }
  areaEnd() {
    this._line = NaN;
  }
  lineStart() {
    this._point = 0;
  }
  lineEnd() {
    ((this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      (this._line = 1 - this._line));
  }
  point(e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
        break;
      case 1:
        this._point = 2;
      default:
        this._x
          ? this._context.bezierCurveTo(
              (this._x0 = (this._x0 + e) / 2),
              this._y0,
              this._x0,
              t,
              e,
              t,
            )
          : this._context.bezierCurveTo(
              this._x0,
              (this._y0 = (this._y0 + t) / 2),
              e,
              this._y0,
              e,
              t,
            );
    }
    ((this._x0 = e), (this._y0 = t));
  }
};
function Zt(e) {
  return new Xt(e, !0);
}
function Qt(e) {
  return new Xt(e, !1);
}
function $t(e) {
  return e.source;
}
function en(e) {
  return e.target;
}
function tn(e) {
  let t = $t,
    n = en,
    r = Ht,
    i = Ut,
    a = null,
    o = null,
    s = At(c);
  function c() {
    let c,
      l = Rt.call(arguments),
      u = t.apply(this, l),
      d = n.apply(this, l);
    if (
      (a ?? (o = e((c = s()))),
      o.lineStart(),
      (l[0] = u),
      o.point(+r.apply(this, l), +i.apply(this, l)),
      (l[0] = d),
      o.point(+r.apply(this, l), +i.apply(this, l)),
      o.lineEnd(),
      c)
    )
      return ((o = null), c + `` || null);
  }
  return (
    (c.source = function (e) {
      return arguments.length ? ((t = e), c) : t;
    }),
    (c.target = function (e) {
      return arguments.length ? ((n = e), c) : n;
    }),
    (c.x = function (e) {
      return arguments.length ? ((r = typeof e == `function` ? e : W(+e)), c) : r;
    }),
    (c.y = function (e) {
      return arguments.length ? ((i = typeof e == `function` ? e : W(+e)), c) : i;
    }),
    (c.context = function (t) {
      return arguments.length ? (t == null ? (a = o = null) : (o = e((a = t))), c) : a;
    }),
    c
  );
}
function nn() {
  return tn(Zt);
}
(J(3), J(1 / 3) * 2);
var rn = q(X / 10) / q((7 * X) / 10);
(q(Z / 10) * rn, -K(Z / 10) * rn, J(3), J(3), J(3) / 2, (1 / J(12) / 2 + 1) * 3);
function $() {}
function an(e, t, n) {
  e._context.bezierCurveTo(
    (2 * e._x0 + e._x1) / 3,
    (2 * e._y0 + e._y1) / 3,
    (e._x0 + 2 * e._x1) / 3,
    (e._y0 + 2 * e._y1) / 3,
    (e._x0 + 4 * e._x1 + t) / 6,
    (e._y0 + 4 * e._y1 + n) / 6,
  );
}
function on(e) {
  this._context = e;
}
on.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._y0 = this._y1 = NaN), (this._point = 0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 3:
        an(this, this._x1, this._y1);
      case 2:
        this._context.lineTo(this._x1, this._y1);
    }
    ((this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        ((this._point = 3),
          this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6));
      default:
        an(this, e, t);
    }
    ((this._x0 = this._x1), (this._x1 = e), (this._y0 = this._y1), (this._y1 = t));
  },
};
function sn(e) {
  return new on(e);
}
function cn(e) {
  this._context = e;
}
cn.prototype = {
  areaStart: $,
  areaEnd: $,
  lineStart: function () {
    ((this._x0 =
      this._x1 =
      this._x2 =
      this._x3 =
      this._x4 =
      this._y0 =
      this._y1 =
      this._y2 =
      this._y3 =
      this._y4 =
        NaN),
      (this._point = 0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 1:
        (this._context.moveTo(this._x2, this._y2), this._context.closePath());
        break;
      case 2:
        (this._context.moveTo((this._x2 + 2 * this._x3) / 3, (this._y2 + 2 * this._y3) / 3),
          this._context.lineTo((this._x3 + 2 * this._x2) / 3, (this._y3 + 2 * this._y2) / 3),
          this._context.closePath());
        break;
      case 3:
        (this.point(this._x2, this._y2),
          this.point(this._x3, this._y3),
          this.point(this._x4, this._y4));
    }
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), (this._x2 = e), (this._y2 = t));
        break;
      case 1:
        ((this._point = 2), (this._x3 = e), (this._y3 = t));
        break;
      case 2:
        ((this._point = 3),
          (this._x4 = e),
          (this._y4 = t),
          this._context.moveTo(
            (this._x0 + 4 * this._x1 + e) / 6,
            (this._y0 + 4 * this._y1 + t) / 6,
          ));
        break;
      default:
        an(this, e, t);
    }
    ((this._x0 = this._x1), (this._x1 = e), (this._y0 = this._y1), (this._y1 = t));
  },
};
function ln(e) {
  return new cn(e);
}
function un(e) {
  this._context = e;
}
un.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._y0 = this._y1 = NaN), (this._point = 0));
  },
  lineEnd: function () {
    ((this._line || (this._line !== 0 && this._point === 3)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
        var n = (this._x0 + 4 * this._x1 + e) / 6,
          r = (this._y0 + 4 * this._y1 + t) / 6;
        this._line ? this._context.lineTo(n, r) : this._context.moveTo(n, r);
        break;
      case 3:
        this._point = 4;
      default:
        an(this, e, t);
    }
    ((this._x0 = this._x1), (this._x1 = e), (this._y0 = this._y1), (this._y1 = t));
  },
};
function dn(e) {
  return new un(e);
}
function fn(e, t) {
  ((this._basis = new on(e)), (this._beta = t));
}
fn.prototype = {
  lineStart: function () {
    ((this._x = []), (this._y = []), this._basis.lineStart());
  },
  lineEnd: function () {
    var e = this._x,
      t = this._y,
      n = e.length - 1;
    if (n > 0)
      for (var r = e[0], i = t[0], a = e[n] - r, o = t[n] - i, s = -1, c; ++s <= n; )
        ((c = s / n),
          this._basis.point(
            this._beta * e[s] + (1 - this._beta) * (r + c * a),
            this._beta * t[s] + (1 - this._beta) * (i + c * o),
          ));
    ((this._x = this._y = null), this._basis.lineEnd());
  },
  point: function (e, t) {
    (this._x.push(+e), this._y.push(+t));
  },
};
var pn = (function e(t) {
  function n(e) {
    return t === 1 ? new on(e) : new fn(e, t);
  }
  return (
    (n.beta = function (t) {
      return e(+t);
    }),
    n
  );
})(0.85);
function mn(e, t, n) {
  e._context.bezierCurveTo(
    e._x1 + e._k * (e._x2 - e._x0),
    e._y1 + e._k * (e._y2 - e._y0),
    e._x2 + e._k * (e._x1 - t),
    e._y2 + e._k * (e._y1 - n),
    e._x2,
    e._y2,
  );
}
function hn(e, t) {
  ((this._context = e), (this._k = (1 - t) / 6));
}
hn.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN), (this._point = 0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        mn(this, this._x1, this._y1);
    }
    ((this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
        break;
      case 1:
        ((this._point = 2), (this._x1 = e), (this._y1 = t));
        break;
      case 2:
        this._point = 3;
      default:
        mn(this, e, t);
    }
    ((this._x0 = this._x1),
      (this._x1 = this._x2),
      (this._x2 = e),
      (this._y0 = this._y1),
      (this._y1 = this._y2),
      (this._y2 = t));
  },
};
var gn = (function e(t) {
  function n(e) {
    return new hn(e, t);
  }
  return (
    (n.tension = function (t) {
      return e(+t);
    }),
    n
  );
})(0);
function _n(e, t) {
  ((this._context = e), (this._k = (1 - t) / 6));
}
_n.prototype = {
  areaStart: $,
  areaEnd: $,
  lineStart: function () {
    ((this._x0 =
      this._x1 =
      this._x2 =
      this._x3 =
      this._x4 =
      this._x5 =
      this._y0 =
      this._y1 =
      this._y2 =
      this._y3 =
      this._y4 =
      this._y5 =
        NaN),
      (this._point = 0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 1:
        (this._context.moveTo(this._x3, this._y3), this._context.closePath());
        break;
      case 2:
        (this._context.lineTo(this._x3, this._y3), this._context.closePath());
        break;
      case 3:
        (this.point(this._x3, this._y3),
          this.point(this._x4, this._y4),
          this.point(this._x5, this._y5));
    }
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), (this._x3 = e), (this._y3 = t));
        break;
      case 1:
        ((this._point = 2), this._context.moveTo((this._x4 = e), (this._y4 = t)));
        break;
      case 2:
        ((this._point = 3), (this._x5 = e), (this._y5 = t));
        break;
      default:
        mn(this, e, t);
    }
    ((this._x0 = this._x1),
      (this._x1 = this._x2),
      (this._x2 = e),
      (this._y0 = this._y1),
      (this._y1 = this._y2),
      (this._y2 = t));
  },
};
var vn = (function e(t) {
  function n(e) {
    return new _n(e, t);
  }
  return (
    (n.tension = function (t) {
      return e(+t);
    }),
    n
  );
})(0);
function yn(e, t) {
  ((this._context = e), (this._k = (1 - t) / 6));
}
yn.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN), (this._point = 0));
  },
  lineEnd: function () {
    ((this._line || (this._line !== 0 && this._point === 3)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        ((this._point = 3),
          this._line
            ? this._context.lineTo(this._x2, this._y2)
            : this._context.moveTo(this._x2, this._y2));
        break;
      case 3:
        this._point = 4;
      default:
        mn(this, e, t);
    }
    ((this._x0 = this._x1),
      (this._x1 = this._x2),
      (this._x2 = e),
      (this._y0 = this._y1),
      (this._y1 = this._y2),
      (this._y2 = t));
  },
};
var bn = (function e(t) {
  function n(e) {
    return new yn(e, t);
  }
  return (
    (n.tension = function (t) {
      return e(+t);
    }),
    n
  );
})(0);
function xn(e, t, n) {
  var r = e._x1,
    i = e._y1,
    a = e._x2,
    o = e._y2;
  if (e._l01_a > Y) {
    var s = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a,
      c = 3 * e._l01_a * (e._l01_a + e._l12_a);
    ((r = (r * s - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / c),
      (i = (i * s - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / c));
  }
  if (e._l23_a > Y) {
    var l = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a,
      u = 3 * e._l23_a * (e._l23_a + e._l12_a);
    ((a = (a * l + e._x1 * e._l23_2a - t * e._l12_2a) / u),
      (o = (o * l + e._y1 * e._l23_2a - n * e._l12_2a) / u));
  }
  e._context.bezierCurveTo(r, i, a, o, e._x2, e._y2);
}
function Sn(e, t) {
  ((this._context = e), (this._alpha = t));
}
Sn.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN),
      (this._l01_a =
        this._l12_a =
        this._l23_a =
        this._l01_2a =
        this._l12_2a =
        this._l23_2a =
        this._point =
          0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        this.point(this._x2, this._y2);
    }
    ((this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    if (((e = +e), (t = +t), this._point)) {
      var n = this._x2 - e,
        r = this._y2 - t;
      this._l23_a = Math.sqrt((this._l23_2a = (n * n + r * r) ** +this._alpha));
    }
    switch (this._point) {
      case 0:
        ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
      default:
        xn(this, e, t);
    }
    ((this._l01_a = this._l12_a),
      (this._l12_a = this._l23_a),
      (this._l01_2a = this._l12_2a),
      (this._l12_2a = this._l23_2a),
      (this._x0 = this._x1),
      (this._x1 = this._x2),
      (this._x2 = e),
      (this._y0 = this._y1),
      (this._y1 = this._y2),
      (this._y2 = t));
  },
};
var Cn = (function e(t) {
  function n(e) {
    return t ? new Sn(e, t) : new hn(e, 0);
  }
  return (
    (n.alpha = function (t) {
      return e(+t);
    }),
    n
  );
})(0.5);
function wn(e, t) {
  ((this._context = e), (this._alpha = t));
}
wn.prototype = {
  areaStart: $,
  areaEnd: $,
  lineStart: function () {
    ((this._x0 =
      this._x1 =
      this._x2 =
      this._x3 =
      this._x4 =
      this._x5 =
      this._y0 =
      this._y1 =
      this._y2 =
      this._y3 =
      this._y4 =
      this._y5 =
        NaN),
      (this._l01_a =
        this._l12_a =
        this._l23_a =
        this._l01_2a =
        this._l12_2a =
        this._l23_2a =
        this._point =
          0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 1:
        (this._context.moveTo(this._x3, this._y3), this._context.closePath());
        break;
      case 2:
        (this._context.lineTo(this._x3, this._y3), this._context.closePath());
        break;
      case 3:
        (this.point(this._x3, this._y3),
          this.point(this._x4, this._y4),
          this.point(this._x5, this._y5));
    }
  },
  point: function (e, t) {
    if (((e = +e), (t = +t), this._point)) {
      var n = this._x2 - e,
        r = this._y2 - t;
      this._l23_a = Math.sqrt((this._l23_2a = (n * n + r * r) ** +this._alpha));
    }
    switch (this._point) {
      case 0:
        ((this._point = 1), (this._x3 = e), (this._y3 = t));
        break;
      case 1:
        ((this._point = 2), this._context.moveTo((this._x4 = e), (this._y4 = t)));
        break;
      case 2:
        ((this._point = 3), (this._x5 = e), (this._y5 = t));
        break;
      default:
        xn(this, e, t);
    }
    ((this._l01_a = this._l12_a),
      (this._l12_a = this._l23_a),
      (this._l01_2a = this._l12_2a),
      (this._l12_2a = this._l23_2a),
      (this._x0 = this._x1),
      (this._x1 = this._x2),
      (this._x2 = e),
      (this._y0 = this._y1),
      (this._y1 = this._y2),
      (this._y2 = t));
  },
};
var Tn = (function e(t) {
  function n(e) {
    return t ? new wn(e, t) : new _n(e, 0);
  }
  return (
    (n.alpha = function (t) {
      return e(+t);
    }),
    n
  );
})(0.5);
function En(e, t) {
  ((this._context = e), (this._alpha = t));
}
En.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN),
      (this._l01_a =
        this._l12_a =
        this._l23_a =
        this._l01_2a =
        this._l12_2a =
        this._l23_2a =
        this._point =
          0));
  },
  lineEnd: function () {
    ((this._line || (this._line !== 0 && this._point === 3)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    if (((e = +e), (t = +t), this._point)) {
      var n = this._x2 - e,
        r = this._y2 - t;
      this._l23_a = Math.sqrt((this._l23_2a = (n * n + r * r) ** +this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        ((this._point = 3),
          this._line
            ? this._context.lineTo(this._x2, this._y2)
            : this._context.moveTo(this._x2, this._y2));
        break;
      case 3:
        this._point = 4;
      default:
        xn(this, e, t);
    }
    ((this._l01_a = this._l12_a),
      (this._l12_a = this._l23_a),
      (this._l01_2a = this._l12_2a),
      (this._l12_2a = this._l23_2a),
      (this._x0 = this._x1),
      (this._x1 = this._x2),
      (this._x2 = e),
      (this._y0 = this._y1),
      (this._y1 = this._y2),
      (this._y2 = t));
  },
};
var Dn = (function e(t) {
  function n(e) {
    return t ? new En(e, t) : new yn(e, 0);
  }
  return (
    (n.alpha = function (t) {
      return e(+t);
    }),
    n
  );
})(0.5);
function On(e) {
  this._context = e;
}
On.prototype = {
  areaStart: $,
  areaEnd: $,
  lineStart: function () {
    this._point = 0;
  },
  lineEnd: function () {
    this._point && this._context.closePath();
  },
  point: function (e, t) {
    ((e = +e),
      (t = +t),
      this._point ? this._context.lineTo(e, t) : ((this._point = 1), this._context.moveTo(e, t)));
  },
};
function kn(e) {
  return new On(e);
}
function An(e) {
  return e < 0 ? -1 : 1;
}
function jn(e, t, n) {
  var r = e._x1 - e._x0,
    i = t - e._x1,
    a = (e._y1 - e._y0) / (r || (i < 0 && -0)),
    o = (n - e._y1) / (i || (r < 0 && -0)),
    s = (a * i + o * r) / (r + i);
  return (An(a) + An(o)) * Math.min(Math.abs(a), Math.abs(o), 0.5 * Math.abs(s)) || 0;
}
function Mn(e, t) {
  var n = e._x1 - e._x0;
  return n ? ((3 * (e._y1 - e._y0)) / n - t) / 2 : t;
}
function Nn(e, t, n) {
  var r = e._x0,
    i = e._y0,
    a = e._x1,
    o = e._y1,
    s = (a - r) / 3;
  e._context.bezierCurveTo(r + s, i + s * t, a - s, o - s * n, a, o);
}
function Pn(e) {
  this._context = e;
}
Pn.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN), (this._point = 0));
  },
  lineEnd: function () {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
      case 3:
        Nn(this, this._t0, Mn(this, this._t0));
    }
    ((this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      (this._line = 1 - this._line));
  },
  point: function (e, t) {
    var n = NaN;
    if (((e = +e), (t = +t), e !== this._x1 || t !== this._y1)) {
      switch (this._point) {
        case 0:
          ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          ((this._point = 3), Nn(this, Mn(this, (n = jn(this, e, t))), n));
          break;
        default:
          Nn(this, this._t0, (n = jn(this, e, t)));
      }
      ((this._x0 = this._x1),
        (this._x1 = e),
        (this._y0 = this._y1),
        (this._y1 = t),
        (this._t0 = n));
    }
  },
};
function Fn(e) {
  this._context = new In(e);
}
(Fn.prototype = Object.create(Pn.prototype)).point = function (e, t) {
  Pn.prototype.point.call(this, t, e);
};
function In(e) {
  this._context = e;
}
In.prototype = {
  moveTo: function (e, t) {
    this._context.moveTo(t, e);
  },
  closePath: function () {
    this._context.closePath();
  },
  lineTo: function (e, t) {
    this._context.lineTo(t, e);
  },
  bezierCurveTo: function (e, t, n, r, i, a) {
    this._context.bezierCurveTo(t, e, r, n, a, i);
  },
};
function Ln(e) {
  return new Pn(e);
}
function Rn(e) {
  return new Fn(e);
}
function zn(e) {
  this._context = e;
}
zn.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x = []), (this._y = []));
  },
  lineEnd: function () {
    var e = this._x,
      t = this._y,
      n = e.length;
    if (n) {
      if (
        (this._line ? this._context.lineTo(e[0], t[0]) : this._context.moveTo(e[0], t[0]), n === 2)
      )
        this._context.lineTo(e[1], t[1]);
      else
        for (var r = Bn(e), i = Bn(t), a = 0, o = 1; o < n; ++a, ++o)
          this._context.bezierCurveTo(r[0][a], i[0][a], r[1][a], i[1][a], e[o], t[o]);
    }
    ((this._line || (this._line !== 0 && n === 1)) && this._context.closePath(),
      (this._line = 1 - this._line),
      (this._x = this._y = null));
  },
  point: function (e, t) {
    (this._x.push(+e), this._y.push(+t));
  },
};
function Bn(e) {
  var t,
    n = e.length - 1,
    r,
    i = Array(n),
    a = Array(n),
    o = Array(n);
  for (i[0] = 0, a[0] = 2, o[0] = e[0] + 2 * e[1], t = 1; t < n - 1; ++t)
    ((i[t] = 1), (a[t] = 4), (o[t] = 4 * e[t] + 2 * e[t + 1]));
  for (i[n - 1] = 2, a[n - 1] = 7, o[n - 1] = 8 * e[n - 1] + e[n], t = 1; t < n; ++t)
    ((r = i[t] / a[t - 1]), (a[t] -= r), (o[t] -= r * o[t - 1]));
  for (i[n - 1] = o[n - 1] / a[n - 1], t = n - 2; t >= 0; --t) i[t] = (o[t] - i[t + 1]) / a[t];
  for (a[n - 1] = (e[n] + i[n - 1]) / 2, t = 0; t < n - 1; ++t) a[t] = 2 * e[t + 1] - i[t + 1];
  return [i, a];
}
function Vn(e) {
  return new zn(e);
}
function Hn(e, t) {
  ((this._context = e), (this._t = t));
}
Hn.prototype = {
  areaStart: function () {
    this._line = 0;
  },
  areaEnd: function () {
    this._line = NaN;
  },
  lineStart: function () {
    ((this._x = this._y = NaN), (this._point = 0));
  },
  lineEnd: function () {
    (0 < this._t && this._t < 1 && this._point === 2 && this._context.lineTo(this._x, this._y),
      (this._line || (this._line !== 0 && this._point === 1)) && this._context.closePath(),
      this._line >= 0 && ((this._t = 1 - this._t), (this._line = 1 - this._line)));
  },
  point: function (e, t) {
    switch (((e = +e), (t = +t), this._point)) {
      case 0:
        ((this._point = 1), this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t));
        break;
      case 1:
        this._point = 2;
      default:
        if (this._t <= 0) (this._context.lineTo(this._x, t), this._context.lineTo(e, t));
        else {
          var n = this._x * (1 - this._t) + e * this._t;
          (this._context.lineTo(n, this._y), this._context.lineTo(n, t));
        }
    }
    ((this._x = e), (this._y = t));
  },
};
function Un(e) {
  return new Hn(e, 0.5);
}
function Wn(e) {
  return new Hn(e, 0);
}
function Gn(e) {
  return new Hn(e, 1);
}
export {
  s as A,
  Gn as C,
  gt as D,
  n as E,
  _e as M,
  dt as O,
  Un as S,
  m as T,
  nn as _,
  Zt as a,
  Vn as b,
  gn as c,
  Cn as d,
  Tn as f,
  kn as g,
  Wt as h,
  dn as i,
  d as j,
  lt as k,
  vn as l,
  Vt as m,
  sn as n,
  Qt as o,
  Dn as p,
  ln as r,
  pn as s,
  Lt as t,
  bn as u,
  Ln as v,
  Wn as w,
  qt as x,
  Rn as y,
};
