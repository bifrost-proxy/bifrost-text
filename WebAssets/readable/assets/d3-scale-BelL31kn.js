function e(e, t) {
  return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function t(e, t) {
  return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function n(n) {
  let i, a, o;
  n.length === 2
    ? ((i = n === e || n === t ? n : r), (a = n), (o = n))
    : ((i = e), (a = (t, r) => e(n(t), r)), (o = (e, t) => n(e) - t));
  function s(e, t, n = 0, r = e.length) {
    if (n < r) {
      if (i(t, t) !== 0) return r;
      do {
        let i = (n + r) >>> 1;
        a(e[i], t) < 0 ? (n = i + 1) : (r = i);
      } while (n < r);
    }
    return n;
  }
  function c(e, t, n = 0, r = e.length) {
    if (n < r) {
      if (i(t, t) !== 0) return r;
      do {
        let i = (n + r) >>> 1;
        a(e[i], t) <= 0 ? (n = i + 1) : (r = i);
      } while (n < r);
    }
    return n;
  }
  function l(e, t, n = 0, r = e.length) {
    let i = s(e, t, n, r - 1);
    return i > n && o(e[i - 1], t) > -o(e[i], t) ? i - 1 : i;
  }
  return { left: s, center: l, right: c };
}
function r() {
  return 0;
}
function i(e) {
  return e === null ? NaN : +e;
}
var a = n(e),
  o = a.right;
(a.left, n(i).center);
var s = class extends Map {
  constructor(e, t = d) {
    if (
      (super(),
      Object.defineProperties(this, { _intern: { value: new Map() }, _key: { value: t } }),
      e != null)
    )
      for (let [t, n] of e) this.set(t, n);
  }
  get(e) {
    return super.get(c(this, e));
  }
  has(e) {
    return super.has(c(this, e));
  }
  set(e, t) {
    return super.set(l(this, e), t);
  }
  delete(e) {
    return super.delete(u(this, e));
  }
};
function c({ _intern: e, _key: t }, n) {
  let r = t(n);
  return e.has(r) ? e.get(r) : n;
}
function l({ _intern: e, _key: t }, n) {
  let r = t(n);
  return e.has(r) ? e.get(r) : (e.set(r, n), n);
}
function u({ _intern: e, _key: t }, n) {
  let r = t(n);
  return (e.has(r) && ((n = e.get(r)), e.delete(r)), n);
}
function d(e) {
  return typeof e == `object` && e ? e.valueOf() : e;
}
Array.prototype.slice;
var f = Math.sqrt(50),
  p = Math.sqrt(10),
  m = Math.sqrt(2);
function h(e, t, n) {
  let r = (t - e) / Math.max(0, n),
    i = Math.floor(Math.log10(r)),
    a = r / 10 ** i,
    o = a >= f ? 10 : a >= p ? 5 : a >= m ? 2 : 1,
    s,
    c,
    l;
  return (
    i < 0
      ? ((l = 10 ** -i / o),
        (s = Math.round(e * l)),
        (c = Math.round(t * l)),
        s / l < e && ++s,
        c / l > t && --c,
        (l = -l))
      : ((l = 10 ** i * o),
        (s = Math.round(e / l)),
        (c = Math.round(t / l)),
        s * l < e && ++s,
        c * l > t && --c),
    c < s && 0.5 <= n && n < 2 ? h(e, t, n * 2) : [s, c, l]
  );
}
function g(e, t, n) {
  if (((t = +t), (e = +e), (n = +n), !(n > 0))) return [];
  if (e === t) return [e];
  let r = t < e,
    [i, a, o] = r ? h(t, e, n) : h(e, t, n);
  if (!(a >= i)) return [];
  let s = a - i + 1,
    c = Array(s);
  if (r) {
    if (o < 0) for (let e = 0; e < s; ++e) c[e] = (a - e) / -o;
    else for (let e = 0; e < s; ++e) c[e] = (a - e) * o;
  } else if (o < 0) for (let e = 0; e < s; ++e) c[e] = (i + e) / -o;
  else for (let e = 0; e < s; ++e) c[e] = (i + e) * o;
  return c;
}
function _(e, t, n) {
  return ((t = +t), (e = +e), (n = +n), h(e, t, n)[2]);
}
function v(e, t, n) {
  ((t = +t), (e = +e), (n = +n));
  let r = t < e,
    i = r ? _(t, e, n) : _(e, t, n);
  return (r ? -1 : 1) * (i < 0 ? 1 / -i : i);
}
function y(e, t) {
  let n;
  if (t === void 0) for (let t of e) t != null && (n < t || (n === void 0 && t >= t)) && (n = t);
  else {
    let r = -1;
    for (let i of e) (i = t(i, ++r, e)) != null && (n < i || (n === void 0 && i >= i)) && (n = i);
  }
  return n;
}
function b(e, t) {
  let n;
  if (t === void 0) for (let t of e) t != null && (n > t || (n === void 0 && t >= t)) && (n = t);
  else {
    let r = -1;
    for (let i of e) (i = t(i, ++r, e)) != null && (n > i || (n === void 0 && i >= i)) && (n = i);
  }
  return n;
}
function ee(e, t) {
  let n,
    r = -1,
    i = -1;
  if (t === void 0)
    for (let t of e) (++i, t != null && (n > t || (n === void 0 && t >= t)) && ((n = t), (r = i)));
  else
    for (let a of e)
      (a = t(a, ++i, e)) != null && (n > a || (n === void 0 && a >= a)) && ((n = a), (r = i));
  return r;
}
function x(e, t, n) {
  ((e = +e), (t = +t), (n = (i = arguments.length) < 2 ? ((t = e), (e = 0), 1) : i < 3 ? 1 : +n));
  for (var r = -1, i = Math.max(0, Math.ceil((t - e) / n)) | 0, a = Array(i); ++r < i; )
    a[r] = e + r * n;
  return a;
}
function S(e, t, n) {
  ((e.prototype = t.prototype = n), (n.constructor = e));
}
function C(e, t) {
  var n = Object.create(e.prototype);
  for (var r in t) n[r] = t[r];
  return n;
}
function w() {}
var T = 0.7,
  E = 1 / T,
  D = `\\s*([+-]?\\d+)\\s*`,
  O = `\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*`,
  k = `\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*`,
  te = /^#([0-9a-f]{3,8})$/,
  ne = RegExp(`^rgb\\(${D},${D},${D}\\)$`),
  re = RegExp(`^rgb\\(${k},${k},${k}\\)$`),
  ie = RegExp(`^rgba\\(${D},${D},${D},${O}\\)$`),
  ae = RegExp(`^rgba\\(${k},${k},${k},${O}\\)$`),
  oe = RegExp(`^hsl\\(${O},${k},${k}\\)$`),
  se = RegExp(`^hsla\\(${O},${k},${k},${O}\\)$`),
  ce = {
    aliceblue: 0xf0f8ff,
    antiquewhite: 0xfaebd7,
    aqua: 65535,
    aquamarine: 8388564,
    azure: 0xf0ffff,
    beige: 0xf5f5dc,
    bisque: 0xffe4c4,
    black: 0,
    blanchedalmond: 0xffebcd,
    blue: 255,
    blueviolet: 9055202,
    brown: 0xa52a2a,
    burlywood: 0xdeb887,
    cadetblue: 6266528,
    chartreuse: 8388352,
    chocolate: 0xd2691e,
    coral: 0xff7f50,
    cornflowerblue: 6591981,
    cornsilk: 0xfff8dc,
    crimson: 0xdc143c,
    cyan: 65535,
    darkblue: 139,
    darkcyan: 35723,
    darkgoldenrod: 0xb8860b,
    darkgray: 0xa9a9a9,
    darkgreen: 25600,
    darkgrey: 0xa9a9a9,
    darkkhaki: 0xbdb76b,
    darkmagenta: 9109643,
    darkolivegreen: 5597999,
    darkorange: 0xff8c00,
    darkorchid: 0x9932cc,
    darkred: 9109504,
    darksalmon: 0xe9967a,
    darkseagreen: 9419919,
    darkslateblue: 4734347,
    darkslategray: 3100495,
    darkslategrey: 3100495,
    darkturquoise: 52945,
    darkviolet: 9699539,
    deeppink: 0xff1493,
    deepskyblue: 49151,
    dimgray: 6908265,
    dimgrey: 6908265,
    dodgerblue: 2003199,
    firebrick: 0xb22222,
    floralwhite: 0xfffaf0,
    forestgreen: 2263842,
    fuchsia: 0xff00ff,
    gainsboro: 0xdcdcdc,
    ghostwhite: 0xf8f8ff,
    gold: 0xffd700,
    goldenrod: 0xdaa520,
    gray: 8421504,
    green: 32768,
    greenyellow: 0xadff2f,
    grey: 8421504,
    honeydew: 0xf0fff0,
    hotpink: 0xff69b4,
    indianred: 0xcd5c5c,
    indigo: 4915330,
    ivory: 0xfffff0,
    khaki: 0xf0e68c,
    lavender: 0xe6e6fa,
    lavenderblush: 0xfff0f5,
    lawngreen: 8190976,
    lemonchiffon: 0xfffacd,
    lightblue: 0xadd8e6,
    lightcoral: 0xf08080,
    lightcyan: 0xe0ffff,
    lightgoldenrodyellow: 0xfafad2,
    lightgray: 0xd3d3d3,
    lightgreen: 9498256,
    lightgrey: 0xd3d3d3,
    lightpink: 0xffb6c1,
    lightsalmon: 0xffa07a,
    lightseagreen: 2142890,
    lightskyblue: 8900346,
    lightslategray: 7833753,
    lightslategrey: 7833753,
    lightsteelblue: 0xb0c4de,
    lightyellow: 0xffffe0,
    lime: 65280,
    limegreen: 3329330,
    linen: 0xfaf0e6,
    magenta: 0xff00ff,
    maroon: 8388608,
    mediumaquamarine: 6737322,
    mediumblue: 205,
    mediumorchid: 0xba55d3,
    mediumpurple: 9662683,
    mediumseagreen: 3978097,
    mediumslateblue: 8087790,
    mediumspringgreen: 64154,
    mediumturquoise: 4772300,
    mediumvioletred: 0xc71585,
    midnightblue: 1644912,
    mintcream: 0xf5fffa,
    mistyrose: 0xffe4e1,
    moccasin: 0xffe4b5,
    navajowhite: 0xffdead,
    navy: 128,
    oldlace: 0xfdf5e6,
    olive: 8421376,
    olivedrab: 7048739,
    orange: 0xffa500,
    orangered: 0xff4500,
    orchid: 0xda70d6,
    palegoldenrod: 0xeee8aa,
    palegreen: 0x98fb98,
    paleturquoise: 0xafeeee,
    palevioletred: 0xdb7093,
    papayawhip: 0xffefd5,
    peachpuff: 0xffdab9,
    peru: 0xcd853f,
    pink: 0xffc0cb,
    plum: 0xdda0dd,
    powderblue: 0xb0e0e6,
    purple: 8388736,
    rebeccapurple: 6697881,
    red: 0xff0000,
    rosybrown: 0xbc8f8f,
    royalblue: 4286945,
    saddlebrown: 9127187,
    salmon: 0xfa8072,
    sandybrown: 0xf4a460,
    seagreen: 3050327,
    seashell: 0xfff5ee,
    sienna: 0xa0522d,
    silver: 0xc0c0c0,
    skyblue: 8900331,
    slateblue: 6970061,
    slategray: 7372944,
    slategrey: 7372944,
    snow: 0xfffafa,
    springgreen: 65407,
    steelblue: 4620980,
    tan: 0xd2b48c,
    teal: 32896,
    thistle: 0xd8bfd8,
    tomato: 0xff6347,
    turquoise: 4251856,
    violet: 0xee82ee,
    wheat: 0xf5deb3,
    white: 0xffffff,
    whitesmoke: 0xf5f5f5,
    yellow: 0xffff00,
    yellowgreen: 0x9acd32,
  };
S(w, A, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: le,
  formatHex: le,
  formatHex8: ue,
  formatHsl: de,
  formatRgb: fe,
  toString: fe,
});
function le() {
  return this.rgb().formatHex();
}
function ue() {
  return this.rgb().formatHex8();
}
function de() {
  return Se(this).formatHsl();
}
function fe() {
  return this.rgb().formatRgb();
}
function A(e) {
  var t, n;
  return (
    (e = (e + ``).trim().toLowerCase()),
    (t = te.exec(e))
      ? ((n = t[1].length),
        (t = parseInt(t[1], 16)),
        n === 6
          ? pe(t)
          : n === 3
            ? new j(
                ((t >> 8) & 15) | ((t >> 4) & 240),
                ((t >> 4) & 15) | (t & 240),
                ((t & 15) << 4) | (t & 15),
                1,
              )
            : n === 8
              ? me((t >> 24) & 255, (t >> 16) & 255, (t >> 8) & 255, (t & 255) / 255)
              : n === 4
                ? me(
                    ((t >> 12) & 15) | ((t >> 8) & 240),
                    ((t >> 8) & 15) | ((t >> 4) & 240),
                    ((t >> 4) & 15) | (t & 240),
                    (((t & 15) << 4) | (t & 15)) / 255,
                  )
                : null)
      : (t = ne.exec(e))
        ? new j(t[1], t[2], t[3], 1)
        : (t = re.exec(e))
          ? new j((t[1] * 255) / 100, (t[2] * 255) / 100, (t[3] * 255) / 100, 1)
          : (t = ie.exec(e))
            ? me(t[1], t[2], t[3], t[4])
            : (t = ae.exec(e))
              ? me((t[1] * 255) / 100, (t[2] * 255) / 100, (t[3] * 255) / 100, t[4])
              : (t = oe.exec(e))
                ? xe(t[1], t[2] / 100, t[3] / 100, 1)
                : (t = se.exec(e))
                  ? xe(t[1], t[2] / 100, t[3] / 100, t[4])
                  : ce.hasOwnProperty(e)
                    ? pe(ce[e])
                    : e === `transparent`
                      ? new j(NaN, NaN, NaN, 0)
                      : null
  );
}
function pe(e) {
  return new j((e >> 16) & 255, (e >> 8) & 255, e & 255, 1);
}
function me(e, t, n, r) {
  return (r <= 0 && (e = t = n = NaN), new j(e, t, n, r));
}
function he(e) {
  return (
    e instanceof w || (e = A(e)),
    e ? ((e = e.rgb()), new j(e.r, e.g, e.b, e.opacity)) : new j()
  );
}
function ge(e, t, n, r) {
  return arguments.length === 1 ? he(e) : new j(e, t, n, r ?? 1);
}
function j(e, t, n, r) {
  ((this.r = +e), (this.g = +t), (this.b = +n), (this.opacity = +r));
}
S(
  j,
  ge,
  C(w, {
    brighter(e) {
      return (
        (e = e == null ? E : E ** +e),
        new j(this.r * e, this.g * e, this.b * e, this.opacity)
      );
    },
    darker(e) {
      return (
        (e = e == null ? T : T ** +e),
        new j(this.r * e, this.g * e, this.b * e, this.opacity)
      );
    },
    rgb() {
      return this;
    },
    clamp() {
      return new j(M(this.r), M(this.g), M(this.b), be(this.opacity));
    },
    displayable() {
      return (
        -0.5 <= this.r &&
        this.r < 255.5 &&
        -0.5 <= this.g &&
        this.g < 255.5 &&
        -0.5 <= this.b &&
        this.b < 255.5 &&
        0 <= this.opacity &&
        this.opacity <= 1
      );
    },
    hex: _e,
    formatHex: _e,
    formatHex8: ve,
    formatRgb: ye,
    toString: ye,
  }),
);
function _e() {
  return `#${N(this.r)}${N(this.g)}${N(this.b)}`;
}
function ve() {
  return `#${N(this.r)}${N(this.g)}${N(this.b)}${N((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function ye() {
  let e = be(this.opacity);
  return `${e === 1 ? `rgb(` : `rgba(`}${M(this.r)}, ${M(this.g)}, ${M(this.b)}${e === 1 ? `)` : `, ${e})`}`;
}
function be(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function M(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function N(e) {
  return ((e = M(e)), (e < 16 ? `0` : ``) + e.toString(16));
}
function xe(e, t, n, r) {
  return (
    r <= 0 ? (e = t = n = NaN) : n <= 0 || n >= 1 ? (e = t = NaN) : t <= 0 && (e = NaN),
    new P(e, t, n, r)
  );
}
function Se(e) {
  if (e instanceof P) return new P(e.h, e.s, e.l, e.opacity);
  if ((e instanceof w || (e = A(e)), !e)) return new P();
  if (e instanceof P) return e;
  e = e.rgb();
  var t = e.r / 255,
    n = e.g / 255,
    r = e.b / 255,
    i = Math.min(t, n, r),
    a = Math.max(t, n, r),
    o = NaN,
    s = a - i,
    c = (a + i) / 2;
  return (
    s
      ? ((o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4),
        (s /= c < 0.5 ? a + i : 2 - a - i),
        (o *= 60))
      : (s = c > 0 && c < 1 ? 0 : o),
    new P(o, s, c, e.opacity)
  );
}
function Ce(e, t, n, r) {
  return arguments.length === 1 ? Se(e) : new P(e, t, n, r ?? 1);
}
function P(e, t, n, r) {
  ((this.h = +e), (this.s = +t), (this.l = +n), (this.opacity = +r));
}
S(
  P,
  Ce,
  C(w, {
    brighter(e) {
      return ((e = e == null ? E : E ** +e), new P(this.h, this.s, this.l * e, this.opacity));
    },
    darker(e) {
      return ((e = e == null ? T : T ** +e), new P(this.h, this.s, this.l * e, this.opacity));
    },
    rgb() {
      var e = (this.h % 360) + (this.h < 0) * 360,
        t = isNaN(e) || isNaN(this.s) ? 0 : this.s,
        n = this.l,
        r = n + (n < 0.5 ? n : 1 - n) * t,
        i = 2 * n - r;
      return new j(
        Ee(e >= 240 ? e - 240 : e + 120, i, r),
        Ee(e, i, r),
        Ee(e < 120 ? e + 240 : e - 120, i, r),
        this.opacity,
      );
    },
    clamp() {
      return new P(we(this.h), Te(this.s), Te(this.l), be(this.opacity));
    },
    displayable() {
      return (
        ((0 <= this.s && this.s <= 1) || isNaN(this.s)) &&
        0 <= this.l &&
        this.l <= 1 &&
        0 <= this.opacity &&
        this.opacity <= 1
      );
    },
    formatHsl() {
      let e = be(this.opacity);
      return `${e === 1 ? `hsl(` : `hsla(`}${we(this.h)}, ${Te(this.s) * 100}%, ${Te(this.l) * 100}%${e === 1 ? `)` : `, ${e})`}`;
    },
  }),
);
function we(e) {
  return ((e = (e || 0) % 360), e < 0 ? e + 360 : e);
}
function Te(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function Ee(e, t, n) {
  return (
    (e < 60 ? t + ((n - t) * e) / 60 : e < 180 ? n : e < 240 ? t + ((n - t) * (240 - e)) / 60 : t) *
    255
  );
}
var De = Math.PI / 180,
  Oe = 180 / Math.PI,
  ke = 18,
  Ae = 0.96422,
  je = 1,
  Me = 0.82521,
  Ne = 4 / 29,
  Pe = 6 / 29,
  Fe = 3 * Pe * Pe,
  Ie = Pe * Pe * Pe;
function Le(e) {
  if (e instanceof F) return new F(e.l, e.a, e.b, e.opacity);
  if (e instanceof I) return Ge(e);
  e instanceof j || (e = he(e));
  var t = He(e.r),
    n = He(e.g),
    r = He(e.b),
    i = ze((0.2225045 * t + 0.7168786 * n + 0.0606169 * r) / je),
    a,
    o;
  return (
    t === n && n === r
      ? (a = o = i)
      : ((a = ze((0.4360747 * t + 0.3850649 * n + 0.1430804 * r) / Ae)),
        (o = ze((0.0139322 * t + 0.0971045 * n + 0.7141733 * r) / Me))),
    new F(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity)
  );
}
function Re(e, t, n, r) {
  return arguments.length === 1 ? Le(e) : new F(e, t, n, r ?? 1);
}
function F(e, t, n, r) {
  ((this.l = +e), (this.a = +t), (this.b = +n), (this.opacity = +r));
}
S(
  F,
  Re,
  C(w, {
    brighter(e) {
      return new F(this.l + ke * (e ?? 1), this.a, this.b, this.opacity);
    },
    darker(e) {
      return new F(this.l - ke * (e ?? 1), this.a, this.b, this.opacity);
    },
    rgb() {
      var e = (this.l + 16) / 116,
        t = isNaN(this.a) ? e : e + this.a / 500,
        n = isNaN(this.b) ? e : e - this.b / 200;
      return (
        (t = Ae * Be(t)),
        (e = je * Be(e)),
        (n = Me * Be(n)),
        new j(
          Ve(3.1338561 * t - 1.6168667 * e - 0.4906146 * n),
          Ve(-0.9787684 * t + 1.9161415 * e + 0.033454 * n),
          Ve(0.0719453 * t - 0.2289914 * e + 1.4052427 * n),
          this.opacity,
        )
      );
    },
  }),
);
function ze(e) {
  return e > Ie ? e ** (1 / 3) : e / Fe + Ne;
}
function Be(e) {
  return e > Pe ? e * e * e : Fe * (e - Ne);
}
function Ve(e) {
  return 255 * (e <= 0.0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - 0.055);
}
function He(e) {
  return (e /= 255) <= 0.04045 ? e / 12.92 : ((e + 0.055) / 1.055) ** 2.4;
}
function Ue(e) {
  if (e instanceof I) return new I(e.h, e.c, e.l, e.opacity);
  if ((e instanceof F || (e = Le(e)), e.a === 0 && e.b === 0))
    return new I(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
  var t = Math.atan2(e.b, e.a) * Oe;
  return new I(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function We(e, t, n, r) {
  return arguments.length === 1 ? Ue(e) : new I(e, t, n, r ?? 1);
}
function I(e, t, n, r) {
  ((this.h = +e), (this.c = +t), (this.l = +n), (this.opacity = +r));
}
function Ge(e) {
  if (isNaN(e.h)) return new F(e.l, 0, 0, e.opacity);
  var t = e.h * De;
  return new F(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
S(
  I,
  We,
  C(w, {
    brighter(e) {
      return new I(this.h, this.c, this.l + ke * (e ?? 1), this.opacity);
    },
    darker(e) {
      return new I(this.h, this.c, this.l - ke * (e ?? 1), this.opacity);
    },
    rgb() {
      return Ge(this).rgb();
    },
  }),
);
var Ke = -0.14861,
  qe = 1.78277,
  Je = -0.29227,
  Ye = -0.90649,
  Xe = 1.97294,
  Ze = Xe * Ye,
  Qe = Xe * qe,
  $e = qe * Je - Ye * Ke;
function et(e) {
  if (e instanceof L) return new L(e.h, e.s, e.l, e.opacity);
  e instanceof j || (e = he(e));
  var t = e.r / 255,
    n = e.g / 255,
    r = e.b / 255,
    i = ($e * r + Ze * t - Qe * n) / ($e + Ze - Qe),
    a = r - i,
    o = (Xe * (n - i) - Je * a) / Ye,
    s = Math.sqrt(o * o + a * a) / (Xe * i * (1 - i)),
    c = s ? Math.atan2(o, a) * Oe - 120 : NaN;
  return new L(c < 0 ? c + 360 : c, s, i, e.opacity);
}
function tt(e, t, n, r) {
  return arguments.length === 1 ? et(e) : new L(e, t, n, r ?? 1);
}
function L(e, t, n, r) {
  ((this.h = +e), (this.s = +t), (this.l = +n), (this.opacity = +r));
}
S(
  L,
  tt,
  C(w, {
    brighter(e) {
      return ((e = e == null ? E : E ** +e), new L(this.h, this.s, this.l * e, this.opacity));
    },
    darker(e) {
      return ((e = e == null ? T : T ** +e), new L(this.h, this.s, this.l * e, this.opacity));
    },
    rgb() {
      var e = isNaN(this.h) ? 0 : (this.h + 120) * De,
        t = +this.l,
        n = isNaN(this.s) ? 0 : this.s * t * (1 - t),
        r = Math.cos(e),
        i = Math.sin(e);
      return new j(
        255 * (t + n * (Ke * r + qe * i)),
        255 * (t + n * (Je * r + Ye * i)),
        255 * (t + Xe * r * n),
        this.opacity,
      );
    },
  }),
);
function nt(e, t, n, r, i) {
  var a = e * e,
    o = a * e;
  return (
    ((1 - 3 * e + 3 * a - o) * t +
      (4 - 6 * a + 3 * o) * n +
      (1 + 3 * e + 3 * a - 3 * o) * r +
      o * i) /
    6
  );
}
function rt(e) {
  var t = e.length - 1;
  return function (n) {
    var r = n <= 0 ? (n = 0) : n >= 1 ? ((n = 1), t - 1) : Math.floor(n * t),
      i = e[r],
      a = e[r + 1],
      o = r > 0 ? e[r - 1] : 2 * i - a,
      s = r < t - 1 ? e[r + 2] : 2 * a - i;
    return nt((n - r / t) * t, o, i, a, s);
  };
}
var it = (e) => () => e;
function at(e, t) {
  return function (n) {
    return e + n * t;
  };
}
function ot(e, t, n) {
  return (
    (e **= +n),
    (t = t ** +n - e),
    (n = 1 / n),
    function (r) {
      return (e + r * t) ** +n;
    }
  );
}
function st(e, t) {
  var n = t - e;
  return n ? at(e, n > 180 || n < -180 ? n - 360 * Math.round(n / 360) : n) : it(isNaN(e) ? t : e);
}
function ct(e) {
  return (e = +e) == 1
    ? R
    : function (t, n) {
        return n - t ? ot(t, n, e) : it(isNaN(t) ? n : t);
      };
}
function R(e, t) {
  var n = t - e;
  return n ? at(e, n) : it(isNaN(e) ? t : e);
}
var lt = (function e(t) {
  var n = ct(t);
  function r(e, t) {
    var r = n((e = ge(e)).r, (t = ge(t)).r),
      i = n(e.g, t.g),
      a = n(e.b, t.b),
      o = R(e.opacity, t.opacity);
    return function (t) {
      return ((e.r = r(t)), (e.g = i(t)), (e.b = a(t)), (e.opacity = o(t)), e + ``);
    };
  }
  return ((r.gamma = e), r);
})(1);
function ut(e) {
  return function (t) {
    for (var n = t.length, r = Array(n), i = Array(n), a = Array(n), o = 0, s; o < n; ++o)
      ((s = ge(t[o])), (r[o] = s.r || 0), (i[o] = s.g || 0), (a[o] = s.b || 0));
    return (
      (r = e(r)),
      (i = e(i)),
      (a = e(a)),
      (s.opacity = 1),
      function (e) {
        return ((s.r = r(e)), (s.g = i(e)), (s.b = a(e)), s + ``);
      }
    );
  };
}
var dt = ut(rt);
function ft(e, t) {
  t ||= [];
  var n = e ? Math.min(t.length, e.length) : 0,
    r = t.slice(),
    i;
  return function (a) {
    for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
    return r;
  };
}
function pt(e) {
  return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function mt(e, t) {
  for (
    var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = Array(r), a = Array(n), o = 0;
    o < r;
    ++o
  )
    i[o] = St(e[o], t[o]);
  for (; o < n; ++o) a[o] = t[o];
  return function (e) {
    for (o = 0; o < r; ++o) a[o] = i[o](e);
    return a;
  };
}
function ht(e, t) {
  var n = new Date();
  return (
    (e = +e),
    (t = +t),
    function (r) {
      return (n.setTime(e * (1 - r) + t * r), n);
    }
  );
}
function z(e, t) {
  return (
    (e = +e),
    (t = +t),
    function (n) {
      return e * (1 - n) + t * n;
    }
  );
}
function gt(e, t) {
  var n = {},
    r = {},
    i;
  for (i in ((typeof e == `object` && e) || (e = {}), (typeof t == `object` && t) || (t = {}), t))
    i in e ? (n[i] = St(e[i], t[i])) : (r[i] = t[i]);
  return function (e) {
    for (i in n) r[i] = n[i](e);
    return r;
  };
}
var _t = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,
  vt = new RegExp(_t.source, `g`);
function yt(e) {
  return function () {
    return e;
  };
}
function bt(e) {
  return function (t) {
    return e(t) + ``;
  };
}
function xt(e, t) {
  var n = (_t.lastIndex = vt.lastIndex = 0),
    r,
    i,
    a,
    o = -1,
    s = [],
    c = [];
  for (e += ``, t += ``; (r = _t.exec(e)) && (i = vt.exec(t)); )
    ((a = i.index) > n && ((a = t.slice(n, a)), s[o] ? (s[o] += a) : (s[++o] = a)),
      (r = r[0]) === (i = i[0])
        ? s[o]
          ? (s[o] += i)
          : (s[++o] = i)
        : ((s[++o] = null), c.push({ i: o, x: z(r, i) })),
      (n = vt.lastIndex));
  return (
    n < t.length && ((a = t.slice(n)), s[o] ? (s[o] += a) : (s[++o] = a)),
    s.length < 2
      ? c[0]
        ? bt(c[0].x)
        : yt(t)
      : ((t = c.length),
        function (e) {
          for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
          return s.join(``);
        })
  );
}
function St(e, t) {
  var n = typeof t,
    r;
  return t == null || n === `boolean`
    ? it(t)
    : (n === `number`
        ? z
        : n === `string`
          ? (r = A(t))
            ? ((t = r), lt)
            : xt
          : t instanceof A
            ? lt
            : t instanceof Date
              ? ht
              : pt(t)
                ? ft
                : Array.isArray(t)
                  ? mt
                  : (typeof t.valueOf != `function` && typeof t.toString != `function`) || isNaN(t)
                    ? gt
                    : z)(e, t);
}
function Ct(e, t) {
  return (
    (e = +e),
    (t = +t),
    function (n) {
      return Math.round(e * (1 - n) + t * n);
    }
  );
}
var wt = 180 / Math.PI,
  Tt = { translateX: 0, translateY: 0, rotate: 0, skewX: 0, scaleX: 1, scaleY: 1 };
function Et(e, t, n, r, i, a) {
  var o, s, c;
  return (
    (o = Math.sqrt(e * e + t * t)) && ((e /= o), (t /= o)),
    (c = e * n + t * r) && ((n -= e * c), (r -= t * c)),
    (s = Math.sqrt(n * n + r * r)) && ((n /= s), (r /= s), (c /= s)),
    e * r < t * n && ((e = -e), (t = -t), (c = -c), (o = -o)),
    {
      translateX: i,
      translateY: a,
      rotate: Math.atan2(t, e) * wt,
      skewX: Math.atan(c) * wt,
      scaleX: o,
      scaleY: s,
    }
  );
}
var Dt;
function Ot(e) {
  let t = new (typeof DOMMatrix == `function` ? DOMMatrix : WebKitCSSMatrix)(e + ``);
  return t.isIdentity ? Tt : Et(t.a, t.b, t.c, t.d, t.e, t.f);
}
function kt(e) {
  return e == null ||
    ((Dt ||= document.createElementNS(`http://www.w3.org/2000/svg`, `g`)),
    Dt.setAttribute(`transform`, e),
    !(e = Dt.transform.baseVal.consolidate()))
    ? Tt
    : ((e = e.matrix), Et(e.a, e.b, e.c, e.d, e.e, e.f));
}
function At(e, t, n, r) {
  function i(e) {
    return e.length ? e.pop() + ` ` : ``;
  }
  function a(e, r, i, a, o, s) {
    if (e !== i || r !== a) {
      var c = o.push(`translate(`, null, t, null, n);
      s.push({ i: c - 4, x: z(e, i) }, { i: c - 2, x: z(r, a) });
    } else (i || a) && o.push(`translate(` + i + t + a + n);
  }
  function o(e, t, n, a) {
    e === t
      ? t && n.push(i(n) + `rotate(` + t + r)
      : (e - t > 180 ? (t += 360) : t - e > 180 && (e += 360),
        a.push({ i: n.push(i(n) + `rotate(`, null, r) - 2, x: z(e, t) }));
  }
  function s(e, t, n, a) {
    e === t
      ? t && n.push(i(n) + `skewX(` + t + r)
      : a.push({ i: n.push(i(n) + `skewX(`, null, r) - 2, x: z(e, t) });
  }
  function c(e, t, n, r, a, o) {
    if (e !== n || t !== r) {
      var s = a.push(i(a) + `scale(`, null, `,`, null, `)`);
      o.push({ i: s - 4, x: z(e, n) }, { i: s - 2, x: z(t, r) });
    } else (n !== 1 || r !== 1) && a.push(i(a) + `scale(` + n + `,` + r + `)`);
  }
  return function (t, n) {
    var r = [],
      i = [];
    return (
      (t = e(t)),
      (n = e(n)),
      a(t.translateX, t.translateY, n.translateX, n.translateY, r, i),
      o(t.rotate, n.rotate, r, i),
      s(t.skewX, n.skewX, r, i),
      c(t.scaleX, t.scaleY, n.scaleX, n.scaleY, r, i),
      (t = n = null),
      function (e) {
        for (var t = -1, n = i.length, a; ++t < n; ) r[(a = i[t]).i] = a.x(e);
        return r.join(``);
      }
    );
  };
}
var jt = At(Ot, `px, `, `px)`, `deg)`),
  Mt = At(kt, `, `, `)`, `)`),
  Nt = 1e-12;
