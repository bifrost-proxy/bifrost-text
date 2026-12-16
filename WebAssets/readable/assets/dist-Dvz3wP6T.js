import { c as e, d as t, l as n, o as r, r as i, s as a, t as o, u as s } from "./dist-D7Lu8IQ6.js";
import {
  C as c,
  D as l,
  M as u,
  N as d,
  O as f,
  P as p,
  S as m,
  T as h,
  k as g,
  r as _,
  w as v,
} from "./d3-scale-BelL31kn.js";
import { n as y } from "./d3-scale-chromatic-DS532vB9.js";
import {
  A as b,
  D as x,
  E as S,
  M as C,
  O as w,
  T,
  _ as E,
  j as ee,
  k as D,
} from "./d3-shape-DNoEUcOv.js";
var O = { value: () => {} };
function k() {
  for (var e = 0, t = arguments.length, n = {}, r; e < t; ++e) {
    if (!(r = arguments[e] + ``) || r in n || /[\s.]/.test(r)) throw Error(`illegal type: ` + r);
    n[r] = [];
  }
  return new A(n);
}
function A(e) {
  this._ = e;
}
function te(e, t) {
  return e
    .trim()
    .split(/^|\s+/)
    .map(function (e) {
      var n = ``,
        r = e.indexOf(`.`);
      if ((r >= 0 && ((n = e.slice(r + 1)), (e = e.slice(0, r))), e && !t.hasOwnProperty(e)))
        throw Error(`unknown type: ` + e);
      return { type: e, name: n };
    });
}
A.prototype = k.prototype = {
  constructor: A,
  on: function (e, t) {
    var n = this._,
      r = te(e + ``, n),
      i,
      a = -1,
      o = r.length;
    if (arguments.length < 2) {
      for (; ++a < o; ) if ((i = (e = r[a]).type) && (i = j(n[i], e.name))) return i;
    } else {
      if (t != null && typeof t != `function`) throw Error(`invalid callback: ` + t);
      for (; ++a < o; )
        if ((i = (e = r[a]).type)) n[i] = ne(n[i], e.name, t);
        else if (t == null) for (i in n) n[i] = ne(n[i], e.name, null);
      return this;
    }
  },
  copy: function () {
    var e = {},
      t = this._;
    for (var n in t) e[n] = t[n].slice();
    return new A(e);
  },
  call: function (e, t) {
    if ((i = arguments.length - 2) > 0)
      for (var n = Array(i), r = 0, i, a; r < i; ++r) n[r] = arguments[r + 2];
    if (!this._.hasOwnProperty(e)) throw Error(`unknown type: ` + e);
    for (a = this._[e], r = 0, i = a.length; r < i; ++r) a[r].value.apply(t, n);
  },
  apply: function (e, t, n) {
    if (!this._.hasOwnProperty(e)) throw Error(`unknown type: ` + e);
    for (var r = this._[e], i = 0, a = r.length; i < a; ++i) r[i].value.apply(t, n);
  },
};
function j(e, t) {
  for (var n = 0, r = e.length, i; n < r; ++n) if ((i = e[n]).name === t) return i.value;
}
function ne(e, t, n) {
  for (var r = 0, i = e.length; r < i; ++r)
    if (e[r].name === t) {
      ((e[r] = O), (e = e.slice(0, r).concat(e.slice(r + 1))));
      break;
    }
  return (n != null && e.push({ name: t, value: n }), e);
}
var re = { capture: !0, passive: !1 };
function ie(e) {
  (e.preventDefault(), e.stopImmediatePropagation());
}
function ae(e) {
  var t = e.document.documentElement,
    n = w(e).on(`dragstart.drag`, ie, re);
  `onselectstart` in t
    ? n.on(`selectstart.drag`, ie, re)
    : ((t.__noselect = t.style.MozUserSelect), (t.style.MozUserSelect = `none`));
}
function oe(e, t) {
  var n = e.document.documentElement,
    r = w(e).on(`dragstart.drag`, null);
  (t &&
    (r.on(`click.drag`, ie, re),
    setTimeout(function () {
      r.on(`click.drag`, null);
    }, 0)),
    `onselectstart` in n
      ? r.on(`selectstart.drag`, null)
      : ((n.style.MozUserSelect = n.__noselect), delete n.__noselect));
}
function se(
  e,
  {
    sourceEvent: t,
    subject: n,
    target: r,
    identifier: i,
    active: a,
    x: o,
    y: s,
    dx: c,
    dy: l,
    dispatch: u,
  },
) {
  Object.defineProperties(this, {
    type: { value: e, enumerable: !0, configurable: !0 },
    sourceEvent: { value: t, enumerable: !0, configurable: !0 },
    subject: { value: n, enumerable: !0, configurable: !0 },
    target: { value: r, enumerable: !0, configurable: !0 },
    identifier: { value: i, enumerable: !0, configurable: !0 },
    active: { value: a, enumerable: !0, configurable: !0 },
    x: { value: o, enumerable: !0, configurable: !0 },
    y: { value: s, enumerable: !0, configurable: !0 },
    dx: { value: c, enumerable: !0, configurable: !0 },
    dy: { value: l, enumerable: !0, configurable: !0 },
    _: { value: u },
  });
}
se.prototype.on = function () {
  var e = this._.on.apply(this._, arguments);
  return e === this._ ? this : e;
};
var M = 0,
  ce = 0,
  le = 0,
  ue = 1e3,
  N,
  P,
  F = 0,
  I = 0,
  L = 0,
  R = typeof performance == `object` && performance.now ? performance : Date,
  de =
    typeof window == `object` && window.requestAnimationFrame
      ? window.requestAnimationFrame.bind(window)
      : function (e) {
          setTimeout(e, 17);
        };
function fe() {
  return (I ||= (de(pe), R.now() + L));
}
function pe() {
  I = 0;
}
function z() {
  this._call = this._time = this._next = null;
}
z.prototype = me.prototype = {
  constructor: z,
  restart: function (e, t, n) {
    if (typeof e != `function`) throw TypeError(`callback is not a function`);
    ((n = (n == null ? fe() : +n) + (t == null ? 0 : +t)),
      !this._next && P !== this && (P ? (P._next = this) : (N = this), (P = this)),
      (this._call = e),
      (this._time = n),
      ye());
  },
  stop: function () {
    this._call && ((this._call = null), (this._time = 1 / 0), ye());
  },
};
function me(e, t, n) {
  var r = new z();
  return (r.restart(e, t, n), r);
}
function he() {
  (fe(), ++M);
  for (var e = N, t; e; ) ((t = I - e._time) >= 0 && e._call.call(void 0, t), (e = e._next));
  --M;
}
function ge() {
  ((I = (F = R.now()) + L), (M = ce = 0));
  try {
    he();
  } finally {
    ((M = 0), ve(), (I = 0));
  }
}
function _e() {
  var e = R.now(),
    t = e - F;
  t > ue && ((L -= t), (F = e));
}
function ve() {
  for (var e, t = N, n, r = 1 / 0; t; )
    t._call
      ? (r > t._time && (r = t._time), (e = t), (t = t._next))
      : ((n = t._next), (t._next = null), (t = e ? (e._next = n) : (N = n)));
  ((P = e), ye(r));
}
function ye(e) {
  M ||
    ((ce &&= clearTimeout(ce)),
    e - I > 24
      ? (e < 1 / 0 && (ce = setTimeout(ge, Math.ceil(e - R.now() - L) + 1)),
        (le &&= clearInterval(le)))
      : ((le ||= ((F = R.now()), setInterval(_e, ue))), (M = 1), de(ge)));
}
function be(e, t, n) {
  var r = new z();
  return (
    (t = t == null ? 0 : +t),
    r.restart(
      (n) => {
        (r.stop(), e(n + t));
      },
      t,
      n,
    ),
    r
  );
}
function xe(e) {
  return ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
}
var Se = 3;
((function e(t) {
  t = +t;
  function n(e) {
    return e ** +t;
  }
  return ((n.exponent = e), n);
})(Se),
  (function e(t) {
    t = +t;
    function n(e) {
      return 1 - (1 - e) ** t;
    }
    return ((n.exponent = e), n);
  })(Se),
  (function e(t) {
    t = +t;
    function n(e) {
      return ((e *= 2) <= 1 ? e ** +t : 2 - (2 - e) ** t) / 2;
    }
    return ((n.exponent = e), n);
  })(Se));
function B(e) {
  return (2 ** (-10 * e) - 0.0009765625) * 1.0009775171065494;
}
var Ce = 4 / 11;
1 / Ce / Ce;
var we = 1.70158;
((function e(t) {
  t = +t;
  function n(e) {
    return (e = +e) * e * (t * (e - 1) + e);
  }
  return ((n.overshoot = e), n);
})(we),
  (function e(t) {
    t = +t;
    function n(e) {
      return --e * e * ((e + 1) * t + e) + 1;
    }
    return ((n.overshoot = e), n);
  })(we),
  (function e(t) {
    t = +t;
    function n(e) {
      return ((e *= 2) < 1 ? e * e * ((t + 1) * e - t) : (e -= 2) * e * ((t + 1) * e + t) + 2) / 2;
    }
    return ((n.overshoot = e), n);
  })(we));
var V = 2 * Math.PI,
  Te = 1,
  Ee = 0.3;