function Pt(e) {
  return ((e = Math.exp(e)) + 1 / e) / 2;
}
function Ft(e) {
  return ((e = Math.exp(e)) - 1 / e) / 2;
}
function It(e) {
  return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
var Lt = (function e(t, n, r) {
  function i(e, i) {
    var a = e[0],
      o = e[1],
      s = e[2],
      c = i[0],
      l = i[1],
      u = i[2],
      d = c - a,
      f = l - o,
      p = d * d + f * f,
      m,
      h;
    if (p < Nt)
      ((h = Math.log(u / s) / t),
        (m = function (e) {
          return [a + e * d, o + e * f, s * Math.exp(t * e * h)];
        }));
    else {
      var g = Math.sqrt(p),
        _ = (u * u - s * s + r * p) / (2 * s * n * g),
        v = (u * u - s * s - r * p) / (2 * u * n * g),
        y = Math.log(Math.sqrt(_ * _ + 1) - _);
      ((h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t),
        (m = function (e) {
          var r = e * h,
            i = Pt(y),
            c = (s / (n * g)) * (i * It(t * r + y) - Ft(y));
          return [a + c * d, o + c * f, (s * i) / Pt(t * r + y)];
        }));
    }
    return ((m.duration = (Math.abs(h) * 1e3 * t) / Math.SQRT2), m);
  }
  return (
    (i.rho = function (t) {
      var n = Math.max(0.001, +t),
        r = n * n;
      return e(n, r, r * r);
    }),
    i
  );
})(Math.SQRT2, 2, 4);
function Rt(e) {
  return function (t, n) {
    var r = e((t = We(t)).h, (n = We(n)).h),
      i = R(t.c, n.c),
      a = R(t.l, n.l),
      o = R(t.opacity, n.opacity);
    return function (e) {
      return ((t.h = r(e)), (t.c = i(e)), (t.l = a(e)), (t.opacity = o(e)), t + ``);
    };
  };
}
var zt = Rt(st);
function Bt(e) {
  return (function t(n) {
    n = +n;
    function r(t, r) {
      var i = e((t = tt(t)).h, (r = tt(r)).h),
        a = R(t.s, r.s),
        o = R(t.l, r.l),
        s = R(t.opacity, r.opacity);
      return function (e) {
        return ((t.h = i(e)), (t.s = a(e)), (t.l = o(e ** +n)), (t.opacity = s(e)), t + ``);
      };
    }
    return ((r.gamma = t), r);
  })(1);
}
Bt(st);
var Vt = Bt(R);
function Ht(e) {
  return Math.abs((e = Math.round(e))) >= 1e21
    ? e.toLocaleString(`en`).replace(/,/g, ``)
    : e.toString(10);
}
function Ut(e, t) {
  if (!isFinite(e) || e === 0) return null;
  var n = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf(`e`),
    r = e.slice(0, n);
  return [r.length > 1 ? r[0] + r.slice(2) : r, +e.slice(n + 1)];
}
function B(e) {
  return ((e = Ut(Math.abs(e))), e ? e[1] : NaN);
}
function Wt(e, t) {
  return function (n, r) {
    for (
      var i = n.length, a = [], o = 0, s = e[0], c = 0;
      i > 0 &&
      s > 0 &&
      (c + s + 1 > r && (s = Math.max(1, r - c)),
      a.push(n.substring((i -= s), i + s)),
      !((c += s + 1) > r));
    )
      s = e[(o = (o + 1) % e.length)];
    return a.reverse().join(t);
  };
}
function Gt(e) {
  return function (t) {
    return t.replace(/[0-9]/g, function (t) {
      return e[+t];
    });
  };
}
var Kt = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function qt(e) {
  if (!(t = Kt.exec(e))) throw Error(`invalid format: ` + e);
  var t;
  return new Jt({
    fill: t[1],
    align: t[2],
    sign: t[3],
    symbol: t[4],
    zero: t[5],
    width: t[6],
    comma: t[7],
    precision: t[8] && t[8].slice(1),
    trim: t[9],
    type: t[10],
  });
}
qt.prototype = Jt.prototype;
function Jt(e) {
  ((this.fill = e.fill === void 0 ? ` ` : e.fill + ``),
    (this.align = e.align === void 0 ? `>` : e.align + ``),
    (this.sign = e.sign === void 0 ? `-` : e.sign + ``),
    (this.symbol = e.symbol === void 0 ? `` : e.symbol + ``),
    (this.zero = !!e.zero),
    (this.width = e.width === void 0 ? void 0 : +e.width),
    (this.comma = !!e.comma),
    (this.precision = e.precision === void 0 ? void 0 : +e.precision),
    (this.trim = !!e.trim),
    (this.type = e.type === void 0 ? `` : e.type + ``));
}
Jt.prototype.toString = function () {
  return (
    this.fill +
    this.align +
    this.sign +
    this.symbol +
    (this.zero ? `0` : ``) +
    (this.width === void 0 ? `` : Math.max(1, this.width | 0)) +
    (this.comma ? `,` : ``) +
    (this.precision === void 0 ? `` : `.` + Math.max(0, this.precision | 0)) +
    (this.trim ? `~` : ``) +
    this.type
  );
};
function Yt(e) {
  e: for (var t = e.length, n = 1, r = -1, i; n < t; ++n)
    switch (e[n]) {
      case `.`:
        r = i = n;
        break;
      case `0`:
        (r === 0 && (r = n), (i = n));
        break;
      default:
        if (!+e[n]) break e;
        r > 0 && (r = 0);
    }
  return r > 0 ? e.slice(0, r) + e.slice(i + 1) : e;
}
var Xt;
function Zt(e, t) {
  var n = Ut(e, t);
  if (!n) return ((Xt = void 0), e.toPrecision(t));
  var r = n[0],
    i = n[1],
    a = i - (Xt = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1,
    o = r.length;
  return a === o
    ? r
    : a > o
      ? r + Array(a - o + 1).join(`0`)
      : a > 0
        ? r.slice(0, a) + `.` + r.slice(a)
        : `0.` + Array(1 - a).join(`0`) + Ut(e, Math.max(0, t + a - 1))[0];
}
function Qt(e, t) {
  var n = Ut(e, t);
  if (!n) return e + ``;
  var r = n[0],
    i = n[1];
  return i < 0
    ? `0.` + Array(-i).join(`0`) + r
    : r.length > i + 1
      ? r.slice(0, i + 1) + `.` + r.slice(i + 1)
      : r + Array(i - r.length + 2).join(`0`);
}
var $t = {
  "%": (e, t) => (e * 100).toFixed(t),
  b: (e) => Math.round(e).toString(2),
  c: (e) => e + ``,
  d: Ht,
  e: (e, t) => e.toExponential(t),
  f: (e, t) => e.toFixed(t),
  g: (e, t) => e.toPrecision(t),
  o: (e) => Math.round(e).toString(8),
  p: (e, t) => Qt(e * 100, t),
  r: Qt,
  s: Zt,
  X: (e) => Math.round(e).toString(16).toUpperCase(),
  x: (e) => Math.round(e).toString(16),
};
function en(e) {
  return e;
}
var tn = Array.prototype.map,
  nn = [`y`, `z`, `a`, `f`, `p`, `n`, `µ`, `m`, ``, `k`, `M`, `G`, `T`, `P`, `E`, `Z`, `Y`];
function rn(e) {
  var t =
      e.grouping === void 0 || e.thousands === void 0
        ? en
        : Wt(tn.call(e.grouping, Number), e.thousands + ``),
    n = e.currency === void 0 ? `` : e.currency[0] + ``,
    r = e.currency === void 0 ? `` : e.currency[1] + ``,
    i = e.decimal === void 0 ? `.` : e.decimal + ``,
    a = e.numerals === void 0 ? en : Gt(tn.call(e.numerals, String)),
    o = e.percent === void 0 ? `%` : e.percent + ``,
    s = e.minus === void 0 ? `−` : e.minus + ``,
    c = e.nan === void 0 ? `NaN` : e.nan + ``;
  function l(e, l) {
    e = qt(e);
    var u = e.fill,
      d = e.align,
      f = e.sign,
      p = e.symbol,
      m = e.zero,
      h = e.width,
      g = e.comma,
      _ = e.precision,
      v = e.trim,
      y = e.type;
    (y === `n` ? ((g = !0), (y = `g`)) : $t[y] || (_ === void 0 && (_ = 12), (v = !0), (y = `g`)),
      (m || (u === `0` && d === `=`)) && ((m = !0), (u = `0`), (d = `=`)));
    var b =
        (l && l.prefix !== void 0 ? l.prefix : ``) +
        (p === `$` ? n : p === `#` && /[boxX]/.test(y) ? `0` + y.toLowerCase() : ``),
      ee = (p === `$` ? r : /[%p]/.test(y) ? o : ``) + (l && l.suffix !== void 0 ? l.suffix : ``),
      x = $t[y],
      S = /[defgprs%]/.test(y);
    _ =
      _ === void 0
        ? 6
        : /[gprs]/.test(y)
          ? Math.max(1, Math.min(21, _))
          : Math.max(0, Math.min(20, _));
    function C(e) {
      var n = b,
        r = ee,
        o,
        l,
        p;
      if (y === `c`) ((r = x(e) + r), (e = ``));
      else {
        e = +e;
        var C = e < 0 || 1 / e < 0;
        if (
          ((e = isNaN(e) ? c : x(Math.abs(e), _)),
          v && (e = Yt(e)),
          C && +e == 0 && f !== `+` && (C = !1),
          (n = (C ? (f === `(` ? f : s) : f === `-` || f === `(` ? `` : f) + n),
          (r =
            (y === `s` && !isNaN(e) && Xt !== void 0 ? nn[8 + Xt / 3] : ``) +
            r +
            (C && f === `(` ? `)` : ``)),
          S)
        ) {
          for (o = -1, l = e.length; ++o < l; )
            if (((p = e.charCodeAt(o)), 48 > p || p > 57)) {
              ((r = (p === 46 ? i + e.slice(o + 1) : e.slice(o)) + r), (e = e.slice(0, o)));
              break;
            }
        }
      }
      g && !m && (e = t(e, 1 / 0));
      var w = n.length + e.length + r.length,
        T = w < h ? Array(h - w + 1).join(u) : ``;
      switch ((g && m && ((e = t(T + e, T.length ? h - r.length : 1 / 0)), (T = ``)), d)) {
        case `<`:
          e = n + e + r + T;
          break;
        case `=`:
          e = n + T + e + r;
          break;
        case `^`:
          e = T.slice(0, (w = T.length >> 1)) + n + e + r + T.slice(w);
          break;
        default:
          e = T + n + e + r;
      }
      return a(e);
    }
    return (
      (C.toString = function () {
        return e + ``;
      }),
      C
    );
  }
  function u(e, t) {
    var n = Math.max(-8, Math.min(8, Math.floor(B(t) / 3))) * 3,
      r = 10 ** -n,
      i = l(((e = qt(e)), (e.type = `f`), e), { suffix: nn[8 + n / 3] });
    return function (e) {
      return i(r * e);
    };
  }
  return { format: l, formatPrefix: u };
}
var an, on, sn;
cn({ thousands: `,`, grouping: [3], currency: [`$`, ``] });
function cn(e) {
  return ((an = rn(e)), (on = an.format), (sn = an.formatPrefix), an);
}
function ln(e) {
  return Math.max(0, -B(Math.abs(e)));
}
function un(e, t) {
  return Math.max(0, Math.max(-8, Math.min(8, Math.floor(B(t) / 3))) * 3 - B(Math.abs(e)));
}
function dn(e, t) {
  return ((e = Math.abs(e)), (t = Math.abs(t) - e), Math.max(0, B(t) - B(e)) + 1);
}
var fn = new Date(),
  pn = new Date();
function V(e, t, n, r) {
  function i(t) {
    return (e((t = arguments.length === 0 ? new Date() : new Date(+t))), t);
  }
  return (
    (i.floor = (t) => (e((t = new Date(+t))), t)),
    (i.ceil = (n) => (e((n = new Date(n - 1))), t(n, 1), e(n), n)),
    (i.round = (e) => {
      let t = i(e),
        n = i.ceil(e);
      return e - t < n - e ? t : n;
    }),
    (i.offset = (e, n) => (t((e = new Date(+e)), n == null ? 1 : Math.floor(n)), e)),
    (i.range = (n, r, a) => {
      let o = [];
      if (((n = i.ceil(n)), (a = a == null ? 1 : Math.floor(a)), !(n < r) || !(a > 0))) return o;
      let s;
      do (o.push((s = new Date(+n))), t(n, a), e(n));
      while (s < n && n < r);
      return o;
    }),
    (i.filter = (n) =>
      V(
        (t) => {
          if (t >= t) for (; e(t), !n(t); ) t.setTime(t - 1);
        },
        (e, r) => {
          if (e >= e) {
            if (r < 0) for (; ++r <= 0; ) for (; t(e, -1), !n(e); );
            else for (; --r >= 0; ) for (; t(e, 1), !n(e); );
          }
        },
      )),
    n &&
      ((i.count = (t, r) => (fn.setTime(+t), pn.setTime(+r), e(fn), e(pn), Math.floor(n(fn, pn)))),
      (i.every = (e) => (
        (e = Math.floor(e)),
        !isFinite(e) || !(e > 0)
          ? null
          : e > 1
            ? i.filter(r ? (t) => r(t) % e === 0 : (t) => i.count(0, t) % e === 0)
            : i
      ))),
    i
  );
}
var mn = V(
  () => {},
  (e, t) => {
    e.setTime(+e + t);
  },
  (e, t) => t - e,
);
((mn.every = (e) => (
  (e = Math.floor(e)),
  !isFinite(e) || !(e > 0)
    ? null
    : e > 1
      ? V(
          (t) => {
            t.setTime(Math.floor(t / e) * e);
          },
          (t, n) => {
            t.setTime(+t + n * e);
          },
          (t, n) => (n - t) / e,
        )
      : mn
)),
  mn.range);
var H = 1e3,
  U = H * 60,
  W = U * 60,
  G = W * 24,
  hn = G * 7,
  gn = G * 30,
  _n = G * 365,
  K = V(
    (e) => {
      e.setTime(e - e.getMilliseconds());
    },
    (e, t) => {
      e.setTime(+e + t * H);
    },
    (e, t) => (t - e) / H,
    (e) => e.getUTCSeconds(),
  );
K.range;
var vn = V(
  (e) => {
    e.setTime(e - e.getMilliseconds() - e.getSeconds() * H);
  },
  (e, t) => {
    e.setTime(+e + t * U);
  },
  (e, t) => (t - e) / U,
  (e) => e.getMinutes(),
);
vn.range;
var yn = V(
  (e) => {
    e.setUTCSeconds(0, 0);
  },
  (e, t) => {
    e.setTime(+e + t * U);
  },
  (e, t) => (t - e) / U,
  (e) => e.getUTCMinutes(),
);
yn.range;
var bn = V(
  (e) => {
    e.setTime(e - e.getMilliseconds() - e.getSeconds() * H - e.getMinutes() * U);
  },
  (e, t) => {
    e.setTime(+e + t * W);
  },
  (e, t) => (t - e) / W,
  (e) => e.getHours(),
);
bn.range;
var xn = V(
  (e) => {
    e.setUTCMinutes(0, 0, 0);
  },
  (e, t) => {
    e.setTime(+e + t * W);
  },
  (e, t) => (t - e) / W,
  (e) => e.getUTCHours(),
);
xn.range;
var Sn = V(
  (e) => e.setHours(0, 0, 0, 0),
  (e, t) => e.setDate(e.getDate() + t),
  (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * U) / G,
  (e) => e.getDate() - 1,
);
Sn.range;
var Cn = V(
  (e) => {
    e.setUTCHours(0, 0, 0, 0);
  },
  (e, t) => {
    e.setUTCDate(e.getUTCDate() + t);
  },
  (e, t) => (t - e) / G,
  (e) => e.getUTCDate() - 1,
);
Cn.range;
var wn = V(
  (e) => {
    e.setUTCHours(0, 0, 0, 0);
  },
  (e, t) => {
    e.setUTCDate(e.getUTCDate() + t);
  },
  (e, t) => (t - e) / G,
  (e) => Math.floor(e / G),
);
wn.range;
function q(e) {
  return V(
    (t) => {
      (t.setDate(t.getDate() - ((t.getDay() + 7 - e) % 7)), t.setHours(0, 0, 0, 0));
    },
    (e, t) => {
      e.setDate(e.getDate() + t * 7);
    },
    (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * U) / hn,
  );
}
var Tn = q(0),
  En = q(1),
  Dn = q(2),
  On = q(3),
  J = q(4),
  kn = q(5),
  An = q(6);
(Tn.range, En.range, Dn.range, On.range, J.range, kn.range, An.range);
function Y(e) {
  return V(
    (t) => {
      (t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 7 - e) % 7)), t.setUTCHours(0, 0, 0, 0));
    },
    (e, t) => {
      e.setUTCDate(e.getUTCDate() + t * 7);
    },
    (e, t) => (t - e) / hn,
  );
}
var jn = Y(0),
  Mn = Y(1),
  Nn = Y(2),
  Pn = Y(3),
  Fn = Y(4),
  In = Y(5),
  Ln = Y(6);