((function e(t, n) {
  var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= V);
  function i(e) {
    return t * B(-(--e)) * Math.sin((r - e) / n);
  }
  return (
    (i.amplitude = function (t) {
      return e(t, n * V);
    }),
    (i.period = function (n) {
      return e(t, n);
    }),
    i
  );
})(Te, Ee),
  (function e(t, n) {
    var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= V);
    function i(e) {
      return 1 - t * B((e = +e)) * Math.sin((e + r) / n);
    }
    return (
      (i.amplitude = function (t) {
        return e(t, n * V);
      }),
      (i.period = function (n) {
        return e(t, n);
      }),
      i
    );
  })(Te, Ee),
  (function e(t, n) {
    var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= V);
    function i(e) {
      return (
        ((e = e * 2 - 1) < 0
          ? t * B(-e) * Math.sin((r - e) / n)
          : 2 - t * B(e) * Math.sin((r + e) / n)) / 2
      );
    }
    return (
      (i.amplitude = function (t) {
        return e(t, n * V);
      }),
      (i.period = function (n) {
        return e(t, n);
      }),
      i
    );
  })(Te, Ee));
var De = k(`start`, `end`, `cancel`, `interrupt`),
  Oe = [],
  ke = 0,
  Ae = 1,
  je = 2,
  H = 3,
  Me = 4,
  Ne = 5,
  U = 6;
function W(e, t, n, r, i, a) {
  var o = e.__transition;
  if (!o) e.__transition = {};
  else if (n in o) return;
  Fe(e, n, {
    name: t,
    index: r,
    group: i,
    on: De,
    tween: Oe,
    time: a.time,
    delay: a.delay,
    duration: a.duration,
    ease: a.ease,
    timer: null,
    state: ke,
  });
}
function Pe(e, t) {
  var n = K(e, t);
  if (n.state > ke) throw Error(`too late; already scheduled`);
  return n;
}
function G(e, t) {
  var n = K(e, t);
  if (n.state > H) throw Error(`too late; already running`);
  return n;
}
function K(e, t) {
  var n = e.__transition;
  if (!n || !(n = n[t])) throw Error(`transition not found`);
  return n;
}
function Fe(e, t, n) {
  var r = e.__transition,
    i;
  ((r[t] = n), (n.timer = me(a, 0, n.time)));
  function a(e) {
    ((n.state = Ae), n.timer.restart(o, n.delay, n.time), n.delay <= e && o(e - n.delay));
  }
  function o(a) {
    var l, u, d, f;
    if (n.state !== Ae) return c();
    for (l in r)
      if (((f = r[l]), f.name === n.name)) {
        if (f.state === H) return be(o);
        f.state === Me
          ? ((f.state = U),
            f.timer.stop(),
            f.on.call(`interrupt`, e, e.__data__, f.index, f.group),
            delete r[l])
          : +l < t &&
            ((f.state = U),
            f.timer.stop(),
            f.on.call(`cancel`, e, e.__data__, f.index, f.group),
            delete r[l]);
      }
    if (
      (be(function () {
        n.state === H && ((n.state = Me), n.timer.restart(s, n.delay, n.time), s(a));
      }),
      (n.state = je),
      n.on.call(`start`, e, e.__data__, n.index, n.group),
      n.state === je)
    ) {
      for (n.state = H, i = Array((d = n.tween.length)), l = 0, u = -1; l < d; ++l)
        (f = n.tween[l].value.call(e, e.__data__, n.index, n.group)) && (i[++u] = f);
      i.length = u + 1;
    }
  }
  function s(t) {
    for (
      var r =
          t < n.duration
            ? n.ease.call(null, t / n.duration)
            : (n.timer.restart(c), (n.state = Ne), 1),
        a = -1,
        o = i.length;
      ++a < o;
    )
      i[a].call(e, r);
    n.state === Ne && (n.on.call(`end`, e, e.__data__, n.index, n.group), c());
  }
  function c() {
    for (var i in ((n.state = U), n.timer.stop(), delete r[t], r)) return;
    delete e.__transition;
  }
}
function q(e, t) {
  var n = e.__transition,
    r,
    i,
    a = !0,
    o;
  if (n) {
    for (o in ((t = t == null ? null : t + ``), n))
      (r = n[o]).name === t
        ? ((i = r.state > je && r.state < Ne),
          (r.state = U),
          r.timer.stop(),
          r.on.call(i ? `interrupt` : `cancel`, e, e.__data__, r.index, r.group),
          delete n[o])
        : (a = !1);
    a && delete e.__transition;
  }
}
function Ie(e, t) {
  var n, r;
  return function () {
    var i = G(this, e),
      a = i.tween;
    if (a !== n) {
      r = n = a;
      for (var o = 0, s = r.length; o < s; ++o)
        if (r[o].name === t) {
          ((r = r.slice()), r.splice(o, 1));
          break;
        }
    }
    i.tween = r;
  };
}
function Le(e, t, n) {
  var r, i;
  if (typeof n != `function`) throw Error();
  return function () {
    var a = G(this, e),
      o = a.tween;
    if (o !== r) {
      i = (r = o).slice();
      for (var s = { name: t, value: n }, c = 0, l = i.length; c < l; ++c)
        if (i[c].name === t) {
          i[c] = s;
          break;
        }
      c === l && i.push(s);
    }
    a.tween = i;
  };
}
function Re(e, t) {
  var n = this._id;
  if (((e += ``), arguments.length < 2)) {
    for (var r = K(this.node(), n).tween, i = 0, a = r.length, o; i < a; ++i)
      if ((o = r[i]).name === e) return o.value;
    return null;
  }
  return this.each((t == null ? Ie : Le)(n, e, t));
}
function ze(e, t, n) {
  var r = e._id;
  return (
    e.each(function () {
      var e = G(this, r);
      (e.value ||= {})[t] = n.apply(this, arguments);
    }),
    function (e) {
      return K(e, r).value[t];
    }
  );
}
function Be(e, t) {
  var n;
  return (typeof t == `number` ? v : t instanceof g ? h : (n = g(t)) ? ((t = n), h) : l)(e, t);
}
function Ve(e) {
  return function () {
    this.removeAttribute(e);
  };
}
function He(e) {
  return function () {
    this.removeAttributeNS(e.space, e.local);
  };
}
function Ue(e, t, n) {
  var r,
    i = n + ``,
    a;
  return function () {
    var o = this.getAttribute(e);
    return o === i ? null : o === r ? a : (a = t((r = o), n));
  };
}
function We(e, t, n) {
  var r,
    i = n + ``,
    a;
  return function () {
    var o = this.getAttributeNS(e.space, e.local);
    return o === i ? null : o === r ? a : (a = t((r = o), n));
  };
}
function Ge(e, t, n) {
  var r, i, a;
  return function () {
    var o,
      s = n(this),
      c;
    return s == null
      ? void this.removeAttribute(e)
      : ((o = this.getAttribute(e)),
        (c = s + ``),
        o === c ? null : o === r && c === i ? a : ((i = c), (a = t((r = o), s))));
  };
}
function Ke(e, t, n) {
  var r, i, a;
  return function () {
    var o,
      s = n(this),
      c;
    return s == null
      ? void this.removeAttributeNS(e.space, e.local)
      : ((o = this.getAttributeNS(e.space, e.local)),
        (c = s + ``),
        o === c ? null : o === r && c === i ? a : ((i = c), (a = t((r = o), s))));
  };
}
function qe(e, t) {
  var n = S(e),
    r = n === `transform` ? c : Be;
  return this.attrTween(
    e,
    typeof t == `function`
      ? (n.local ? Ke : Ge)(n, r, ze(this, `attr.` + e, t))
      : t == null
        ? (n.local ? He : Ve)(n)
        : (n.local ? We : Ue)(n, r, t),
  );
}
function Je(e, t) {
  return function (n) {
    this.setAttribute(e, t.call(this, n));
  };
}
function Ye(e, t) {
  return function (n) {
    this.setAttributeNS(e.space, e.local, t.call(this, n));
  };
}
function Xe(e, t) {
  var n, r;
  function i() {
    var i = t.apply(this, arguments);
    return (i !== r && (n = (r = i) && Ye(e, i)), n);
  }
  return ((i._value = t), i);
}
function Ze(e, t) {
  var n, r;
  function i() {
    var i = t.apply(this, arguments);
    return (i !== r && (n = (r = i) && Je(e, i)), n);
  }
  return ((i._value = t), i);
}
function Qe(e, t) {
  var n = `attr.` + e;
  if (arguments.length < 2) return (n = this.tween(n)) && n._value;
  if (t == null) return this.tween(n, null);
  if (typeof t != `function`) throw Error();
  var r = S(e);
  return this.tween(n, (r.local ? Xe : Ze)(r, t));
}
function $e(e, t) {
  return function () {
    Pe(this, e).delay = +t.apply(this, arguments);
  };
}
function et(e, t) {
  return (
    (t = +t),
    function () {
      Pe(this, e).delay = t;
    }
  );
}
function tt(e) {
  var t = this._id;
  return arguments.length
    ? this.each((typeof e == `function` ? $e : et)(t, e))
    : K(this.node(), t).delay;
}
function nt(e, t) {
  return function () {
    G(this, e).duration = +t.apply(this, arguments);
  };
}
function rt(e, t) {
  return (
    (t = +t),
    function () {
      G(this, e).duration = t;
    }
  );
}
function it(e) {
  var t = this._id;
  return arguments.length
    ? this.each((typeof e == `function` ? nt : rt)(t, e))
    : K(this.node(), t).duration;
}
function at(e, t) {
  if (typeof t != `function`) throw Error();
  return function () {
    G(this, e).ease = t;
  };
}
function ot(e) {
  var t = this._id;
  return arguments.length ? this.each(at(t, e)) : K(this.node(), t).ease;
}
function st(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    if (typeof n != `function`) throw Error();
    G(this, e).ease = n;
  };
}
function ct(e) {
  if (typeof e != `function`) throw Error();
  return this.each(st(this._id, e));
}
function lt(e) {
  typeof e != `function` && (e = T(e));
  for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i)
    for (var a = t[i], o = a.length, s = (r[i] = []), c, l = 0; l < o; ++l)
      (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
  return new J(r, this._parents, this._name, this._id);
}
function ut(e) {
  if (e._id !== this._id) throw Error();
  for (
    var t = this._groups,
      n = e._groups,
      r = t.length,
      i = n.length,
      a = Math.min(r, i),
      o = Array(r),
      s = 0;
    s < a;
    ++s
  )
    for (var c = t[s], l = n[s], u = c.length, d = (o[s] = Array(u)), f, p = 0; p < u; ++p)
      (f = c[p] || l[p]) && (d[p] = f);
  for (; s < r; ++s) o[s] = t[s];
  return new J(o, this._parents, this._name, this._id);
}
function dt(e) {
  return (e + ``)
    .trim()
    .split(/^|\s+/)
    .every(function (e) {
      var t = e.indexOf(`.`);
      return (t >= 0 && (e = e.slice(0, t)), !e || e === `start`);
    });
}
function ft(e, t, n) {
  var r,
    i,
    a = dt(t) ? Pe : G;
  return function () {
    var o = a(this, e),
      s = o.on;
    (s !== r && (i = (r = s).copy()).on(t, n), (o.on = i));
  };
}
function pt(e, t) {
  var n = this._id;
  return arguments.length < 2 ? K(this.node(), n).on.on(e) : this.each(ft(n, e, t));
}
function mt(e) {
  return function () {
    var t = this.parentNode;
    for (var n in this.__transition) if (+n !== e) return;
    t && t.removeChild(this);
  };
}
function ht() {
  return this.on(`end.remove`, mt(this._id));
}
function gt(e) {
  var t = this._name,
    n = this._id;
  typeof e != `function` && (e = b(e));
  for (var r = this._groups, i = r.length, a = Array(i), o = 0; o < i; ++o)
    for (var s = r[o], c = s.length, l = (a[o] = Array(c)), u, d, f = 0; f < c; ++f)
      (u = s[f]) &&
        (d = e.call(u, u.__data__, f, s)) &&
        (`__data__` in u && (d.__data__ = u.__data__), (l[f] = d), W(l[f], t, n, f, l, K(u, n)));
  return new J(a, this._parents, t, n);
}
function _t(e) {
  var t = this._name,
    n = this._id;
  typeof e != `function` && (e = ee(e));
  for (var r = this._groups, i = r.length, a = [], o = [], s = 0; s < i; ++s)
    for (var c = r[s], l = c.length, u, d = 0; d < l; ++d)
      if ((u = c[d])) {
        for (var f = e.call(u, u.__data__, d, c), p, m = K(u, n), h = 0, g = f.length; h < g; ++h)
          (p = f[h]) && W(p, t, n, h, f, m);
        (a.push(f), o.push(u));
      }
  return new J(a, o, t, n);
}
var vt = D.prototype.constructor;
function yt() {
  return new vt(this._groups, this._parents);
}
function bt(e, t) {
  var n, r, i;
  return function () {
    var a = C(this, e),
      o = (this.style.removeProperty(e), C(this, e));
    return a === o ? null : a === n && o === r ? i : (i = t((n = a), (r = o)));
  };
}
function xt(e) {
  return function () {
    this.style.removeProperty(e);
  };
}
function St(e, t, n) {
  var r,
    i = n + ``,
    a;
  return function () {
    var o = C(this, e);
    return o === i ? null : o === r ? a : (a = t((r = o), n));
  };
}
function Ct(e, t, n) {
  var r, i, a;
  return function () {
    var o = C(this, e),
      s = n(this),
      c = s + ``;
    return (
      s ?? (c = s = (this.style.removeProperty(e), C(this, e))),
      o === c ? null : o === r && c === i ? a : ((i = c), (a = t((r = o), s)))
    );
  };
}
function wt(e, t) {
  var n,
    r,
    i,
    a = `style.` + t,
    o = `end.` + a,
    s;
  return function () {
    var c = G(this, e),
      l = c.on,
      u = c.value[a] == null ? (s ||= xt(t)) : void 0;
    ((l !== n || i !== u) && (r = (n = l).copy()).on(o, (i = u)), (c.on = r));
  };
}
function Tt(e, t, n) {
  var r = (e += ``) == `transform` ? m : Be;
  return t == null
    ? this.styleTween(e, bt(e, r)).on(`end.style.` + e, xt(e))
    : typeof t == `function`
      ? this.styleTween(e, Ct(e, r, ze(this, `style.` + e, t))).each(wt(this._id, e))
      : this.styleTween(e, St(e, r, t), n).on(`end.style.` + e, null);
}
function Et(e, t, n) {
  return function (r) {
    this.style.setProperty(e, t.call(this, r), n);
  };
}
function Dt(e, t, n) {
  var r, i;
  function a() {
    var a = t.apply(this, arguments);
    return (a !== i && (r = (i = a) && Et(e, a, n)), r);
  }
  return ((a._value = t), a);
}
function Ot(e, t, n) {
  var r = `style.` + (e += ``);
  if (arguments.length < 2) return (r = this.tween(r)) && r._value;
  if (t == null) return this.tween(r, null);
  if (typeof t != `function`) throw Error();
  return this.tween(r, Dt(e, t, n ?? ``));
}
function kt(e) {
  return function () {
    this.textContent = e;
  };
}
function At(e) {
  return function () {
    var t = e(this);
    this.textContent = t ?? ``;
  };
}
function jt(e) {
  return this.tween(
    `text`,
    typeof e == `function` ? At(ze(this, `text`, e)) : kt(e == null ? `` : e + ``),
  );
}
function Mt(e) {
  return function (t) {
    this.textContent = e.call(this, t);
  };
}
function Nt(e) {
  var t, n;
  function r() {
    var r = e.apply(this, arguments);
    return (r !== n && (t = (n = r) && Mt(r)), t);
  }
  return ((r._value = e), r);
}
function Pt(e) {
  var t = `text`;
  if (arguments.length < 1) return (t = this.tween(t)) && t._value;
  if (e == null) return this.tween(t, null);
  if (typeof e != `function`) throw Error();
  return this.tween(t, Nt(e));
}
function Ft() {
  for (
    var e = this._name, t = this._id, n = Rt(), r = this._groups, i = r.length, a = 0;
    a < i;
    ++a
  )
    for (var o = r[a], s = o.length, c, l = 0; l < s; ++l)
      if ((c = o[l])) {
        var u = K(c, t);
        W(c, e, n, l, o, {
          time: u.time + u.delay + u.duration,
          delay: 0,
          duration: u.duration,
          ease: u.ease,
        });
      }
  return new J(r, this._parents, e, n);
}
function It() {
  var e,
    t,
    n = this,
    r = n._id,
    i = n.size();
  return new Promise(function (a, o) {
    var s = { value: o },
      c = {
        value: function () {
          --i === 0 && a();
        },
      };
    (n.each(function () {
      var n = G(this, r),
        i = n.on;
      (i !== e &&
        ((t = (e = i).copy()), t._.cancel.push(s), t._.interrupt.push(s), t._.end.push(c)),
        (n.on = t));
    }),
      i === 0 && a());
  });
}
var Lt = 0;
function J(e, t, n, r) {
  ((this._groups = e), (this._parents = t), (this._name = n), (this._id = r));
}
function Rt() {
  return ++Lt;
}
var Y = D.prototype;
J.prototype = {
  constructor: J,
  select: gt,
  selectAll: _t,
  selectChild: Y.selectChild,
  selectChildren: Y.selectChildren,
  filter: lt,
  merge: ut,
  selection: yt,
  transition: Ft,
  call: Y.call,
  nodes: Y.nodes,
  node: Y.node,
  size: Y.size,
  empty: Y.empty,
  each: Y.each,
  on: pt,
  attr: qe,
  attrTween: Qe,
  style: Tt,
  styleTween: Ot,
  text: jt,
  textTween: Pt,
  remove: ht,
  tween: Re,
  delay: tt,
  duration: it,
  ease: ot,
  easeVarying: ct,
  end: It,
  [Symbol.iterator]: Y[Symbol.iterator],
};
var zt = { time: null, delay: 0, duration: 250, ease: xe };
function Bt(e, t) {
  for (var n; !(n = e.__transition) || !(n = n[t]); )
    if (!(e = e.parentNode)) throw Error(`transition ${t} not found`);
  return n;
}
((D.prototype.interrupt = function (e) {
  return this.each(function () {
    q(this, e);
  });
}),
  (D.prototype.transition = function (e) {
    var t, n;
    e instanceof J
      ? ((t = e._id), (e = e._name))
      : ((t = Rt()), ((n = zt).time = fe()), (e = e == null ? null : e + ``));
    for (var r = this._groups, i = r.length, a = 0; a < i; ++a)
      for (var o = r[a], s = o.length, c, l = 0; l < s; ++l)
        (c = o[l]) && W(c, e, t, l, o, n || Bt(c, t));
    return new J(r, this._parents, e, t);
  }));
var Vt = (e) => () => e;
function Ht(e, { sourceEvent: t, target: n, transform: r, dispatch: i }) {
  Object.defineProperties(this, {
    type: { value: e, enumerable: !0, configurable: !0 },
    sourceEvent: { value: t, enumerable: !0, configurable: !0 },
    target: { value: n, enumerable: !0, configurable: !0 },
    transform: { value: r, enumerable: !0, configurable: !0 },
    _: { value: i },
  });
}
function X(e, t, n) {
  ((this.k = e), (this.x = t), (this.y = n));
}
X.prototype = {
  constructor: X,
  scale: function (e) {
    return e === 1 ? this : new X(this.k * e, this.x, this.y);
  },
  translate: function (e, t) {
    return (e === 0) & (t === 0) ? this : new X(this.k, this.x + this.k * e, this.y + this.k * t);
  },
  apply: function (e) {
    return [e[0] * this.k + this.x, e[1] * this.k + this.y];
  },
  applyX: function (e) {
    return e * this.k + this.x;
  },
  applyY: function (e) {
    return e * this.k + this.y;
  },
  invert: function (e) {
    return [(e[0] - this.x) / this.k, (e[1] - this.y) / this.k];
  },
  invertX: function (e) {
    return (e - this.x) / this.k;
  },
  invertY: function (e) {
    return (e - this.y) / this.k;
  },
  rescaleX: function (e) {
    return e.copy().domain(e.range().map(this.invertX, this).map(e.invert, e));
  },
  rescaleY: function (e) {
    return e.copy().domain(e.range().map(this.invertY, this).map(e.invert, e));
  },
  toString: function () {
    return `translate(` + this.x + `,` + this.y + `) scale(` + this.k + `)`;
  },
};
var Ut = new X(1, 0, 0);
Z.prototype = X.prototype;
function Z(e) {
  for (; !e.__zoom; ) if (!(e = e.parentNode)) return Ut;
  return e.__zoom;
}
function Wt(e) {
  e.stopImmediatePropagation();
}
function Q(e) {
  (e.preventDefault(), e.stopImmediatePropagation());
}
function Gt(e) {
  return (!e.ctrlKey || e.type === `wheel`) && !e.button;
}
function Kt() {
  var e = this;
  return e instanceof SVGElement
    ? ((e = e.ownerSVGElement || e),
      e.hasAttribute(`viewBox`)
        ? ((e = e.viewBox.baseVal),
          [
            [e.x, e.y],
            [e.x + e.width, e.y + e.height],
          ])
        : [
            [0, 0],
            [e.width.baseVal.value, e.height.baseVal.value],
          ])
    : [
        [0, 0],
        [e.clientWidth, e.clientHeight],
      ];
}
function qt() {
  return this.__zoom || Ut;
}
function Jt(e) {
  return -e.deltaY * (e.deltaMode === 1 ? 0.05 : e.deltaMode ? 1 : 0.002) * (e.ctrlKey ? 10 : 1);
}
function Yt() {
  return navigator.maxTouchPoints || `ontouchstart` in this;
}
function Xt(e, t, n) {
  var r = e.invertX(t[0][0]) - n[0][0],
    i = e.invertX(t[1][0]) - n[1][0],
    a = e.invertY(t[0][1]) - n[0][1],
    o = e.invertY(t[1][1]) - n[1][1];
  return e.translate(
    i > r ? (r + i) / 2 : Math.min(0, r) || Math.max(0, i),
    o > a ? (a + o) / 2 : Math.min(0, a) || Math.max(0, o),
  );
}
function Zt() {
  var e = Gt,
    t = Kt,
    n = Xt,
    r = Jt,
    i = Yt,
    a = [0, 1 / 0],
    o = [
      [-1 / 0, -1 / 0],
      [1 / 0, 1 / 0],
    ],
    s = 250,
    c = f,
    l = k(`start`, `zoom`, `end`),
    u,
    d,
    p,
    m = 500,
    h = 150,
    g = 0,
    _ = 10;
  function v(e) {
    e.property(`__zoom`, qt)
      .on(`wheel.zoom`, ee, { passive: !1 })
      .on(`mousedown.zoom`, D)
      .on(`dblclick.zoom`, O)
      .filter(i)
      .on(`touchstart.zoom`, A)
      .on(`touchmove.zoom`, te)
      .on(`touchend.zoom touchcancel.zoom`, j)
      .style(`-webkit-tap-highlight-color`, `rgba(0,0,0,0)`);
  }
  ((v.transform = function (e, t, n, r) {
    var i = e.selection ? e.selection() : e;
    (i.property(`__zoom`, qt),
      e === i
        ? i.interrupt().each(function () {
            T(this, arguments)
              .event(r)
              .start()
              .zoom(null, typeof t == `function` ? t.apply(this, arguments) : t)
              .end();
          })
        : C(e, t, n, r));
  }),
    (v.scaleBy = function (e, t, n, r) {
      v.scaleTo(
        e,
        function () {
          return this.__zoom.k * (typeof t == `function` ? t.apply(this, arguments) : t);
        },
        n,
        r,
      );
    }),
    (v.scaleTo = function (e, r, i, a) {
      v.transform(
        e,
        function () {
          var e = t.apply(this, arguments),
            a = this.__zoom,
            s = i == null ? S(e) : typeof i == `function` ? i.apply(this, arguments) : i,
            c = a.invert(s),
            l = typeof r == `function` ? r.apply(this, arguments) : r;
          return n(b(y(a, l), s, c), e, o);
        },
        i,
        a,
      );
    }),
    (v.translateBy = function (e, r, i, a) {
      v.transform(
        e,
        function () {
          return n(
            this.__zoom.translate(
              typeof r == `function` ? r.apply(this, arguments) : r,
              typeof i == `function` ? i.apply(this, arguments) : i,
            ),
            t.apply(this, arguments),
            o,
          );
        },
        null,
        a,
      );
    }),
    (v.translateTo = function (e, r, i, a, s) {
      v.transform(
        e,
        function () {
          var e = t.apply(this, arguments),
            s = this.__zoom,
            c = a == null ? S(e) : typeof a == `function` ? a.apply(this, arguments) : a;
          return n(
            Ut.translate(c[0], c[1])
              .scale(s.k)
              .translate(
                typeof r == `function` ? -r.apply(this, arguments) : -r,
                typeof i == `function` ? -i.apply(this, arguments) : -i,
              ),
            e,
            o,
          );
        },
        a,
        s,
      );
    }));
  function y(e, t) {
    return ((t = Math.max(a[0], Math.min(a[1], t))), t === e.k ? e : new X(t, e.x, e.y));
  }
  function b(e, t, n) {
    var r = t[0] - n[0] * e.k,
      i = t[1] - n[1] * e.k;
    return r === e.x && i === e.y ? e : new X(e.k, r, i);
  }
  function S(e) {
    return [(+e[0][0] + +e[1][0]) / 2, (+e[0][1] + +e[1][1]) / 2];
  }
  function C(e, n, r, i) {
    e.on(`start.zoom`, function () {
      T(this, arguments).event(i).start();
    })
      .on(`interrupt.zoom end.zoom`, function () {
        T(this, arguments).event(i).end();
      })
      .tween(`zoom`, function () {
        var e = this,
          a = arguments,
          o = T(e, a).event(i),
          s = t.apply(e, a),
          l = r == null ? S(s) : typeof r == `function` ? r.apply(e, a) : r,
          u = Math.max(s[1][0] - s[0][0], s[1][1] - s[0][1]),
          d = e.__zoom,
          f = typeof n == `function` ? n.apply(e, a) : n,
          p = c(d.invert(l).concat(u / d.k), f.invert(l).concat(u / f.k));
        return function (e) {
          if (e === 1) e = f;
          else {
            var t = p(e),
              n = u / t[2];
            e = new X(n, l[0] - t[0] * n, l[1] - t[1] * n);
          }
          o.zoom(null, e);
        };
      });
  }
  function T(e, t, n) {
    return (!n && e.__zooming) || new E(e, t);
  }
  function E(e, n) {
    ((this.that = e),
      (this.args = n),
      (this.active = 0),
      (this.sourceEvent = null),
      (this.extent = t.apply(e, n)),
      (this.taps = 0));
  }
  E.prototype = {
    event: function (e) {
      return (e && (this.sourceEvent = e), this);
    },
    start: function () {
      return (++this.active === 1 && ((this.that.__zooming = this), this.emit(`start`)), this);
    },
    zoom: function (e, t) {
      return (
        this.mouse && e !== `mouse` && (this.mouse[1] = t.invert(this.mouse[0])),
        this.touch0 && e !== `touch` && (this.touch0[1] = t.invert(this.touch0[0])),
        this.touch1 && e !== `touch` && (this.touch1[1] = t.invert(this.touch1[0])),
        (this.that.__zoom = t),
        this.emit(`zoom`),
        this
      );
    },
    end: function () {
      return (--this.active === 0 && (delete this.that.__zooming, this.emit(`end`)), this);
    },
    emit: function (e) {
      var t = w(this.that).datum();
      l.call(
        e,
        this.that,
        new Ht(e, {
          sourceEvent: this.sourceEvent,
          target: v,
          transform: this.that.__zoom,
          dispatch: l,
        }),
        t,
      );
    },
  };
  function ee(t, ...i) {
    if (!e.apply(this, arguments)) return;
    var s = T(this, i).event(t),
      c = this.__zoom,
      l = Math.max(a[0], Math.min(a[1], c.k * 2 ** r.apply(this, arguments))),
      u = x(t);
    if (s.wheel)
      ((s.mouse[0][0] !== u[0] || s.mouse[0][1] !== u[1]) &&
        (s.mouse[1] = c.invert((s.mouse[0] = u))),
        clearTimeout(s.wheel));
    else if (c.k === l) return;
    else ((s.mouse = [u, c.invert(u)]), q(this), s.start());
    (Q(t),
      (s.wheel = setTimeout(d, h)),
      s.zoom(`mouse`, n(b(y(c, l), s.mouse[0], s.mouse[1]), s.extent, o)));
    function d() {
      ((s.wheel = null), s.end());
    }
  }
  function D(t, ...r) {
    if (p || !e.apply(this, arguments)) return;
    var i = t.currentTarget,
      a = T(this, r, !0).event(t),
      s = w(t.view).on(`mousemove.zoom`, d, !0).on(`mouseup.zoom`, f, !0),
      c = x(t, i),
      l = t.clientX,
      u = t.clientY;
    (ae(t.view), Wt(t), (a.mouse = [c, this.__zoom.invert(c)]), q(this), a.start());
    function d(e) {
      if ((Q(e), !a.moved)) {
        var t = e.clientX - l,
          r = e.clientY - u;
        a.moved = t * t + r * r > g;
      }
      a.event(e).zoom(
        `mouse`,
        n(b(a.that.__zoom, (a.mouse[0] = x(e, i)), a.mouse[1]), a.extent, o),
      );
    }
    function f(e) {
      (s.on(`mousemove.zoom mouseup.zoom`, null), oe(e.view, a.moved), Q(e), a.event(e).end());
    }
  }
  function O(r, ...i) {
    if (e.apply(this, arguments)) {
      var a = this.__zoom,
        c = x(r.changedTouches ? r.changedTouches[0] : r, this),
        l = a.invert(c),
        u = a.k * (r.shiftKey ? 0.5 : 2),
        d = n(b(y(a, u), c, l), t.apply(this, i), o);
      (Q(r),
        s > 0
          ? w(this).transition().duration(s).call(C, d, c, r)
          : w(this).call(v.transform, d, c, r));
    }
  }
  function A(t, ...n) {
    if (e.apply(this, arguments)) {
      var r = t.touches,
        i = r.length,
        a = T(this, n, t.changedTouches.length === i).event(t),
        o,
        s,
        c,
        l;
      for (Wt(t), s = 0; s < i; ++s)
        ((c = r[s]),
          (l = x(c, this)),
          (l = [l, this.__zoom.invert(l), c.identifier]),
          a.touch0
            ? !a.touch1 && a.touch0[2] !== l[2] && ((a.touch1 = l), (a.taps = 0))
            : ((a.touch0 = l), (o = !0), (a.taps = 1 + !!u)));
      ((u &&= clearTimeout(u)),
        o &&
          (a.taps < 2 &&
            ((d = l[0]),
            (u = setTimeout(function () {
              u = null;
            }, m))),
          q(this),
          a.start()));
    }
  }
  function te(e, ...t) {
    if (this.__zooming) {
      var r = T(this, t).event(e),
        i = e.changedTouches,
        a = i.length,
        s,
        c,
        l,
        u;
      for (Q(e), s = 0; s < a; ++s)
        ((c = i[s]),
          (l = x(c, this)),
          r.touch0 && r.touch0[2] === c.identifier
            ? (r.touch0[0] = l)
            : r.touch1 && r.touch1[2] === c.identifier && (r.touch1[0] = l));
      if (((c = r.that.__zoom), r.touch1)) {
        var d = r.touch0[0],
          f = r.touch0[1],
          p = r.touch1[0],
          m = r.touch1[1],
          h = (h = p[0] - d[0]) * h + (h = p[1] - d[1]) * h,
          g = (g = m[0] - f[0]) * g + (g = m[1] - f[1]) * g;
        ((c = y(c, Math.sqrt(h / g))),
          (l = [(d[0] + p[0]) / 2, (d[1] + p[1]) / 2]),
          (u = [(f[0] + m[0]) / 2, (f[1] + m[1]) / 2]));
      } else if (r.touch0) ((l = r.touch0[0]), (u = r.touch0[1]));
      else return;
      r.zoom(`touch`, n(b(c, l, u), r.extent, o));
    }
  }
  function j(e, ...t) {
    if (this.__zooming) {
      var n = T(this, t).event(e),
        r = e.changedTouches,
        i = r.length,
        a,
        o;
      for (
        Wt(e),
          p && clearTimeout(p),
          p = setTimeout(function () {
            p = null;
          }, m),
          a = 0;
        a < i;
        ++a
      )
        ((o = r[a]),
          n.touch0 && n.touch0[2] === o.identifier
            ? delete n.touch0
            : n.touch1 && n.touch1[2] === o.identifier && delete n.touch1);
      if ((n.touch1 && !n.touch0 && ((n.touch0 = n.touch1), delete n.touch1), n.touch0))
        n.touch0[1] = this.__zoom.invert(n.touch0[0]);
      else if (
        (n.end(), n.taps === 2 && ((o = x(o, this)), Math.hypot(d[0] - o[0], d[1] - o[1]) < _))
      ) {
        var s = w(this).on(`dblclick.zoom`);
        s && s.apply(this, arguments);
      }
    }
  }
  return (
    (v.wheelDelta = function (e) {
      return arguments.length ? ((r = typeof e == `function` ? e : Vt(+e)), v) : r;
    }),
    (v.filter = function (t) {
      return arguments.length ? ((e = typeof t == `function` ? t : Vt(!!t)), v) : e;
    }),
    (v.touchable = function (e) {
      return arguments.length ? ((i = typeof e == `function` ? e : Vt(!!e)), v) : i;
    }),
    (v.extent = function (e) {
      return arguments.length
        ? ((t =
            typeof e == `function`
              ? e
              : Vt([
                  [+e[0][0], +e[0][1]],
                  [+e[1][0], +e[1][1]],
                ])),
          v)
        : t;
    }),
    (v.scaleExtent = function (e) {
      return arguments.length ? ((a[0] = +e[0]), (a[1] = +e[1]), v) : [a[0], a[1]];
    }),
    (v.translateExtent = function (e) {
      return arguments.length
        ? ((o[0][0] = +e[0][0]),
          (o[1][0] = +e[1][0]),
          (o[0][1] = +e[0][1]),
          (o[1][1] = +e[1][1]),
          v)
        : [
            [o[0][0], o[0][1]],
            [o[1][0], o[1][1]],
          ];
    }),
    (v.constrain = function (e) {
      return arguments.length ? ((n = e), v) : n;
    }),
    (v.duration = function (e) {
      return arguments.length ? ((s = +e), v) : s;
    }),
    (v.interpolate = function (e) {
      return arguments.length ? ((c = e), v) : c;
    }),
    (v.on = function () {
      var e = l.on.apply(l, arguments);
      return e === l ? v : e;
    }),
    (v.clickDistance = function (e) {
      return arguments.length ? ((g = (e = +e) * e), v) : Math.sqrt(g);
    }),
    (v.tapDistance = function (e) {
      return arguments.length ? ((_ = +e), v) : _;
    }),
    v
  );
}
var Qt = typeof navigator < `u` && navigator.userAgent.includes(`Macintosh`),
  $t = _(y),
  en =
    (e = 1, t = 3, n = 2) =>
    (r) =>
      e + t / n ** r.state.depth,
  tn = {
    autoFit: !1,
    duration: 500,
    embedGlobalCSS: !0,
    fitRatio: 0.95,
    maxInitialScale: 2,
    scrollForPan: Qt,
    initialExpandLevel: -1,
    zoom: !0,
    pan: !0,
    toggleRecursively: !1,
    color: (e) => $t(`${e.state?.path || ``}`),
    lineWidth: en(),
    maxWidth: 0,
    nodeMinHeight: 16,
    paddingX: 8,
    spacingHorizontal: 80,
    spacingVertical: 5,
  };