(jn.range, Mn.range, Nn.range, Pn.range, Fn.range, In.range, Ln.range);
var Rn = V(
  (e) => {
    (e.setDate(1), e.setHours(0, 0, 0, 0));
  },
  (e, t) => {
    e.setMonth(e.getMonth() + t);
  },
  (e, t) => t.getMonth() - e.getMonth() + (t.getFullYear() - e.getFullYear()) * 12,
  (e) => e.getMonth(),
);
Rn.range;
var zn = V(
  (e) => {
    (e.setUTCDate(1), e.setUTCHours(0, 0, 0, 0));
  },
  (e, t) => {
    e.setUTCMonth(e.getUTCMonth() + t);
  },
  (e, t) => t.getUTCMonth() - e.getUTCMonth() + (t.getUTCFullYear() - e.getUTCFullYear()) * 12,
  (e) => e.getUTCMonth(),
);
zn.range;
var X = V(
  (e) => {
    (e.setMonth(0, 1), e.setHours(0, 0, 0, 0));
  },
  (e, t) => {
    e.setFullYear(e.getFullYear() + t);
  },
  (e, t) => t.getFullYear() - e.getFullYear(),
  (e) => e.getFullYear(),
);
((X.every = (e) =>
  !isFinite((e = Math.floor(e))) || !(e > 0)
    ? null
    : V(
        (t) => {
          (t.setFullYear(Math.floor(t.getFullYear() / e) * e),
            t.setMonth(0, 1),
            t.setHours(0, 0, 0, 0));
        },
        (t, n) => {
          t.setFullYear(t.getFullYear() + n * e);
        },
      )),
  X.range);
var Z = V(
  (e) => {
    (e.setUTCMonth(0, 1), e.setUTCHours(0, 0, 0, 0));
  },
  (e, t) => {
    e.setUTCFullYear(e.getUTCFullYear() + t);
  },
  (e, t) => t.getUTCFullYear() - e.getUTCFullYear(),
  (e) => e.getUTCFullYear(),
);
((Z.every = (e) =>
  !isFinite((e = Math.floor(e))) || !(e > 0)
    ? null
    : V(
        (t) => {
          (t.setUTCFullYear(Math.floor(t.getUTCFullYear() / e) * e),
            t.setUTCMonth(0, 1),
            t.setUTCHours(0, 0, 0, 0));
        },
        (t, n) => {
          t.setUTCFullYear(t.getUTCFullYear() + n * e);
        },
      )),
  Z.range);
function Bn(e, t, r, i, a, o) {
  let s = [
    [K, 1, H],
    [K, 5, 5 * H],
    [K, 15, 15 * H],
    [K, 30, 30 * H],
    [o, 1, U],
    [o, 5, 5 * U],
    [o, 15, 15 * U],
    [o, 30, 30 * U],
    [a, 1, W],
    [a, 3, 3 * W],
    [a, 6, 6 * W],
    [a, 12, 12 * W],
    [i, 1, G],
    [i, 2, 2 * G],
    [r, 1, hn],
    [t, 1, gn],
    [t, 3, 3 * gn],
    [e, 1, _n],
  ];
  function c(e, t, n) {
    let r = t < e;
    r && ([e, t] = [t, e]);
    let i = n && typeof n.range == `function` ? n : l(e, t, n),
      a = i ? i.range(e, +t + 1) : [];
    return r ? a.reverse() : a;
  }
  function l(t, r, i) {
    let a = Math.abs(r - t) / i,
      o = n(([, , e]) => e).right(s, a);
    if (o === s.length) return e.every(v(t / _n, r / _n, i));
    if (o === 0) return mn.every(Math.max(v(t, r, i), 1));
    let [c, l] = s[a / s[o - 1][2] < s[o][2] / a ? o - 1 : o];
    return c.every(l);
  }
  return [c, l];
}
var [Vn, Hn] = Bn(Z, zn, jn, wn, xn, yn),
  [Un, Wn] = Bn(X, Rn, Tn, Sn, bn, vn);