function nn(e) {
  let t = {},
    n = { ...e },
    { color: r, colorFreezeLevel: i, lineWidth: a } = n;
  if (r?.length === 1) {
    let e = r[0];
    t.color = () => e;
  } else if (r != null && r.length) {
    let e = _(r);
    t.color = (t) => e(`${t.state.path}`);
  }
  if (i) {
    let e = t.color || tn.color;
    t.color = (t) => (
      (t = { ...t, state: { ...t.state, path: t.state.path.split(`.`).slice(0, i).join(`.`) } }),
      e(t)
    );
  }
  return (
    a && (t.lineWidth = en(...(Array.isArray(a) ? a : [a, 0, 1]))),
    [
      `duration`,
      `fitRatio`,
      `initialExpandLevel`,
      `maxInitialScale`,
      `maxWidth`,
      `nodeMinHeight`,
      `paddingX`,
      `spacingHorizontal`,
      `spacingVertical`,
    ].forEach((e) => {
      let r = n[e];
      typeof r == `number` && (t[e] = r);
    }),
    [`autoFit`, `zoom`, `pan`].forEach((e) => {
      let r = n[e];
      r != null && (t[e] = !!r);
    }),
    t
  );
}
function rn(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++) t = ((t << 5) - t + e.charCodeAt(n)) | 0;
  return (t >>> 0).toString(36);
}
function $(e) {
  if (typeof e == `string`) {
    let t = e;
    e = (e) => e.matches(t);
  }
  let t = e;
  return function () {
    let e = Array.from(this.childNodes);
    return (t && (e = e.filter((e) => t(e))), e);
  };
}
function an(e) {
  var t = 0,
    n = e.children,
    r = n && n.length;
  if (!r) t = 1;
  else for (; --r >= 0; ) t += n[r].value;
  e.value = t;
}
function on() {
  return this.eachAfter(an);
}
function sn(e) {
  var t = this,
    n,
    r = [t],
    i,
    a,
    o;
  do
    for (n = r.reverse(), r = []; (t = n.pop()); )
      if ((e(t), (i = t.children), i)) for (a = 0, o = i.length; a < o; ++a) r.push(i[a]);
  while (r.length);
  return this;
}
function cn(e) {
  for (var t = this, n = [t], r, i; (t = n.pop()); )
    if ((e(t), (r = t.children), r)) for (i = r.length - 1; i >= 0; --i) n.push(r[i]);
  return this;
}
function ln(e) {
  for (var t = this, n = [t], r = [], i, a, o; (t = n.pop()); )
    if ((r.push(t), (i = t.children), i)) for (a = 0, o = i.length; a < o; ++a) n.push(i[a]);
  for (; (t = r.pop()); ) e(t);
  return this;
}
function un(e) {
  return this.eachAfter(function (t) {
    for (var n = +e(t.data) || 0, r = t.children, i = r && r.length; --i >= 0; ) n += r[i].value;
    t.value = n;
  });
}
function dn(e) {
  return this.eachBefore(function (t) {
    t.children && t.children.sort(e);
  });
}
function fn(e) {
  for (var t = this, n = pn(t, e), r = [t]; t !== n; ) ((t = t.parent), r.push(t));
  for (var i = r.length; e !== n; ) (r.splice(i, 0, e), (e = e.parent));
  return r;
}
function pn(e, t) {
  if (e === t) return e;
  var n = e.ancestors(),
    r = t.ancestors(),
    i = null;
  for (e = n.pop(), t = r.pop(); e === t; ) ((i = e), (e = n.pop()), (t = r.pop()));
  return i;
}
function mn() {
  for (var e = this, t = [e]; (e = e.parent); ) t.push(e);
  return t;
}
function hn() {
  var e = [];
  return (
    this.each(function (t) {
      e.push(t);
    }),
    e
  );
}
function gn() {
  var e = [];
  return (
    this.eachBefore(function (t) {
      t.children || e.push(t);
    }),
    e
  );
}
function _n() {
  var e = this,
    t = [];
  return (
    e.each(function (n) {
      n !== e && t.push({ source: n.parent, target: n });
    }),
    t
  );
}
function vn(e, t) {
  var n = new Cn(e),
    r = +e.value && (n.value = e.value),
    i,
    a = [n],
    o,
    s,
    c,
    l;
  for (t ??= bn; (i = a.pop()); )
    if ((r && (i.value = +i.data.value), (s = t(i.data)) && (l = s.length)))
      for (i.children = Array(l), c = l - 1; c >= 0; --c)
        (a.push((o = i.children[c] = new Cn(s[c]))), (o.parent = i), (o.depth = i.depth + 1));
  return n.eachBefore(Sn);
}
function yn() {
  return vn(this).eachBefore(xn);
}
function bn(e) {
  return e.children;
}
function xn(e) {
  e.data = e.data.data;
}
function Sn(e) {
  var t = 0;
  do e.height = t;
  while ((e = e.parent) && e.height < ++t);
}
function Cn(e) {
  ((this.data = e), (this.depth = this.height = 0), (this.parent = null));
}
Cn.prototype = vn.prototype = {
  constructor: Cn,
  count: on,
  each: sn,
  eachAfter: ln,
  eachBefore: cn,
  sum: un,
  sort: dn,
  path: fn,
  ancestors: mn,
  descendants: hn,
  leaves: gn,
  links: _n,
  copy: yn,
};
var { version: wn } = { version: `2.1.2` },
  Tn = Object.freeze({ children: (e) => e.children, nodeSize: (e) => e.data.size, spacing: 0 });