function Gn(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(-1, e.m, e.d, e.H, e.M, e.S, e.L);
    return (t.setFullYear(e.y), t);
  }
  return new Date(e.y, e.m, e.d, e.H, e.M, e.S, e.L);
}
function Kn(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(Date.UTC(-1, e.m, e.d, e.H, e.M, e.S, e.L));
    return (t.setUTCFullYear(e.y), t);
  }
  return new Date(Date.UTC(e.y, e.m, e.d, e.H, e.M, e.S, e.L));
}
function qn(e, t, n) {
  return { y: e, m: t, d: n, H: 0, M: 0, S: 0, L: 0 };
}
function Jn(e) {
  var t = e.dateTime,
    n = e.date,
    r = e.time,
    i = e.periods,
    a = e.days,
    o = e.shortDays,
    s = e.months,
    c = e.shortMonths,
    l = $n(i),
    u = er(i),
    d = $n(a),
    f = er(a),
    p = $n(o),
    m = er(o),
    h = $n(s),
    g = er(s),
    _ = $n(c),
    v = er(c),
    y = {
      a: re,
      A: ie,
      b: ae,
      B: oe,
      c: null,
      d: xr,
      e: xr,
      f: Er,
      g: Lr,
      G: zr,
      H: Sr,
      I: Cr,
      j: wr,
      L: Tr,
      m: Dr,
      M: Or,
      p: se,
      q: ce,
      Q: ci,
      s: li,
      S: kr,
      u: Ar,
      U: jr,
      V: Nr,
      w: Pr,
      W: Fr,
      x: null,
      X: null,
      y: Ir,
      Y: Rr,
      Z: Br,
      "%": si,
    },
    b = {
      a: le,
      A: ue,
      b: de,
      B: fe,
      c: null,
      d: Vr,
      e: Vr,
      f: Kr,
      g: ri,
      G: ai,
      H: Hr,
      I: Ur,
      j: Wr,
      L: Gr,
      m: qr,
      M: Jr,
      p: A,
      q: pe,
      Q: ci,
      s: li,
      S: Yr,
      u: Xr,
      U: Zr,
      V: $r,
      w: ei,
      W: ti,
      x: null,
      X: null,
      y: ni,
      Y: ii,
      Z: oi,
      "%": si,
    },
    ee = {
      a: T,
      A: E,
      b: D,
      B: O,
      c: k,
      d: dr,
      e: dr,
      f: _r,
      g: sr,
      G: or,
      H: pr,
      I: pr,
      j: fr,
      L: gr,
      m: ur,
      M: mr,
      p: w,
      q: lr,
      Q: yr,
      s: br,
      S: hr,
      u: nr,
      U: rr,
      V: ir,
      w: tr,
      W: ar,
      x: te,
      X: ne,
      y: sr,
      Y: or,
      Z: cr,
      "%": vr,
    };
  ((y.x = x(n, y)),
    (y.X = x(r, y)),
    (y.c = x(t, y)),
    (b.x = x(n, b)),
    (b.X = x(r, b)),
    (b.c = x(t, b)));
  function x(e, t) {
    return function (n) {
      var r = [],
        i = -1,
        a = 0,
        o = e.length,
        s,
        c,
        l;
      for (n instanceof Date || (n = new Date(+n)); ++i < o; )
        e.charCodeAt(i) === 37 &&
          (r.push(e.slice(a, i)),
          (c = Yn[(s = e.charAt(++i))]) == null ? (c = s === `e` ? ` ` : `0`) : (s = e.charAt(++i)),
          (l = t[s]) && (s = l(n, c)),
          r.push(s),
          (a = i + 1));
      return (r.push(e.slice(a, i)), r.join(``));
    };
  }
  function S(e, t) {
    return function (n) {
      var r = qn(1900, void 0, 1),
        i = C(r, e, (n += ``), 0),
        a,
        o;
      if (i != n.length) return null;
      if (`Q` in r) return new Date(r.Q);
      if (`s` in r) return new Date(r.s * 1e3 + (`L` in r ? r.L : 0));
      if (
        (t && !(`Z` in r) && (r.Z = 0),
        `p` in r && (r.H = (r.H % 12) + r.p * 12),
        r.m === void 0 && (r.m = `q` in r ? r.q : 0),
        `V` in r)
      ) {
        if (r.V < 1 || r.V > 53) return null;
        (`w` in r || (r.w = 1),
          `Z` in r
            ? ((a = Kn(qn(r.y, 0, 1))),
              (o = a.getUTCDay()),
              (a = o > 4 || o === 0 ? Mn.ceil(a) : Mn(a)),
              (a = Cn.offset(a, (r.V - 1) * 7)),
              (r.y = a.getUTCFullYear()),
              (r.m = a.getUTCMonth()),
              (r.d = a.getUTCDate() + ((r.w + 6) % 7)))
            : ((a = Gn(qn(r.y, 0, 1))),
              (o = a.getDay()),
              (a = o > 4 || o === 0 ? En.ceil(a) : En(a)),
              (a = Sn.offset(a, (r.V - 1) * 7)),
              (r.y = a.getFullYear()),
              (r.m = a.getMonth()),
              (r.d = a.getDate() + ((r.w + 6) % 7))));
      } else
        (`W` in r || `U` in r) &&
          (`w` in r || (r.w = `u` in r ? r.u % 7 : +(`W` in r)),
          (o = `Z` in r ? Kn(qn(r.y, 0, 1)).getUTCDay() : Gn(qn(r.y, 0, 1)).getDay()),
          (r.m = 0),
          (r.d =
            `W` in r ? ((r.w + 6) % 7) + r.W * 7 - ((o + 5) % 7) : r.w + r.U * 7 - ((o + 6) % 7)));
      return `Z` in r ? ((r.H += (r.Z / 100) | 0), (r.M += r.Z % 100), Kn(r)) : Gn(r);
    };
  }
  function C(e, t, n, r) {
    for (var i = 0, a = t.length, o = n.length, s, c; i < a; ) {
      if (r >= o) return -1;
      if (((s = t.charCodeAt(i++)), s === 37)) {
        if (
          ((s = t.charAt(i++)), (c = ee[s in Yn ? t.charAt(i++) : s]), !c || (r = c(e, n, r)) < 0)
        )
          return -1;
      } else if (s != n.charCodeAt(r++)) return -1;
    }
    return r;
  }
  function w(e, t, n) {
    var r = l.exec(t.slice(n));
    return r ? ((e.p = u.get(r[0].toLowerCase())), n + r[0].length) : -1;
  }
  function T(e, t, n) {
    var r = p.exec(t.slice(n));
    return r ? ((e.w = m.get(r[0].toLowerCase())), n + r[0].length) : -1;
  }
  function E(e, t, n) {
    var r = d.exec(t.slice(n));
    return r ? ((e.w = f.get(r[0].toLowerCase())), n + r[0].length) : -1;
  }
  function D(e, t, n) {
    var r = _.exec(t.slice(n));
    return r ? ((e.m = v.get(r[0].toLowerCase())), n + r[0].length) : -1;
  }
  function O(e, t, n) {
    var r = h.exec(t.slice(n));
    return r ? ((e.m = g.get(r[0].toLowerCase())), n + r[0].length) : -1;
  }
  function k(e, n, r) {
    return C(e, t, n, r);
  }
  function te(e, t, r) {
    return C(e, n, t, r);
  }
  function ne(e, t, n) {
    return C(e, r, t, n);
  }
  function re(e) {
    return o[e.getDay()];
  }
  function ie(e) {
    return a[e.getDay()];
  }
  function ae(e) {
    return c[e.getMonth()];
  }
  function oe(e) {
    return s[e.getMonth()];
  }
  function se(e) {
    return i[+(e.getHours() >= 12)];
  }
  function ce(e) {
    return 1 + ~~(e.getMonth() / 3);
  }
  function le(e) {
    return o[e.getUTCDay()];
  }
  function ue(e) {
    return a[e.getUTCDay()];
  }
  function de(e) {
    return c[e.getUTCMonth()];
  }
  function fe(e) {
    return s[e.getUTCMonth()];
  }
  function A(e) {
    return i[+(e.getUTCHours() >= 12)];
  }
  function pe(e) {
    return 1 + ~~(e.getUTCMonth() / 3);
  }
  return {
    format: function (e) {
      var t = x((e += ``), y);
      return (
        (t.toString = function () {
          return e;
        }),
        t
      );
    },
    parse: function (e) {
      var t = S((e += ``), !1);
      return (
        (t.toString = function () {
          return e;
        }),
        t
      );
    },
    utcFormat: function (e) {
      var t = x((e += ``), b);
      return (
        (t.toString = function () {
          return e;
        }),
        t
      );
    },
    utcParse: function (e) {
      var t = S((e += ``), !0);
      return (
        (t.toString = function () {
          return e;
        }),
        t
      );
    },
  };
}
var Yn = { "-": ``, _: ` `, 0: `0` },
  Q = /^\s*\d+/,
  Xn = /^%/,
  Zn = /[\\^$*+?|[\]().{}]/g;