function En(e) {
  let t = Object.assign({}, Tn, e);
  function n(e) {
    let n = t[e];
    return typeof n == `function` ? n : () => n;
  }
  function r(e) {
    let t = o(a(), e, (e) => e.children);
    return (t.update(), t.data);
  }
  function i() {
    let e = n(`nodeSize`),
      t = n(`spacing`);
    return class n extends vn.prototype.constructor {
      constructor(e) {
        super(e);
      }
      copy() {
        let e = o(this.constructor, this, (e) => e.children);
        return (e.each((e) => (e.data = e.data.data)), e);
      }
      get size() {
        return e(this);
      }
      spacing(e) {
        return t(this, e);
      }
      get nodes() {
        return this.descendants();
      }
      get xSize() {
        return this.size[0];
      }
      get ySize() {
        return this.size[1];
      }
      get top() {
        return this.y;
      }
      get bottom() {
        return this.y + this.ySize;
      }
      get left() {
        return this.x - this.xSize / 2;
      }
      get right() {
        return this.x + this.xSize / 2;
      }
      get root() {
        let e = this.ancestors();
        return e[e.length - 1];
      }
      get numChildren() {
        return this.hasChildren ? this.children.length : 0;
      }
      get hasChildren() {
        return !this.noChildren;
      }
      get noChildren() {
        return this.children === null;
      }
      get firstChild() {
        return this.hasChildren ? this.children[0] : null;
      }
      get lastChild() {
        return this.hasChildren ? this.children[this.numChildren - 1] : null;
      }
      get extents() {
        return (this.children || []).reduce((e, t) => n.maxExtents(e, t.extents), this.nodeExtents);
      }
      get nodeExtents() {
        return { top: this.top, bottom: this.bottom, left: this.left, right: this.right };
      }
      static maxExtents(e, t) {
        return {
          top: Math.min(e.top, t.top),
          bottom: Math.max(e.bottom, t.bottom),
          left: Math.min(e.left, t.left),
          right: Math.max(e.right, t.right),
        };
      }
    };
  }
  function a() {
    let e = i(),
      t = n(`nodeSize`),
      r = n(`spacing`);
    return class extends e {
      constructor(e) {
        (super(e),
          Object.assign(this, {
            x: 0,
            y: 0,
            relX: 0,
            prelim: 0,
            shift: 0,
            change: 0,
            lExt: this,
            lExtRelX: 0,
            lThr: null,
            rExt: this,
            rExtRelX: 0,
            rThr: null,
          }));
      }
      get size() {
        return t(this.data);
      }
      spacing(e) {
        return r(this.data, e.data);
      }
      get x() {
        return this.data.x;
      }
      set x(e) {
        this.data.x = e;
      }
      get y() {
        return this.data.y;
      }
      set y(e) {
        this.data.y = e;
      }
      update() {
        return (Dn(this), On(this), this);
      }
    };
  }
  function o(e, t, n) {
    let r = (t, i) => {
      let a = new e(t);
      Object.assign(a, { parent: i, depth: i === null ? 0 : i.depth + 1, height: 0, length: 1 });
      let o = n(t) || [];
      return (
        (a.children = o.length === 0 ? null : o.map((e) => r(e, a))),
        a.children &&
          Object.assign(
            a,
            a.children.reduce(
              (e, t) => ({ height: Math.max(e.height, t.height + 1), length: e.length + t.length }),
              a,
            ),
          ),
        a
      );
    };
    return r(t, null);
  }
  return (
    Object.assign(r, {
      nodeSize(e) {
        return arguments.length ? ((t.nodeSize = e), r) : t.nodeSize;
      },
      spacing(e) {
        return arguments.length ? ((t.spacing = e), r) : t.spacing;
      },
      children(e) {
        return arguments.length ? ((t.children = e), r) : t.children;
      },
      hierarchy(e, n) {
        let r = typeof n > `u` ? t.children : n;
        return o(i(), e, r);
      },
      dump(e) {
        let t = n(`nodeSize`),
          r = (e) => (n) => {
            let i = e + `  `,
              a = e + `    `,
              { x: o, y: s } = n,
              c = t(n),
              l = n.children || [],
              u = l.length === 0 ? ` ` : `,${i}children: [${a}${l.map(r(a)).join(a)}${i}],${e}`;
            return `{ size: [${c.join(`, `)}],${i}x: ${o}, y: ${s}${u}},`;
          };
        return r(`
`)(e);
      },
    }),
    r
  );
}
En.version = wn;
var Dn = (e, t = 0) => (
    (e.y = t),
    (e.children || []).reduce(
      (t, n) => {
        let [r, i] = t;
        Dn(n, e.y + e.ySize);
        let a = (r === 0 ? n.lExt : n.rExt).bottom;
        r !== 0 && An(e, r, i);
        let o = Rn(a, r, i);
        return [r + 1, o];
      },
      [0, null],
    ),
    kn(e),
    Ln(e),
    e
  ),
  On = (e, t, n) => {
    typeof t > `u` && ((t = -e.relX - e.prelim), (n = 0));
    let r = t + e.relX;
    return (
      (e.relX = r + e.prelim - n),
      (e.prelim = 0),
      (e.x = n + e.relX),
      (e.children || []).forEach((t) => On(t, r, e.x)),
      e
    );
  },
  kn = (e) => {
    (e.children || []).reduce(
      (e, t) => {
        let [n, r] = e,
          i = n + t.shift,
          a = r + i + t.change;
        return ((t.relX += a), [i, a]);
      },
      [0, 0],
    );
  },
  An = (e, t, n) => {
    let r = e.children[t - 1],
      i = e.children[t],
      a = r,
      o = r.relX,
      s = i,
      c = i.relX,
      l = !0;
    for (; a && s; ) {
      a.bottom > n.lowY && (n = n.next);
      let r = o + a.prelim - (c + s.prelim) + a.xSize / 2 + s.xSize / 2 + a.spacing(s);
      ((r > 0 || (r < 0 && l)) && ((c += r), jn(i, r), Mn(e, t, n.index, r)), (l = !1));
      let u = a.bottom,
        d = s.bottom;
      (u <= d && ((a = Pn(a)), a && (o += a.relX)), u >= d && ((s = Nn(s)), s && (c += s.relX)));
    }
    !a && s ? Fn(e, t, s, c) : a && !s && In(e, t, a, o);
  },
  jn = (e, t) => {
    ((e.relX += t), (e.lExtRelX += t), (e.rExtRelX += t));
  },
  Mn = (e, t, n, r) => {
    let i = e.children[t],
      a = t - n;
    if (a > 1) {
      let t = r / a;
      ((e.children[n + 1].shift += t), (i.shift -= t), (i.change -= r - t));
    }
  },
  Nn = (e) => (e.hasChildren ? e.firstChild : e.lThr),
  Pn = (e) => (e.hasChildren ? e.lastChild : e.rThr),
  Fn = (e, t, n, r) => {
    let i = e.firstChild,
      a = i.lExt,
      o = e.children[t];
    a.lThr = n;
    let s = r - n.relX - i.lExtRelX;
    ((a.relX += s), (a.prelim -= s), (i.lExt = o.lExt), (i.lExtRelX = o.lExtRelX));
  },
  In = (e, t, n, r) => {
    let i = e.children[t],
      a = i.rExt,
      o = e.children[t - 1];
    a.rThr = n;
    let s = r - n.relX - i.rExtRelX;
    ((a.relX += s), (a.prelim -= s), (i.rExt = o.rExt), (i.rExtRelX = o.rExtRelX));
  },
  Ln = (e) => {
    if (e.hasChildren) {
      let t = e.firstChild,
        n = e.lastChild,
        r = (t.prelim + t.relX - t.xSize / 2 + n.relX + n.prelim + n.xSize / 2) / 2;
      Object.assign(e, {
        prelim: r,
        lExt: t.lExt,
        lExtRelX: t.lExtRelX,
        rExt: n.rExt,
        rExtRelX: n.rExtRelX,
      });
    }
  },
  Rn = (e, t, n) => {
    for (; n !== null && e >= n.lowY; ) n = n.next;
    return { lowY: e, index: t, next: n };
  },
  zn = `.markmap{--markmap-max-width: 9999px;--markmap-a-color: #0097e6;--markmap-a-hover-color: #00a8ff;--markmap-code-bg: #f0f0f0;--markmap-code-color: #555;--markmap-highlight-bg: #ffeaa7;--markmap-table-border: 1px solid currentColor;--markmap-font: 300 16px/20px sans-serif;--markmap-circle-open-bg: #fff;--markmap-text-color: #333;--markmap-highlight-node-bg: #ff02;font:var(--markmap-font);color:var(--markmap-text-color)}.markmap-link{fill:none}.markmap-node>circle{cursor:pointer}.markmap-foreign{display:inline-block}.markmap-foreign p{margin:0}.markmap-foreign a{color:var(--markmap-a-color)}.markmap-foreign a:hover{color:var(--markmap-a-hover-color)}.markmap-foreign code{padding:.25em;font-size:calc(1em - 2px);color:var(--markmap-code-color);background-color:var(--markmap-code-bg);border-radius:2px}.markmap-foreign pre{margin:0}.markmap-foreign pre>code{display:block}.markmap-foreign del{text-decoration:line-through}.markmap-foreign em{font-style:italic}.markmap-foreign strong{font-weight:700}.markmap-foreign mark{background:var(--markmap-highlight-bg)}.markmap-foreign table,.markmap-foreign th,.markmap-foreign td{border-collapse:collapse;border:var(--markmap-table-border)}.markmap-foreign img{display:inline-block}.markmap-foreign svg{fill:currentColor}.markmap-foreign>div{width:var(--markmap-max-width);text-align:left}.markmap-foreign>div>div{display:inline-block}.markmap-highlight rect{fill:var(--markmap-highlight-node-bg)}.markmap-dark .markmap{--markmap-code-bg: #1a1b26;--markmap-code-color: #ddd;--markmap-circle-open-bg: #444;--markmap-text-color: #eee}`,
  Bn = zn,
  Vn = `g.markmap-node`,
  Hn = `path.markmap-link`,
  Un = `g.markmap-highlight`,
  Wn = E();