function $(e, t, n) {
  var r = e < 0 ? `-` : ``,
    i = (r ? -e : e) + ``,
    a = i.length;
  return r + (a < n ? Array(n - a + 1).join(t) + i : i);
}
function Qn(e) {
  return e.replace(Zn, `\\$&`);
}
function $n(e) {
  return RegExp(`^(?:` + e.map(Qn).join(`|`) + `)`, `i`);
}
function er(e) {
  return new Map(e.map((e, t) => [e.toLowerCase(), t]));
}
function tr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 1));
  return r ? ((e.w = +r[0]), n + r[0].length) : -1;
}
function nr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 1));
  return r ? ((e.u = +r[0]), n + r[0].length) : -1;
}
function rr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.U = +r[0]), n + r[0].length) : -1;
}
function ir(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.V = +r[0]), n + r[0].length) : -1;
}
function ar(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.W = +r[0]), n + r[0].length) : -1;
}
function or(e, t, n) {
  var r = Q.exec(t.slice(n, n + 4));
  return r ? ((e.y = +r[0]), n + r[0].length) : -1;
}
function sr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.y = +r[0] + (+r[0] > 68 ? 1900 : 2e3)), n + r[0].length) : -1;
}
function cr(e, t, n) {
  var r = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(t.slice(n, n + 6));
  return r ? ((e.Z = r[1] ? 0 : -(r[2] + (r[3] || `00`))), n + r[0].length) : -1;
}
function lr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 1));
  return r ? ((e.q = r[0] * 3 - 3), n + r[0].length) : -1;
}
function ur(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.m = r[0] - 1), n + r[0].length) : -1;
}
function dr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.d = +r[0]), n + r[0].length) : -1;
}
function fr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 3));
  return r ? ((e.m = 0), (e.d = +r[0]), n + r[0].length) : -1;
}
function pr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.H = +r[0]), n + r[0].length) : -1;
}
function mr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.M = +r[0]), n + r[0].length) : -1;
}
function hr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 2));
  return r ? ((e.S = +r[0]), n + r[0].length) : -1;
}
function gr(e, t, n) {
  var r = Q.exec(t.slice(n, n + 3));
  return r ? ((e.L = +r[0]), n + r[0].length) : -1;
}
function _r(e, t, n) {
  var r = Q.exec(t.slice(n, n + 6));
  return r ? ((e.L = Math.floor(r[0] / 1e3)), n + r[0].length) : -1;
}
function vr(e, t, n) {
  var r = Xn.exec(t.slice(n, n + 1));
  return r ? n + r[0].length : -1;
}
function yr(e, t, n) {
  var r = Q.exec(t.slice(n));
  return r ? ((e.Q = +r[0]), n + r[0].length) : -1;
}
function br(e, t, n) {
  var r = Q.exec(t.slice(n));
  return r ? ((e.s = +r[0]), n + r[0].length) : -1;
}
function xr(e, t) {
  return $(e.getDate(), t, 2);
}
function Sr(e, t) {
  return $(e.getHours(), t, 2);
}
function Cr(e, t) {
  return $(e.getHours() % 12 || 12, t, 2);
}
function wr(e, t) {
  return $(1 + Sn.count(X(e), e), t, 3);
}
function Tr(e, t) {
  return $(e.getMilliseconds(), t, 3);
}
function Er(e, t) {
  return Tr(e, t) + `000`;
}
function Dr(e, t) {
  return $(e.getMonth() + 1, t, 2);
}
function Or(e, t) {
  return $(e.getMinutes(), t, 2);
}
function kr(e, t) {
  return $(e.getSeconds(), t, 2);
}
function Ar(e) {
  var t = e.getDay();
  return t === 0 ? 7 : t;
}
function jr(e, t) {
  return $(Tn.count(X(e) - 1, e), t, 2);
}
function Mr(e) {
  var t = e.getDay();
  return t >= 4 || t === 0 ? J(e) : J.ceil(e);
}
function Nr(e, t) {
  return ((e = Mr(e)), $(J.count(X(e), e) + (X(e).getDay() === 4), t, 2));
}
function Pr(e) {
  return e.getDay();
}
function Fr(e, t) {
  return $(En.count(X(e) - 1, e), t, 2);
}
function Ir(e, t) {
  return $(e.getFullYear() % 100, t, 2);
}
function Lr(e, t) {
  return ((e = Mr(e)), $(e.getFullYear() % 100, t, 2));
}
function Rr(e, t) {
  return $(e.getFullYear() % 1e4, t, 4);
}
function zr(e, t) {
  var n = e.getDay();
  return ((e = n >= 4 || n === 0 ? J(e) : J.ceil(e)), $(e.getFullYear() % 1e4, t, 4));
}
function Br(e) {
  var t = e.getTimezoneOffset();
  return (t > 0 ? `-` : ((t *= -1), `+`)) + $((t / 60) | 0, `0`, 2) + $(t % 60, `0`, 2);
}
function Vr(e, t) {
  return $(e.getUTCDate(), t, 2);
}
function Hr(e, t) {
  return $(e.getUTCHours(), t, 2);
}
function Ur(e, t) {
  return $(e.getUTCHours() % 12 || 12, t, 2);
}
function Wr(e, t) {
  return $(1 + Cn.count(Z(e), e), t, 3);
}
function Gr(e, t) {
  return $(e.getUTCMilliseconds(), t, 3);
}
function Kr(e, t) {
  return Gr(e, t) + `000`;
}
function qr(e, t) {
  return $(e.getUTCMonth() + 1, t, 2);
}
function Jr(e, t) {
  return $(e.getUTCMinutes(), t, 2);
}
function Yr(e, t) {
  return $(e.getUTCSeconds(), t, 2);
}
function Xr(e) {
  var t = e.getUTCDay();
  return t === 0 ? 7 : t;
}
function Zr(e, t) {
  return $(jn.count(Z(e) - 1, e), t, 2);
}
function Qr(e) {
  var t = e.getUTCDay();
  return t >= 4 || t === 0 ? Fn(e) : Fn.ceil(e);
}
function $r(e, t) {
  return ((e = Qr(e)), $(Fn.count(Z(e), e) + (Z(e).getUTCDay() === 4), t, 2));
}
function ei(e) {
  return e.getUTCDay();
}
function ti(e, t) {
  return $(Mn.count(Z(e) - 1, e), t, 2);
}
function ni(e, t) {
  return $(e.getUTCFullYear() % 100, t, 2);
}
function ri(e, t) {
  return ((e = Qr(e)), $(e.getUTCFullYear() % 100, t, 2));
}
function ii(e, t) {
  return $(e.getUTCFullYear() % 1e4, t, 4);
}
function ai(e, t) {
  var n = e.getUTCDay();
  return ((e = n >= 4 || n === 0 ? Fn(e) : Fn.ceil(e)), $(e.getUTCFullYear() % 1e4, t, 4));
}
function oi() {
  return `+0000`;
}
function si() {
  return `%`;
}
function ci(e) {
  return +e;
}
function li(e) {
  return Math.floor(e / 1e3);
}
var ui, di, fi, pi;
mi({
  dateTime: `%x, %X`,
  date: `%-m/%-d/%Y`,
  time: `%-I:%M:%S %p`,
  periods: [`AM`, `PM`],
  days: [`Sunday`, `Monday`, `Tuesday`, `Wednesday`, `Thursday`, `Friday`, `Saturday`],
  shortDays: [`Sun`, `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`],
  months: [
    `January`,
    `February`,
    `March`,
    `April`,
    `May`,
    `June`,
    `July`,
    `August`,
    `September`,
    `October`,
    `November`,
    `December`,
  ],
  shortMonths: [`Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec`],
});
function mi(e) {
  return ((ui = Jn(e)), (di = ui.format), ui.parse, (fi = ui.utcFormat), (pi = ui.utcParse), ui);
}
var hi = `%Y-%m-%dT%H:%M:%S.%LZ`;
(Date.prototype.toISOString || fi(hi), +new Date(`2000-01-01T00:00:00.000Z`) || pi(hi));
function gi(e, t) {
  switch (arguments.length) {
    case 0:
      break;
    case 1:
      this.range(e);
      break;
    default:
      this.range(t).domain(e);
  }
  return this;
}
var _i = Symbol(`implicit`);
function vi() {
  var e = new s(),
    t = [],
    n = [],
    r = _i;
  function i(i) {
    let a = e.get(i);
    if (a === void 0) {
      if (r !== _i) return r;
      e.set(i, (a = t.push(i) - 1));
    }
    return n[a % n.length];
  }
  return (
    (i.domain = function (n) {
      if (!arguments.length) return t.slice();
      ((t = []), (e = new s()));
      for (let r of n) e.has(r) || e.set(r, t.push(r) - 1);
      return i;
    }),
    (i.range = function (e) {
      return arguments.length ? ((n = Array.from(e)), i) : n.slice();
    }),
    (i.unknown = function (e) {
      return arguments.length ? ((r = e), i) : r;
    }),
    (i.copy = function () {
      return vi(t, n).unknown(r);
    }),
    gi.apply(i, arguments),
    i
  );
}
function yi() {
  var e = vi().unknown(void 0),
    t = e.domain,
    n = e.range,
    r = 0,
    i = 1,
    a,
    o,
    s = !1,
    c = 0,
    l = 0,
    u = 0.5;
  delete e.unknown;
  function d() {
    var e = t().length,
      d = i < r,
      f = d ? i : r,
      p = d ? r : i;
    ((a = (p - f) / Math.max(1, e - c + l * 2)),
      s && (a = Math.floor(a)),
      (f += (p - f - a * (e - c)) * u),
      (o = a * (1 - c)),
      s && ((f = Math.round(f)), (o = Math.round(o))));
    var m = x(e).map(function (e) {
      return f + a * e;
    });
    return n(d ? m.reverse() : m);
  }
  return (
    (e.domain = function (e) {
      return arguments.length ? (t(e), d()) : t();
    }),
    (e.range = function (e) {
      return arguments.length ? (([r, i] = e), (r = +r), (i = +i), d()) : [r, i];
    }),
    (e.rangeRound = function (e) {
      return (([r, i] = e), (r = +r), (i = +i), (s = !0), d());
    }),
    (e.bandwidth = function () {
      return o;
    }),
    (e.step = function () {
      return a;
    }),
    (e.round = function (e) {
      return arguments.length ? ((s = !!e), d()) : s;
    }),
    (e.padding = function (e) {
      return arguments.length ? ((c = Math.min(1, (l = +e))), d()) : c;
    }),
    (e.paddingInner = function (e) {
      return arguments.length ? ((c = Math.min(1, e)), d()) : c;
    }),
    (e.paddingOuter = function (e) {
      return arguments.length ? ((l = +e), d()) : l;
    }),
    (e.align = function (e) {
      return arguments.length ? ((u = Math.max(0, Math.min(1, e))), d()) : u;
    }),
    (e.copy = function () {
      return yi(t(), [r, i]).round(s).paddingInner(c).paddingOuter(l).align(u);
    }),
    gi.apply(d(), arguments)
  );
}
function bi(e) {
  return function () {
    return e;
  };
}
function xi(e) {
  return +e;
}
var Si = [0, 1];
function Ci(e) {
  return e;
}
function wi(e, t) {
  return (t -= e = +e)
    ? function (n) {
        return (n - e) / t;
      }
    : bi(isNaN(t) ? NaN : 0.5);
}
function Ti(e, t) {
  var n;
  return (
    e > t && ((n = e), (e = t), (t = n)),
    function (n) {
      return Math.max(e, Math.min(t, n));
    }
  );
}
function Ei(e, t, n) {
  var r = e[0],
    i = e[1],
    a = t[0],
    o = t[1];
  return (
    i < r ? ((r = wi(i, r)), (a = n(o, a))) : ((r = wi(r, i)), (a = n(a, o))),
    function (e) {
      return a(r(e));
    }
  );
}
function Di(e, t, n) {
  var r = Math.min(e.length, t.length) - 1,
    i = Array(r),
    a = Array(r),
    s = -1;
  for (e[r] < e[0] && ((e = e.slice().reverse()), (t = t.slice().reverse())); ++s < r; )
    ((i[s] = wi(e[s], e[s + 1])), (a[s] = n(t[s], t[s + 1])));
  return function (t) {
    var n = o(e, t, 1, r) - 1;
    return a[n](i[n](t));
  };
}
function Oi(e, t) {
  return t
    .domain(e.domain())
    .range(e.range())
    .interpolate(e.interpolate())
    .clamp(e.clamp())
    .unknown(e.unknown());
}
function ki() {
  var e = Si,
    t = Si,
    n = St,
    r,
    i,
    a,
    o = Ci,
    s,
    c,
    l;
  function u() {
    var n = Math.min(e.length, t.length);
    return (o !== Ci && (o = Ti(e[0], e[n - 1])), (s = n > 2 ? Di : Ei), (c = l = null), d);
  }
  function d(i) {
    return i == null || isNaN((i = +i)) ? a : (c ||= s(e.map(r), t, n))(r(o(i)));
  }
  return (
    (d.invert = function (n) {
      return o(i((l ||= s(t, e.map(r), z))(n)));
    }),
    (d.domain = function (t) {
      return arguments.length ? ((e = Array.from(t, xi)), u()) : e.slice();
    }),
    (d.range = function (e) {
      return arguments.length ? ((t = Array.from(e)), u()) : t.slice();
    }),
    (d.rangeRound = function (e) {
      return ((t = Array.from(e)), (n = Ct), u());
    }),
    (d.clamp = function (e) {
      return arguments.length ? ((o = e ? !0 : Ci), u()) : o !== Ci;
    }),
    (d.interpolate = function (e) {
      return arguments.length ? ((n = e), u()) : n;
    }),
    (d.unknown = function (e) {
      return arguments.length ? ((a = e), d) : a;
    }),
    function (e, t) {
      return ((r = e), (i = t), u());
    }
  );
}
function Ai() {
  return ki()(Ci, Ci);
}
function ji(e, t, n, r) {
  var i = v(e, t, n),
    a;
  switch (((r = qt(r ?? `,f`)), r.type)) {
    case `s`:
      var o = Math.max(Math.abs(e), Math.abs(t));
      return (r.precision == null && !isNaN((a = un(i, o))) && (r.precision = a), sn(r, o));
    case ``:
    case `e`:
    case `g`:
    case `p`:
    case `r`:
      r.precision == null &&
        !isNaN((a = dn(i, Math.max(Math.abs(e), Math.abs(t))))) &&
        (r.precision = a - (r.type === `e`));
      break;
    case `f`:
    case `%`:
      r.precision == null && !isNaN((a = ln(i))) && (r.precision = a - (r.type === `%`) * 2);
  }
  return on(r);
}
function Mi(e) {
  var t = e.domain;
  return (
    (e.ticks = function (e) {
      var n = t();
      return g(n[0], n[n.length - 1], e ?? 10);
    }),
    (e.tickFormat = function (e, n) {
      var r = t();
      return ji(r[0], r[r.length - 1], e ?? 10, n);
    }),
    (e.nice = function (n) {
      n ??= 10;
      var r = t(),
        i = 0,
        a = r.length - 1,
        o = r[i],
        s = r[a],
        c,
        l,
        u = 10;
      for (s < o && ((l = o), (o = s), (s = l), (l = i), (i = a), (a = l)); u-- > 0; ) {
        if (((l = _(o, s, n)), l === c)) return ((r[i] = o), (r[a] = s), t(r));
        if (l > 0) ((o = Math.floor(o / l) * l), (s = Math.ceil(s / l) * l));
        else if (l < 0) ((o = Math.ceil(o * l) / l), (s = Math.floor(s * l) / l));
        else break;
        c = l;
      }
      return e;
    }),
    e
  );
}
function Ni() {
  var e = Ai();
  return (
    (e.copy = function () {
      return Oi(e, Ni());
    }),
    gi.apply(e, arguments),
    Mi(e)
  );
}
function Pi(e, t) {
  e = e.slice();
  var n = 0,
    r = e.length - 1,
    i = e[n],
    a = e[r],
    o;
  return (
    a < i && ((o = n), (n = r), (r = o), (o = i), (i = a), (a = o)),
    (e[n] = t.floor(i)),
    (e[r] = t.ceil(a)),
    e
  );
}
function Fi(e) {
  return new Date(e);
}
function Ii(e) {
  return e instanceof Date ? +e : Math.round(e);
}
function Li(e, t, n, r, i, a, o, s, c, l) {
  var u = Ai(),
    d = u.invert,
    f = u.domain,
    p = l(`.%L`),
    m = l(`:%S`),
    h = l(`%I:%M`),
    g = l(`%I %p`),
    _ = l(`%a %d`),
    v = l(`%b %d`),
    y = l(`%B`),
    b = l(`%Y`);
  function ee(e) {
    return (
      c(e) < e
        ? p
        : s(e) < e
          ? m
          : o(e) < e
            ? h
            : a(e) < e
              ? g
              : r(e) < e
                ? i(e) < e
                  ? _
                  : v
                : n(e) < e
                  ? y
                  : b
    )(e);
  }
  return (
    (u.invert = function (e) {
      return new Date(Math.round(d(e)));
    }),
    (u.domain = function (e) {
      return arguments.length ? f(Array.from(e, Ii)) : f().map(Fi);
    }),
    (u.ticks = function (t) {
      var n = f();
      return e(n[0], n[n.length - 1], t ?? 10);
    }),
    (u.tickFormat = function (e, t) {
      return t == null ? ee : l(t);
    }),
    (u.nice = function (e) {
      var n = f();
      return (
        (e && typeof e.range == `function`) || (e = t(n[0], n[n.length - 1], e ?? 10)),
        e ? f(Pi(n, e)) : u
      );
    }),
    (u.copy = function () {
      return Oi(u, Li(e, t, n, r, i, a, o, s, c, l));
    }),
    u
  );
}
function Ri() {
  return gi.apply(
    Li(Un, Wn, X, Rn, Tn, Sn, bn, vn, K, di).domain([new Date(2e3, 0, 1), new Date(2e3, 0, 2)]),
    arguments,
  );
}
export {
  tt as A,
  Mt as C,
  xt as D,
  dt as E,
  y as M,
  b as N,
  Lt as O,
  ee as P,
  jt as S,
  lt as T,
  Dn as _,
  di as a,
  Vt as b,
  Sn as c,
  vn as d,
  En as f,
  J as g,
  Tn as h,
  Ri as i,
  ge as j,
  A as k,
  kn as l,
  An as m,
  Ni as n,
  mn as o,
  Rn as p,
  vi as r,
  K as s,
  yi as t,
  bn as u,
  On as v,
  z as w,
  zt as x,
  on as y,
};