function Gn(e, t) {
  return e[p(e, t)];
}
function Kn(e) {
  e.stopPropagation();
}
var qn = new o(),
  Jn = class e {
    constructor(e, t) {
      ((this.options = { ...tn }),
        (this._disposeList = []),
        (this.handleZoom = (e) => {
          let { transform: t } = e;
          this.g.attr(`transform`, t);
        }),
        (this.handlePan = (e) => {
          e.preventDefault();
          let t = Z(this.svg.node()),
            n = t.translate(-e.deltaX / t.k, -e.deltaY / t.k);
          this.svg.call(this.zoom.transform, n);
        }),
        (this.handleClick = (e, t) => {
          let n = this.options.toggleRecursively;
          ((Qt ? e.metaKey : e.ctrlKey) && (n = !n), this.toggleNode(t, n));
        }),
        (this.ensureView = this.ensureVisible),
        (this.svg = e.datum ? e : w(e)),
        (this.styleNode = this.svg.append(`style`)),
        (this.zoom = Zt()
          .filter((e) =>
            this.options.scrollForPan && e.type === `wheel`
              ? e.ctrlKey && !e.button
              : (!e.ctrlKey || e.type === `wheel`) && !e.button,
          )
          .on(`zoom`, this.handleZoom)),
        this.setOptions(t),
        (this.state = {
          id: this.options.id || this.svg.attr(`id`) || a(),
          rect: { x1: 0, y1: 0, x2: 0, y2: 0 },
        }),
        (this.g = this.svg.append(`g`)),
        this.g.append(`g`).attr(`class`, `markmap-highlight`),
        (this._observer = new ResizeObserver(
          r(() => {
            this.renderData();
          }, 100),
        )),
        this._disposeList.push(
          qn.tap(() => {
            this.setData();
          }),
          () => this._observer.disconnect(),
        ));
    }
    getStyleContent() {
      let { style: e } = this.options,
        { id: t } = this.state,
        n = typeof e == `function` ? e(t) : ``;
      return [this.options.embedGlobalCSS && zn, n].filter(Boolean).join(`
`);
    }
    updateStyle() {
      this.svg.attr(`class`, i(this.svg.attr(`class`), `markmap`, this.state.id));
      let e = this.getStyleContent();
      this.styleNode.text(e);
    }
    async toggleNode(e, n = !1) {
      var r, i;
      let a = (r = e.payload) != null && r.fold ? 0 : 1;
      (n
        ? t(e, (e, t) => {
            ((e.payload = { ...e.payload, fold: a }), t());
          })
        : (e.payload = { ...e.payload, fold: (i = e.payload) != null && i.fold ? 0 : 1 }),
        await this.renderData(e));
    }
    _initializeData(e) {
      let n = 0,
        { color: r, initialExpandLevel: i } = this.options,
        a = 0,
        o = 0;
      return (
        t(e, (e, t, s) => {
          ((o += 1),
            (e.children = e.children?.map((e) => ({ ...e }))),
            (n += 1),
            (e.state = {
              ...e.state,
              depth: o,
              id: n,
              rect: { x: 0, y: 0, width: 0, height: 0 },
              size: [0, 0],
            }),
            (e.state.key = [s?.state?.id, e.state.id].filter(Boolean).join(`.`) + rn(e.content)),
            (e.state.path = [s?.state?.path, e.state.id].filter(Boolean).join(`.`)),
            r(e));
          let c = e.payload?.fold === 2;
          (c
            ? (a += 1)
            : (a || (i >= 0 && e.state.depth >= i)) && (e.payload = { ...e.payload, fold: 1 }),
            t(),
            c && --a,
            --o);
        }),
        e
      );
    }
    _relayout() {
      if (!this.state.data) return;
      this.g
        .selectAll($(Vn))
        .selectAll($(`foreignObject`))
        .each(function (e) {
          let t = this.firstChild?.firstChild,
            n = [t.scrollWidth, t.scrollHeight];
          e.state.size = n;
        });
      let { lineWidth: e, paddingX: t, spacingHorizontal: n, spacingVertical: r } = this.options,
        i = En({})
          .children((e) => {
            var t;
            if (!((t = e.payload) != null && t.fold)) return e.children;
          })
          .nodeSize((e) => {
            let [r, i] = e.data.state.size;
            return [i, r + (r ? t * 2 : 0) + n];
          })
          .spacing((t, n) => (t.parent === n.parent ? r : r * 2) + e(t.data)),
        a = i.hierarchy(this.state.data);
      i(a);
      let o = a.descendants();
      (o.forEach((e) => {
        let t = e.data;
        t.state.rect = { x: e.y, y: e.x - e.xSize / 2, width: e.ySize - n, height: e.xSize };
      }),
        (this.state.rect = {
          x1: d(o, (e) => e.data.state.rect.x) || 0,
          y1: d(o, (e) => e.data.state.rect.y) || 0,
          x2: u(o, (e) => e.data.state.rect.x + e.data.state.rect.width) || 0,
          y2: u(o, (e) => e.data.state.rect.y + e.data.state.rect.height) || 0,
        }));
    }
    setOptions(e) {
      ((this.options = { ...this.options, ...e }),
        this.options.zoom ? this.svg.call(this.zoom) : this.svg.on(`.zoom`, null),
        this.options.pan ? this.svg.on(`wheel`, this.handlePan) : this.svg.on(`wheel`, null));
    }
    async setData(e, t) {
      (t && this.setOptions(t),
        e && (this.state.data = this._initializeData(e)),
        this.state.data && (this.updateStyle(), await this.renderData()));
    }
    async setHighlight(e) {
      ((this.state.highlight = e || void 0), await this.renderData());
    }
    _getHighlightRect(e) {
      let t = 4 / Z(this.svg.node()).k,
        n = { ...e.state.rect };
      return ((n.x -= t), (n.y -= t), (n.width += 2 * t), (n.height += 2 * t), n);
    }
    async renderData(e) {
      let { paddingX: n, autoFit: r, color: i, maxWidth: a, lineWidth: o } = this.options,
        s = this.state.data;
      if (!s) return;
      let c = {},
        l = {},
        u = [];
      t(s, (e, t, n) => {
        var r;
        (((r = e.payload) != null && r.fold) || t(),
          (c[e.state.id] = e),
          n && (l[e.state.id] = n.state.id),
          u.push(e));
      });
      let d = {},
        f = {},
        p = (e) => {
          !e ||
            d[e.state.id] ||
            t(e, (t, n) => {
              ((d[t.state.id] = e.state.id), n());
            });
        },
        m = (e) => f[d[e.state.id]] || s.state.rect,
        h = (e) => (c[d[e.state.id]] || s).state.rect;
      ((f[s.state.id] = s.state.rect), e && p(e));
      let { highlight: g } = this.state;
      g && !c[g.state.id] && (g = void 0);
      let _ = this.g
          .selectAll($(Un))
          .selectAll($(`rect`))
          .data(g ? [this._getHighlightRect(g)] : [])
          .join(`rect`)
          .attr(`x`, (e) => e.x)
          .attr(`y`, (e) => e.y)
          .attr(`width`, (e) => e.width)
          .attr(`height`, (e) => e.height),
        v = this.g
          .selectAll($(Vn))
          .each((e) => {
            f[e.state.id] = e.state.rect;
          })
          .data(u, (e) => e.state.key),
        y = v
          .enter()
          .append(`g`)
          .attr(`data-depth`, (e) => e.state.depth)
          .attr(`data-path`, (e) => e.state.path)
          .each((e) => {
            p(c[l[e.state.id]]);
          }),
        b = v.exit().each((e) => {
          p(c[l[e.state.id]]);
        }),
        x = v
          .merge(y)
          .attr(`class`, (e) =>
            [`markmap-node`, e.payload?.fold && `markmap-fold`].filter(Boolean).join(` `),
          ),
        S = x.selectAll($(`line`)).data(
          (e) => [e],
          (e) => e.state.key,
        ),
        C = S.enter()
          .append(`line`)
          .attr(`stroke`, (e) => i(e))
          .attr(`stroke-width`, 0),
        w = S.merge(C),
        T = x.selectAll($(`circle`)).data(
          (e) => {
            var t;
            return (t = e.children) != null && t.length ? [e] : [];
          },
          (e) => e.state.key,
        ),
        E = T.enter()
          .append(`circle`)
          .attr(`stroke-width`, 0)
          .attr(`r`, 0)
          .on(`click`, (e, t) => this.handleClick(e, t))
          .on(`mousedown`, Kn)
          .merge(T)
          .attr(`stroke`, (e) => i(e))
          .attr(`fill`, (e) => {
            var t;
            return (t = e.payload) != null && t.fold && e.children
              ? i(e)
              : `var(--markmap-circle-open-bg)`;
          }),
        ee = this._observer,
        D = x.selectAll($(`foreignObject`)).data(
          (e) => [e],
          (e) => e.state.key,
        ),
        O = D.enter()
          .append(`foreignObject`)
          .attr(`class`, `markmap-foreign`)
          .attr(`x`, n)
          .attr(`y`, 0)
          .style(`opacity`, 0)
          .on(`mousedown`, Kn)
          .on(`dblclick`, Kn);
      (O.append(`xhtml:div`)
        .append(`xhtml:div`)
        .html((e) => e.content)
        .attr(`xmlns`, `http://www.w3.org/1999/xhtml`),
        O.each(function () {
          let e = this.firstChild?.firstChild;
          ee.observe(e);
        }));
      let k = b.selectAll($(`foreignObject`));
      k.each(function () {
        let e = this.firstChild?.firstChild;
        ee.unobserve(e);
      });
      let A = O.merge(D),
        te = u.flatMap((e) => {
          var t;
          return (t = e.payload) != null && t.fold
            ? []
            : e.children.map((t) => ({ source: e, target: t }));
        }),
        j = this.g.selectAll($(Hn)).data(te, (e) => e.target.state.key),
        ne = j.exit(),
        re = j
          .enter()
          .insert(`path`, `g`)
          .attr(`class`, `markmap-link`)
          .attr(`data-depth`, (e) => e.target.state.depth)
          .attr(`data-path`, (e) => e.target.state.path)
          .attr(`d`, (e) => {
            let t = m(e.target),
              n = [t.x + t.width, t.y + t.height];
            return Wn({ source: n, target: n });
          })
          .attr(`stroke-width`, 0)
          .merge(j);
      (this.svg.style(`--markmap-max-width`, a ? `${a}px` : null),
        await new Promise(requestAnimationFrame),
        this._relayout(),
        (_ = _.data(g ? [this._getHighlightRect(g)] : []).join(`rect`)),
        this.transition(_)
          .attr(`x`, (e) => e.x)
          .attr(`y`, (e) => e.y)
          .attr(`width`, (e) => e.width)
          .attr(`height`, (e) => e.height),
        y.attr(`transform`, (e) => {
          let t = m(e);
          return `translate(${t.x + t.width - e.state.rect.width},${t.y + t.height - e.state.rect.height})`;
        }),
        this.transition(b)
          .attr(`transform`, (e) => {
            let t = h(e);
            return `translate(${t.x + t.width - e.state.rect.width},${t.y + t.height - e.state.rect.height})`;
          })
          .remove(),
        this.transition(x).attr(
          `transform`,
          (e) => `translate(${e.state.rect.x},${e.state.rect.y})`,
        ));
      let ie = b.selectAll($(`line`));
      (this.transition(ie)
        .attr(`x1`, (e) => e.state.rect.width)
        .attr(`stroke-width`, 0),
        C.attr(`x1`, (e) => e.state.rect.width).attr(`x2`, (e) => e.state.rect.width),
        w
          .attr(`y1`, (e) => e.state.rect.height + o(e) / 2)
          .attr(`y2`, (e) => e.state.rect.height + o(e) / 2),
        this.transition(w)
          .attr(`x1`, -1)
          .attr(`x2`, (e) => e.state.rect.width + 2)
          .attr(`stroke`, (e) => i(e))
          .attr(`stroke-width`, o));
      let ae = b.selectAll($(`circle`));
      (this.transition(ae).attr(`r`, 0).attr(`stroke-width`, 0),
        E.attr(`cx`, (e) => e.state.rect.width).attr(`cy`, (e) => e.state.rect.height + o(e) / 2),
        this.transition(E).attr(`r`, 6).attr(`stroke-width`, `1.5`),
        this.transition(k).style(`opacity`, 0),
        A.attr(`width`, (e) => Math.max(0, e.state.rect.width - n * 2)).attr(
          `height`,
          (e) => e.state.rect.height,
        ),
        this.transition(A).style(`opacity`, 1),
        this.transition(ne)
          .attr(`d`, (e) => {
            let t = h(e.target),
              n = [t.x + t.width, t.y + t.height + o(e.target) / 2];
            return Wn({ source: n, target: n });
          })
          .attr(`stroke-width`, 0)
          .remove(),
        this.transition(re)
          .attr(`stroke`, (e) => i(e.target))
          .attr(`stroke-width`, (e) => o(e.target))
          .attr(`d`, (e) => {
            let t = e.source,
              n = e.target;
            return Wn({
              source: [
                t.state.rect.x + t.state.rect.width,
                t.state.rect.y + t.state.rect.height + o(t) / 2,
              ],
              target: [n.state.rect.x, n.state.rect.y + n.state.rect.height + o(n) / 2],
            });
          }),
        r && this.fit());
    }
    transition(e) {
      let { duration: t } = this.options;
      return e.transition().duration(t);
    }
    async fit(e = this.options.maxInitialScale) {
      let { width: t, height: n } = this.svg.node().getBoundingClientRect(),
        { fitRatio: r } = this.options,
        { x1: i, y1: a, x2: o, y2: c } = this.state.rect,
        l = o - i,
        u = c - a,
        d = Math.min((t / l) * r, (n / u) * r, e),
        f = Ut.translate((t - l * d) / 2 - i * d, (n - u * d) / 2 - a * d).scale(d);
      return this.transition(this.svg).call(this.zoom.transform, f).end().catch(s);
    }
    findElement(e) {
      let t;
      return (
        this.g.selectAll($(Vn)).each(function (n) {
          n === e && (t = { data: n, g: this });
        }),
        t
      );
    }
    async ensureVisible(e, t) {
      let n = this.findElement(e)?.data;
      if (!n) return;
      let r = this.svg.node(),
        i = r.getBoundingClientRect(),
        a = Z(r),
        [o, c] = [n.state.rect.x, n.state.rect.x + n.state.rect.width + 2].map(
          (e) => e * a.k + a.x,
        ),
        [l, u] = [n.state.rect.y, n.state.rect.y + n.state.rect.height].map((e) => e * a.k + a.y),
        d = { left: 0, right: 0, top: 0, bottom: 0, ...t },
        f = [d.left - o, i.width - d.right - c],
        p = [d.top - l, i.height - d.bottom - u],
        m = f[0] * f[1] > 0 ? Gn(f, Math.abs) / a.k : 0,
        h = p[0] * p[1] > 0 ? Gn(p, Math.abs) / a.k : 0;
      if (m || h) {
        let e = a.translate(m, h);
        return this.transition(this.svg).call(this.zoom.transform, e).end().catch(s);
      }
    }
    async centerNode(e, t) {
      let n = this.findElement(e)?.data;
      if (!n) return;
      let r = this.svg.node(),
        i = r.getBoundingClientRect(),
        a = Z(r),
        o = (n.state.rect.x + n.state.rect.width / 2) * a.k + a.x,
        c = (n.state.rect.y + n.state.rect.height / 2) * a.k + a.y,
        l = { left: 0, right: 0, top: 0, bottom: 0, ...t },
        u = (l.left + i.width - l.right) / 2,
        d = (l.top + i.height - l.bottom) / 2,
        f = (u - o) / a.k,
        p = (d - c) / a.k;
      if (f || p) {
        let e = a.translate(f, p);
        return this.transition(this.svg).call(this.zoom.transform, e).end().catch(s);
      }
    }
    async rescale(e) {
      let t = this.svg.node(),
        { width: n, height: r } = t.getBoundingClientRect(),
        i = n / 2,
        a = r / 2,
        o = Z(t),
        c = o.translate(((i - o.x) * (1 - e)) / o.k, ((a - o.y) * (1 - e)) / o.k).scale(e);
      return this.transition(this.svg).call(this.zoom.transform, c).end().catch(s);
    }
    destroy() {
      (this.svg.on(`.zoom`, null),
        this.svg.html(null),
        this._disposeList.forEach((e) => {
          e();
        }));
    }
    static create(t, n, r = null) {
      let i = new e(t, n);
      return (
        r &&
          i.setData(r).then(() => {
            i.fit();
          }),
        i
      );
    }
  };
export {
  Jn as Markmap,
  $ as childSelector,
  $t as defaultColorFn,
  tn as defaultOptions,
  nn as deriveOptions,
  Bn as globalCSS,
  Qt as isMacintosh,
  en as lineWidthFactory,
  e as loadCSS,
  n as loadJS,
  qn as refreshHook,
  rn as simpleHash,
};
