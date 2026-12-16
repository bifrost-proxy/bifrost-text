const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "./dist-l7mP1K5O.js",
      "./dist-BvvTc0rY.js",
      "./index-Duzg9UqK.js",
      "./rolldown-runtime-9C0vUP4u.js",
      "./index-CAHpGxz8.css",
      "./dist-BlqC8H5c.js",
      "./dist-BaqT22xK.js",
      "./dist-5r0bOwLu.js",
      "./dist-BTTyz0Ua.js",
      "./dist-Dm2elcxs.js",
      "./dist-BZiAfLcQ.js",
      "./dist-D3_4Yb0s.js",
      "./dist-DUUw3vzI.js",
      "./dist-C40ihF9S.js",
      "./dist-DsK_9dnq.js",
      "./dist-CDv8qnrb.js",
      "./dist-B40Y2Y8f.js",
      "./dist-BRCirUX2.js",
      "./dist-lIjQbema.js",
      "./dist-ChkX9V2H.js",
      "./dist-eAHWT0Ej.js",
      "./dist-DYV-J8CT.js",
      "./dist-CdPt063u.js",
      "./dockerfile-BBTf49U5.js",
      "./simple-mode-p_XYfdpN.js",
      "./factor-BUvVcdpO.js",
      "./nsis-BCeocq1i.js",
      "./pug-BqCHZ5xT.js",
      "./javascript-lS2r2ifg.js",
      "./dist-DbXa7Gh8.js",
      "./dist-DUf1Cipv.js",
    ]),
) => i.map((i) => d[i]);
import { n as e } from "./rolldown-runtime-9C0vUP4u.js";
import {
  A as t,
  B as n,
  C as r,
  D as i,
  E as a,
  F as o,
  G as s,
  H as c,
  I as l,
  J as u,
  K as d,
  L as f,
  M as p,
  N as m,
  P as h,
  Q as ee,
  R as te,
  S as ne,
  T as re,
  U as ie,
  V as ae,
  W as oe,
  X as se,
  Y as g,
  a as ce,
  at as _,
  b as le,
  c as v,
  ct as ue,
  d as de,
  dt as fe,
  et as pe,
  f as me,
  h as he,
  ht as ge,
  it as _e,
  j as ve,
  k as ye,
  l as be,
  lt as y,
  mt as b,
  nt as xe,
  ot as x,
  pt as Se,
  q as Ce,
  rt as we,
  s as Te,
  st as Ee,
  tt as De,
  u as Oe,
  ut as ke,
  w as Ae,
  x as je,
  y as Me,
} from "./dist-BvvTc0rY.js";
import { t as Ne } from "./dist-BlqC8H5c.js";
import { n as Pe, r as Fe } from "./dist-Dm2elcxs.js";
import { d as S, u as Ie } from "./index-Duzg9UqK.js";
var Le = class e {
    static create(t, n, r, i, a) {
      let o = (i + (i << 8) + t + (n << 4)) | 0;
      return new e(t, n, r, o, a, [], []);
    }
    constructor(e, t, n, r, i, a, o) {
      ((this.type = e),
        (this.value = t),
        (this.from = n),
        (this.hash = r),
        (this.end = i),
        (this.children = a),
        (this.positions = o),
        (this.blank = !1),
        (this.hashProp = [[y.contextHash, r]]));
    }
    addChild(e, t) {
      (e.prop(y.contextHash) != this.hash &&
        (e = new b(e.type, e.children, e.positions, e.length, this.hashProp)),
        this.children.push(e),
        this.positions.push(t));
    }
    toTree(e, t = this.end) {
      let n = this.children.length - 1;
      return (
        n >= 0 && (t = Math.max(t, this.positions[n] + this.children[n].length + this.from)),
        new b(e.types[this.type], this.children, this.positions, t - this.from).balance({
          makeTree: (e, t, n) => new b(fe.none, e, t, n, this.hashProp),
        })
      );
    }
  },
  C;
(function (e) {
  ((e[(e.Document = 1)] = `Document`),
    (e[(e.CodeBlock = 2)] = `CodeBlock`),
    (e[(e.FencedCode = 3)] = `FencedCode`),
    (e[(e.Blockquote = 4)] = `Blockquote`),
    (e[(e.HorizontalRule = 5)] = `HorizontalRule`),
    (e[(e.BulletList = 6)] = `BulletList`),
    (e[(e.OrderedList = 7)] = `OrderedList`),
    (e[(e.ListItem = 8)] = `ListItem`),
    (e[(e.ATXHeading1 = 9)] = `ATXHeading1`),
    (e[(e.ATXHeading2 = 10)] = `ATXHeading2`),
    (e[(e.ATXHeading3 = 11)] = `ATXHeading3`),
    (e[(e.ATXHeading4 = 12)] = `ATXHeading4`),
    (e[(e.ATXHeading5 = 13)] = `ATXHeading5`),
    (e[(e.ATXHeading6 = 14)] = `ATXHeading6`),
    (e[(e.SetextHeading1 = 15)] = `SetextHeading1`),
    (e[(e.SetextHeading2 = 16)] = `SetextHeading2`),
    (e[(e.HTMLBlock = 17)] = `HTMLBlock`),
    (e[(e.LinkReference = 18)] = `LinkReference`),
    (e[(e.Paragraph = 19)] = `Paragraph`),
    (e[(e.CommentBlock = 20)] = `CommentBlock`),
    (e[(e.ProcessingInstructionBlock = 21)] = `ProcessingInstructionBlock`),
    (e[(e.Escape = 22)] = `Escape`),
    (e[(e.Entity = 23)] = `Entity`),
    (e[(e.HardBreak = 24)] = `HardBreak`),
    (e[(e.Emphasis = 25)] = `Emphasis`),
    (e[(e.StrongEmphasis = 26)] = `StrongEmphasis`),
    (e[(e.Link = 27)] = `Link`),
    (e[(e.Image = 28)] = `Image`),
    (e[(e.InlineCode = 29)] = `InlineCode`),
    (e[(e.HTMLTag = 30)] = `HTMLTag`),
    (e[(e.Comment = 31)] = `Comment`),
    (e[(e.ProcessingInstruction = 32)] = `ProcessingInstruction`),
    (e[(e.Autolink = 33)] = `Autolink`),
    (e[(e.HeaderMark = 34)] = `HeaderMark`),
    (e[(e.QuoteMark = 35)] = `QuoteMark`),
    (e[(e.ListMark = 36)] = `ListMark`),
    (e[(e.LinkMark = 37)] = `LinkMark`),
    (e[(e.EmphasisMark = 38)] = `EmphasisMark`),
    (e[(e.CodeMark = 39)] = `CodeMark`),
    (e[(e.CodeText = 40)] = `CodeText`),
    (e[(e.CodeInfo = 41)] = `CodeInfo`),
    (e[(e.LinkTitle = 42)] = `LinkTitle`),
    (e[(e.LinkLabel = 43)] = `LinkLabel`),
    (e[(e.URL = 44)] = `URL`));
})((C ||= {}));
var Re = class {
    constructor(e, t) {
      ((this.start = e), (this.content = t), (this.marks = []), (this.parsers = []));
    }
  },
  ze = class {
    constructor() {
      ((this.text = ``),
        (this.baseIndent = 0),
        (this.basePos = 0),
        (this.depth = 0),
        (this.markers = []),
        (this.pos = 0),
        (this.indent = 0),
        (this.next = -1));
    }
    forward() {
      this.basePos > this.pos && this.forwardInner();
    }
    forwardInner() {
      let e = this.skipSpace(this.basePos);
      ((this.indent = this.countIndent(e, this.pos, this.indent)),
        (this.pos = e),
        (this.next = e == this.text.length ? -1 : this.text.charCodeAt(e)));
    }
    skipSpace(e) {
      return T(this.text, e);
    }
    reset(e) {
      for (
        this.text = e,
          this.baseIndent = this.basePos = this.pos = this.indent = 0,
          this.forwardInner(),
          this.depth = 1;
        this.markers.length;
      )
        this.markers.pop();
    }
    moveBase(e) {
      ((this.basePos = e), (this.baseIndent = this.countIndent(e, this.pos, this.indent)));
    }
    moveBaseColumn(e) {
      ((this.baseIndent = e), (this.basePos = this.findColumn(e)));
    }
    addMarker(e) {
      this.markers.push(e);
    }
    countIndent(e, t = 0, n = 0) {
      for (let r = t; r < e; r++) n += this.text.charCodeAt(r) == 9 ? 4 - (n % 4) : 1;
      return n;
    }
    findColumn(e) {
      let t = 0;
      for (let n = 0; t < this.text.length && n < e; t++)
        n += this.text.charCodeAt(t) == 9 ? 4 - (n % 4) : 1;
      return t;
    }
    scrub() {
      if (!this.baseIndent) return this.text;
      let e = ``;
      for (let t = 0; t < this.basePos; t++) e += ` `;
      return e + this.text.slice(this.basePos);
    }
  };
function Be(e, t, n) {
  if (
    n.pos == n.text.length ||
    (e != t.block && n.indent >= t.stack[n.depth + 1].value + n.baseIndent)
  )
    return !0;
  if (n.indent >= n.baseIndent + 4) return !1;
  let r = (e.type == C.OrderedList ? Je : qe)(n, t, !1);
  return (
    r > 0 &&
    (e.type != C.BulletList || Ge(n, t, !1) < 0) &&
    n.text.charCodeAt(n.pos + r - 1) == e.value
  );
}
var Ve = {
  [C.Blockquote](e, t, n) {
    return (
      n.next == 62 &&
      (n.markers.push(j(C.QuoteMark, t.lineStart + n.pos, t.lineStart + n.pos + 1)),
      n.moveBase(n.pos + (w(n.text.charCodeAt(n.pos + 1)) ? 2 : 1)),
      (e.end = t.lineStart + n.text.length),
      !0)
    );
  },
  [C.ListItem](e, t, n) {
    if (n.next < 0) {
      if (e.blank) return !1;
    } else {
      if (n.indent < n.baseIndent + e.value) return !1;
      e.blank = !1;
    }
    return (n.moveBaseColumn(n.baseIndent + e.value), !0);
  },
  [C.OrderedList]: Be,
  [C.BulletList]: Be,
  [C.Document]() {
    return !0;
  },
};
function w(e) {
  return e == 32 || e == 9 || e == 10 || e == 13;
}
function T(e, t = 0) {
  for (; t < e.length && w(e.charCodeAt(t)); ) t++;
  return t;
}
function He(e, t, n) {
  for (; t > n && w(e.charCodeAt(t - 1)); ) t--;
  return t;
}
function Ue(e) {
  if (e.next != 96 && e.next != 126) return -1;
  let t = e.pos + 1;
  for (; t < e.text.length && e.text.charCodeAt(t) == e.next; ) t++;
  if (t < e.pos + 3) return -1;
  if (e.next == 96) {
    for (let n = t; n < e.text.length; n++) if (e.text.charCodeAt(n) == 96) return -1;
  }
  return t;
}
function We(e) {
  return e.next == 62 ? (e.text.charCodeAt(e.pos + 1) == 32 ? 2 : 1) : -1;
}
function Ge(e, t, n) {
  if (e.next != 42 && e.next != 45 && e.next != 95) return -1;
  let r = 1;
  for (let t = e.pos + 1; t < e.text.length; t++) {
    let n = e.text.charCodeAt(t);
    if (n == e.next) r++;
    else if (!w(n)) return -1;
  }
  return (n &&
    e.next == 45 &&
    Xe(e) > -1 &&
    e.depth == t.stack.length &&
    t.parser.leafBlockParsers.indexOf(st.SetextHeading) > -1) ||
    r < 3
    ? -1
    : 1;
}
function Ke(e, t) {
  for (let n = e.stack.length - 1; n >= 0; n--) if (e.stack[n].type == t) return !0;
  return !1;
}
function qe(e, t, n) {
  return (e.next == 45 || e.next == 43 || e.next == 42) &&
    (e.pos == e.text.length - 1 || w(e.text.charCodeAt(e.pos + 1))) &&
    (!n || Ke(t, C.BulletList) || e.skipSpace(e.pos + 2) < e.text.length)
    ? 1
    : -1;
}
function Je(e, t, n) {
  let r = e.pos,
    i = e.next;
  for (; i >= 48 && i <= 57; ) {
    if ((r++, r == e.text.length)) return -1;
    i = e.text.charCodeAt(r);
  }
  return r == e.pos ||
    r > e.pos + 9 ||
    (i != 46 && i != 41) ||
    (r < e.text.length - 1 && !w(e.text.charCodeAt(r + 1))) ||
    (n &&
      !Ke(t, C.OrderedList) &&
      (e.skipSpace(r + 1) == e.text.length || r > e.pos + 1 || e.next != 49))
    ? -1
    : r + 1 - e.pos;
}
function Ye(e) {
  if (e.next != 35) return -1;
  let t = e.pos + 1;
  for (; t < e.text.length && e.text.charCodeAt(t) == 35; ) t++;
  if (t < e.text.length && !w(e.text.charCodeAt(t))) return -1;
  let n = t - e.pos;
  return n > 6 ? -1 : n;
}
function Xe(e) {
  if ((e.next != 45 && e.next != 61) || e.indent >= e.baseIndent + 4) return -1;
  let t = e.pos + 1;
  for (; t < e.text.length && e.text.charCodeAt(t) == e.next; ) t++;
  let n = t;
  for (; t < e.text.length && w(e.text.charCodeAt(t)); ) t++;
  return t == e.text.length ? n : -1;
}
var Ze = /^[ \t]*$/,
  Qe = /-->/,
  $e = /\?>/,
  et = [
    [/^<(?:script|pre|style|textarea)(?:\s|>|$)/i, /<\/(?:script|pre|style|textarea)>/i],
    [/^\s*<!--/, Qe],
    [/^\s*<\?/, $e],
    [/^\s*<![A-Z]/, />/],
    [/^\s*<!\[CDATA\[/, /\]\]>/],
    [
      /^\s*<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)/i,
      Ze,
    ],
    [
      /^\s*(?:<\/[a-z][\w-]*\s*>|<[a-z][\w-]*(\s+[a-z:_][\w-.]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*>)\s*$/i,
      Ze,
    ],
  ];
function tt(e, t, n) {
  if (e.next != 60) return -1;
  let r = e.text.slice(e.pos);
  for (let e = 0, t = et.length - +!!n; e < t; e++) if (et[e][0].test(r)) return e;
  return -1;
}
function nt(e, t) {
  let n = e.countIndent(t, e.pos, e.indent),
    r = e.skipSpace(t),
    i = e.countIndent(r, t, n);
  return i >= n + 5 || r == e.text.length ? n + 1 : i;
}
function E(e, t, n) {
  let r = e.length - 1;
  r >= 0 && e[r].to == t && e[r].type == C.CodeText ? (e[r].to = n) : e.push(j(C.CodeText, t, n));
}
var rt = {
    LinkReference: void 0,
    IndentedCode(e, t) {
      let n = t.baseIndent + 4;
      if (t.indent < n) return !1;
      let r = t.findColumn(n),
        i = e.lineStart + r,
        a = e.lineStart + t.text.length,
        o = [],
        s = [];
      for (E(o, i, a); e.nextLine() && t.depth >= e.stack.length; )
        if (t.pos == t.text.length) {
          E(s, e.lineStart - 1, e.lineStart);
          for (let e of t.markers) s.push(e);
        } else if (t.indent < n) break;
        else {
          if (s.length) {
            for (let e of s) e.type == C.CodeText ? E(o, e.from, e.to) : o.push(e);
            s = [];
          }
          E(o, e.lineStart - 1, e.lineStart);
          for (let e of t.markers) o.push(e);
          a = e.lineStart + t.text.length;
          let n = e.lineStart + t.findColumn(t.baseIndent + 4);
          n < a && E(o, n, a);
        }
      return (
        s.length &&
          ((s = s.filter((e) => e.type != C.CodeText)),
          s.length && (t.markers = s.concat(t.markers))),
        e.addNode(e.buffer.writeElements(o, -i).finish(C.CodeBlock, a - i), i),
        !0
      );
    },
    FencedCode(e, t) {
      let n = Ue(t);
      if (n < 0) return !1;
      let r = e.lineStart + t.pos,
        i = t.next,
        a = n - t.pos,
        o = t.skipSpace(n),
        s = He(t.text, t.text.length, o),
        c = [j(C.CodeMark, r, r + a)];
      o < s && c.push(j(C.CodeInfo, e.lineStart + o, e.lineStart + s));
      for (let n = !0, r = !0, o = !1; e.nextLine() && t.depth >= e.stack.length; n = !1) {
        let s = t.pos;
        if (t.indent - t.baseIndent < 4)
          for (; s < t.text.length && t.text.charCodeAt(s) == i; ) s++;
        if (s - t.pos >= a && t.skipSpace(s) == t.text.length) {
          for (let e of t.markers) c.push(e);
          (r && o && E(c, e.lineStart - 1, e.lineStart),
            c.push(j(C.CodeMark, e.lineStart + t.pos, e.lineStart + s)),
            e.nextLine());
          break;
        }
        {
          ((o = !0), n || (E(c, e.lineStart - 1, e.lineStart), (r = !1)));
          for (let e of t.markers) c.push(e);
          let i = e.lineStart + t.basePos,
            a = e.lineStart + t.text.length;
          i < a && (E(c, i, a), (r = !1));
        }
      }
      return (
        e.addNode(e.buffer.writeElements(c, -r).finish(C.FencedCode, e.prevLineEnd() - r), r),
        !0
      );
    },
    Blockquote(e, t) {
      let n = We(t);
      return n < 0
        ? !1
        : (e.startContext(C.Blockquote, t.pos),
          e.addNode(C.QuoteMark, e.lineStart + t.pos, e.lineStart + t.pos + 1),
          t.moveBase(t.pos + n),
          null);
    },
    HorizontalRule(e, t) {
      if (Ge(t, e, !1) < 0) return !1;
      let n = e.lineStart + t.pos;
      return (e.nextLine(), e.addNode(C.HorizontalRule, n), !0);
    },
    BulletList(e, t) {
      let n = qe(t, e, !1);
      if (n < 0) return !1;
      e.block.type != C.BulletList && e.startContext(C.BulletList, t.basePos, t.next);
      let r = nt(t, t.pos + 1);
      return (
        e.startContext(C.ListItem, t.basePos, r - t.baseIndent),
        e.addNode(C.ListMark, e.lineStart + t.pos, e.lineStart + t.pos + n),
        t.moveBaseColumn(r),
        (e.block.blank = t.basePos == t.text.length),
        null
      );
    },
    OrderedList(e, t) {
      let n = Je(t, e, !1);
      if (n < 0) return !1;
      e.block.type != C.OrderedList &&
        e.startContext(C.OrderedList, t.basePos, t.text.charCodeAt(t.pos + n - 1));
      let r = nt(t, t.pos + n);
      return (
        e.startContext(C.ListItem, t.basePos, r - t.baseIndent),
        e.addNode(C.ListMark, e.lineStart + t.pos, e.lineStart + t.pos + n),
        t.moveBaseColumn(r),
        (e.block.blank = t.basePos == t.text.length),
        null
      );
    },
    ATXHeading(e, t) {
      let n = Ye(t);
      if (n < 0) return !1;
      let r = t.pos,
        i = e.lineStart + r,
        a = He(t.text, t.text.length, r),
        o = a;
      for (; o > r && t.text.charCodeAt(o - 1) == t.next; ) o--;
      (o != a && o != r && w(t.text.charCodeAt(o - 1))) || (o = t.text.length);
      let s = e.buffer
        .write(C.HeaderMark, 0, n)
        .writeElements(e.parser.parseInline(t.text.slice(r + n + 1, o), i + n + 1), -i);
      o < t.text.length && s.write(C.HeaderMark, o - r, a - r);
      let c = s.finish(C.ATXHeading1 - 1 + n, t.text.length - r);
      return (e.nextLine(), e.addNode(c, i), !0);
    },
    HTMLBlock(e, t) {
      let n = tt(t, e, !1);
      if (n < 0) return !1;
      let r = e.lineStart + t.pos,
        i = et[n][1],
        a = [],
        o = i != Ze;
      for (; !i.test(t.text) && e.nextLine(); ) {
        if (t.depth < e.stack.length) {
          o = !1;
          break;
        }
        for (let e of t.markers) a.push(e);
      }
      o && e.nextLine();
      let s = i == Qe ? C.CommentBlock : i == $e ? C.ProcessingInstructionBlock : C.HTMLBlock,
        c = e.prevLineEnd();
      return (e.addNode(e.buffer.writeElements(a, -r).finish(s, c - r), r), !0);
    },
    SetextHeading: void 0,
  },
  it = class {
    constructor(e) {
      ((this.stage = 0),
        (this.elts = []),
        (this.pos = 0),
        (this.start = e.start),
        this.advance(e.content));
    }
    nextLine(e, t, n) {
      if (this.stage == -1) return !1;
      let r =
          n.content +
          `
` +
          t.scrub(),
        i = this.advance(r);
      return i > -1 && i < r.length && this.complete(e, n, i);
    }
    finish(e, t) {
      return (
        (this.stage == 2 || this.stage == 3) &&
        T(t.content, this.pos) == t.content.length &&
        this.complete(e, t, t.content.length)
      );
    }
    complete(e, t, n) {
      return (e.addLeafElement(t, j(C.LinkReference, this.start, this.start + n, this.elts)), !0);
    }
    nextStage(e) {
      return e
        ? ((this.pos = e.to - this.start), this.elts.push(e), this.stage++, !0)
        : (e === !1 && (this.stage = -1), !1);
    }
    advance(e) {
      for (;;)
        if (this.stage == -1) return -1;
        else if (this.stage == 0) {
          if (!this.nextStage(Tt(e, this.pos, this.start, !0))) return -1;
          if (e.charCodeAt(this.pos) != 58) return (this.stage = -1);
          (this.elts.push(j(C.LinkMark, this.pos + this.start, this.pos + this.start + 1)),
            this.pos++);
        } else if (this.stage == 1) {
          if (!this.nextStage(Ct(e, T(e, this.pos), this.start))) return -1;
        } else if (this.stage == 2) {
          let t = T(e, this.pos),
            n = 0;
          if (t > this.pos) {
            let r = wt(e, t, this.start);
            if (r) {
              let t = at(e, r.to - this.start);
              t > 0 && (this.nextStage(r), (n = t));
            }
          }
          return ((n ||= at(e, this.pos)), n > 0 && n < e.length ? n : -1);
        } else return at(e, this.pos);
    }
  };
function at(e, t) {
  for (; t < e.length; t++) {
    let n = e.charCodeAt(t);
    if (n == 10) break;
    if (!w(n)) return -1;
  }
  return t;
}
var ot = class {
    nextLine(e, t, n) {
      let r = t.depth < e.stack.length ? -1 : Xe(t),
        i = t.next;
      if (r < 0) return !1;
      let a = j(C.HeaderMark, e.lineStart + t.pos, e.lineStart + r);
      for (let e of t.markers) n.marks.push(e);
      return (
        e.nextLine(),
        e.addLeafElement(
          n,
          j(i == 61 ? C.SetextHeading1 : C.SetextHeading2, n.start, e.prevLineEnd(), [
            ...e.parser.parseInline(n.content, n.start),
            a,
          ]),
        ),
        !0
      );
    }
    finish() {
      return !1;
    }
  },
  st = {
    LinkReference(e, t) {
      return t.content.charCodeAt(0) == 91 ? new it(t) : null;
    },
    SetextHeading() {
      return new ot();
    },
  },
  ct = [
    (e, t) => Ye(t) >= 0,
    (e, t) => Ue(t) >= 0,
    (e, t) => We(t) >= 0,
    (e, t) => qe(t, e, !0) >= 0,
    (e, t) => Je(t, e, !0) >= 0,
    (e, t) => Ge(t, e, !0) >= 0,
    (e, t) => tt(t, e, !0) >= 0,
  ],
  lt = { text: ``, end: 0 },
  ut = class {
    constructor(e, t, n, r) {
      ((this.parser = e),
        (this.input = t),
        (this.ranges = r),
        (this.line = new ze()),
        (this.atEnd = !1),
        (this.reusePlaceholders = new Map()),
        (this.stoppedAt = null),
        (this.rangeI = 0),
        (this.to = r[r.length - 1].to),
        (this.lineStart = this.absoluteLineStart = this.absoluteLineEnd = r[0].from),
        (this.block = Le.create(C.Document, 0, this.lineStart, 0, 0)),
        (this.stack = [this.block]),
        (this.fragments = n.length ? new kt(n, t) : null),
        this.readLine());
    }
    get parsedPos() {
      return this.absoluteLineStart;
    }
    advance() {
      if (this.stoppedAt != null && this.absoluteLineStart > this.stoppedAt) return this.finish();
      let { line: e } = this;
      for (;;) {
        for (let t = 0; ; ) {
          let n = e.depth < this.stack.length ? this.stack[this.stack.length - 1] : null;
          for (; t < e.markers.length && (!n || e.markers[t].from < n.end); ) {
            let n = e.markers[t++];
            this.addNode(n.type, n.from, n.to);
          }
          if (!n) break;
          this.finishContext();
        }
        if (e.pos < e.text.length) break;
        if (!this.nextLine()) return this.finish();
      }
      if (this.fragments && this.reuseFragment(e.basePos)) return null;
      e: for (;;) {
        for (let t of this.parser.blockParsers)
          if (t) {
            let n = t(this, e);
            if (n != 0) {
              if (n == 1) return null;
              e.forward();
              continue e;
            }
          }
        break;
      }
      if (e.pos == e.text.length) return this.nextLine() ? null : this.finish();
      let t = new Re(this.lineStart + e.pos, e.text.slice(e.pos));
      for (let e of this.parser.leafBlockParsers)
        if (e) {
          let n = e(this, t);
          n && t.parsers.push(n);
        }
      e: for (; this.nextLine() && e.pos != e.text.length; ) {
        if (e.indent < e.baseIndent + 4) {
          for (let n of this.parser.endLeafBlock) if (n(this, e, t)) break e;
        }
        for (let n of t.parsers) if (n.nextLine(this, e, t)) return null;
        t.content +=
          `
` + e.scrub();
        for (let n of e.markers) t.marks.push(n);
      }
      return (this.finishLeaf(t), null);
    }
    stopAt(e) {
      if (this.stoppedAt != null && this.stoppedAt < e)
        throw RangeError(`Can't move stoppedAt forward`);
      this.stoppedAt = e;
    }
    reuseFragment(e) {
      if (
        !this.fragments.moveTo(this.absoluteLineStart + e, this.absoluteLineStart) ||
        !this.fragments.matches(this.block.hash)
      )
        return !1;
      let t = this.fragments.takeNodes(this);
      return t
        ? ((this.absoluteLineStart += t),
          (this.lineStart = jt(this.absoluteLineStart, this.ranges)),
          this.moveRangeI(),
          this.absoluteLineStart < this.to
            ? (this.lineStart++, this.absoluteLineStart++, this.readLine())
            : ((this.atEnd = !0), this.readLine()),
          !0)
        : !1;
    }
    get depth() {
      return this.stack.length;
    }
    parentType(e = this.depth - 1) {
      return this.parser.nodeSet.types[this.stack[e].type];
    }
    nextLine() {
      return (
        (this.lineStart += this.line.text.length),
        this.absoluteLineEnd >= this.to
          ? ((this.absoluteLineStart = this.absoluteLineEnd),
            (this.atEnd = !0),
            this.readLine(),
            !1)
          : (this.lineStart++,
            (this.absoluteLineStart = this.absoluteLineEnd + 1),
            this.moveRangeI(),
            this.readLine(),
            !0)
      );
    }
    peekLine() {
      return this.scanLine(this.absoluteLineEnd + 1).text;
    }
    moveRangeI() {
      for (
        ;
        this.rangeI < this.ranges.length - 1 &&
        this.absoluteLineStart >= this.ranges[this.rangeI].to;
      )
        (this.rangeI++,
          (this.absoluteLineStart = Math.max(
            this.absoluteLineStart,
            this.ranges[this.rangeI].from,
          )));
    }
    scanLine(e) {
      let t = lt;
      if (((t.end = e), e >= this.to)) t.text = ``;
      else if (((t.text = this.lineChunkAt(e)), (t.end += t.text.length), this.ranges.length > 1)) {
        let e = this.absoluteLineStart,
          n = this.rangeI;
        for (; this.ranges[n].to < t.end; ) {
          n++;
          let r = this.ranges[n].from,
            i = this.lineChunkAt(r);
          ((t.end = r + i.length),
            (t.text = t.text.slice(0, this.ranges[n - 1].to - e) + i),
            (e = t.end - t.text.length));
        }
      }
      return t;
    }
    readLine() {
      let { line: e } = this,
        { text: t, end: n } = this.scanLine(this.absoluteLineStart);
      for (this.absoluteLineEnd = n, e.reset(t); e.depth < this.stack.length; e.depth++) {
        let t = this.stack[e.depth],
          n = this.parser.skipContextMarkup[t.type];
        if (!n) throw Error(`Unhandled block context ` + C[t.type]);
        let r = this.line.markers.length;
        if (!n(t, this, e)) {
          (this.line.markers.length > r &&
            (t.end = this.line.markers[this.line.markers.length - 1].to),
            e.forward());
          break;
        }
        e.forward();
      }
    }
    lineChunkAt(e) {
      let t = this.input.chunk(e),
        n;
      if (this.input.lineChunks)
        n =
          t ==
          `
`
            ? ``
            : t;
      else {
        let e = t.indexOf(`
`);
        n = e < 0 ? t : t.slice(0, e);
      }
      return e + n.length > this.to ? n.slice(0, this.to - e) : n;
    }
    prevLineEnd() {
      return this.atEnd ? this.lineStart : this.lineStart - 1;
    }
    startContext(e, t, n = 0) {
      ((this.block = Le.create(
        e,
        n,
        this.lineStart + t,
        this.block.hash,
        this.lineStart + this.line.text.length,
      )),
        this.stack.push(this.block));
    }
    startComposite(e, t, n = 0) {
      this.startContext(this.parser.getNodeType(e), t, n);
    }
    addNode(e, t, n) {
      (typeof e == `number` &&
        (e = new b(this.parser.nodeSet.types[e], k, k, (n ?? this.prevLineEnd()) - t)),
        this.block.addChild(e, t - this.block.from));
    }
    addElement(e) {
      this.block.addChild(e.toTree(this.parser.nodeSet), e.from - this.block.from);
    }
    addLeafElement(e, t) {
      this.addNode(
        this.buffer.writeElements(Et(t.children, e.marks), -t.from).finish(t.type, t.to - t.from),
        t.from,
      );
    }
    finishContext() {
      let e = this.stack.pop(),
        t = this.stack[this.stack.length - 1];
      (t.addChild(e.toTree(this.parser.nodeSet), e.from - t.from), (this.block = t));
    }
    finish() {
      for (; this.stack.length > 1; ) this.finishContext();
      return this.addGaps(this.block.toTree(this.parser.nodeSet, this.lineStart));
    }
    addGaps(e) {
      return this.ranges.length > 1
        ? dt(this.ranges, 0, e.topNode, this.ranges[0].from, this.reusePlaceholders)
        : e;
    }
    finishLeaf(e) {
      for (let t of e.parsers) if (t.finish(this, e)) return;
      let t = Et(this.parser.parseInline(e.content, e.start), e.marks);
      this.addNode(
        this.buffer.writeElements(t, -e.start).finish(C.Paragraph, e.content.length),
        e.start,
      );
    }
    elt(e, t, n, r) {
      return typeof e == `string` ? j(this.parser.getNodeType(e), t, n, r) : new gt(e, t);
    }
    get buffer() {
      return new ht(this.parser.nodeSet);
    }
  };
function dt(e, t, n, r, i) {
  let a = e[t].to,
    o = [],
    s = [],
    c = n.from + r;
  function l(n, i) {
    for (; i ? n >= a : n > a; ) {
      let i = e[t + 1].from - a;
      ((r += i), (n += i), t++, (a = e[t].to));
    }
  }
  for (let u = n.firstChild; u; u = u.nextSibling) {
    l(u.from + r, !0);
    let n = u.from + r,
      d,
      f = i.get(u.tree);
    (f ? (d = f) : u.to + r > a ? ((d = dt(e, t, u, r, i)), l(u.to + r, !1)) : (d = u.toTree()),
      o.push(d),
      s.push(n - c));
  }
  return (l(n.to + r, !1), new b(n.type, o, s, n.to + r - c, n.tree ? n.tree.propValues : void 0));
}
var ft = class e extends Se {
  constructor(e, t, n, r, i, a, o, s, c) {
    (super(),
      (this.nodeSet = e),
      (this.blockParsers = t),
      (this.leafBlockParsers = n),
      (this.blockNames = r),
      (this.endLeafBlock = i),
      (this.skipContextMarkup = a),
      (this.inlineParsers = o),
      (this.inlineNames = s),
      (this.wrappers = c),
      (this.nodeTypes = Object.create(null)));
    for (let t of e.types) this.nodeTypes[t.name] = t.id;
  }
  createParse(e, t, n) {
    let r = new ut(this, e, t, n);
    for (let i of this.wrappers) r = i(r, e, t, n);
    return r;
  }
  configure(t) {
    let n = pt(t);
    if (!n) return this;
    let { nodeSet: r, skipContextMarkup: i } = this,
      a = this.blockParsers.slice(),
      o = this.leafBlockParsers.slice(),
      s = this.blockNames.slice(),
      c = this.inlineParsers.slice(),
      l = this.inlineNames.slice(),
      u = this.endLeafBlock.slice(),
      d = this.wrappers;
    if (D(n.defineNodes)) {
      i = Object.assign({}, i);
      let e = r.types.slice(),
        t;
      for (let r of n.defineNodes) {
        let { name: n, block: a, composite: o, style: s } = typeof r == `string` ? { name: r } : r;
        if (e.some((e) => e.name == n)) continue;
        o && (i[e.length] = (e, t, n) => o(t, n, e.value));
        let c = e.length,
          l = o
            ? [`Block`, `BlockContext`]
            : a
              ? c >= C.ATXHeading1 && c <= C.SetextHeading2
                ? [`Block`, `LeafBlock`, `Heading`]
                : [`Block`, `LeafBlock`]
              : void 0;
        (e.push(fe.define({ id: c, name: n, props: l && [[y.group, l]] })),
          s &&
            ((t ||= {}), Array.isArray(s) || s instanceof ve ? (t[n] = s) : Object.assign(t, s)));
      }
      ((r = new ke(e)), t && (r = r.extend(m(t))));
    }
    if ((D(n.props) && (r = r.extend(...n.props)), D(n.remove)))
      for (let e of n.remove) {
        let t = this.blockNames.indexOf(e),
          n = this.inlineNames.indexOf(e);
        (t > -1 && (a[t] = o[t] = void 0), n > -1 && (c[n] = void 0));
      }
    if (D(n.parseBlock))
      for (let e of n.parseBlock) {
        let t = s.indexOf(e.name);
        if (t > -1) ((a[t] = e.parse), (o[t] = e.leaf));
        else {
          let t = e.before ? O(s, e.before) : e.after ? O(s, e.after) + 1 : s.length - 1;
          (a.splice(t, 0, e.parse), o.splice(t, 0, e.leaf), s.splice(t, 0, e.name));
        }
        e.endLeaf && u.push(e.endLeaf);
      }
    if (D(n.parseInline))
      for (let e of n.parseInline) {
        let t = l.indexOf(e.name);
        if (t > -1) c[t] = e.parse;
        else {
          let t = e.before ? O(l, e.before) : e.after ? O(l, e.after) + 1 : l.length - 1;
          (c.splice(t, 0, e.parse), l.splice(t, 0, e.name));
        }
      }
    return (n.wrap && (d = d.concat(n.wrap)), new e(r, a, o, s, u, i, c, l, d));
  }
  getNodeType(e) {
    let t = this.nodeTypes[e];
    if (t == null) throw RangeError(`Unknown node type '${e}'`);
    return t;
  }
  parseInline(e, t) {
    let n = new F(this, e, t);
    e: for (let e = t; e < n.end; ) {
      let t = n.char(e);
      for (let r of this.inlineParsers)
        if (r) {
          let i = r(n, t, e);
          if (i >= 0) {
            e = i;
            continue e;
          }
        }
      e++;
    }
    return n.resolveMarkers(0);
  }
};
function D(e) {
  return e != null && e.length > 0;
}
function pt(e) {
  if (!Array.isArray(e)) return e;
  if (e.length == 0) return null;
  let t = pt(e[0]);
  if (e.length == 1) return t;
  let n = pt(e.slice(1));
  if (!n || !t) return t || n;
  let r = (e, t) => (e || k).concat(t || k),
    i = t.wrap,
    a = n.wrap;
  return {
    props: r(t.props, n.props),
    defineNodes: r(t.defineNodes, n.defineNodes),
    parseBlock: r(t.parseBlock, n.parseBlock),
    parseInline: r(t.parseInline, n.parseInline),
    remove: r(t.remove, n.remove),
    wrap: i ? (a ? (e, t, n, r) => i(a(e, t, n, r), t, n, r) : i) : a,
  };
}
function O(e, t) {
  let n = e.indexOf(t);
  if (n < 0) throw RangeError(`Position specified relative to unknown parser ${t}`);
  return n;
}
var mt = [fe.none];
for (let e = 1, t; (t = C[e]); e++)
  mt[e] = fe.define({
    id: e,
    name: t,
    props:
      e >= C.Escape
        ? []
        : [[y.group, e in Ve ? [`Block`, `BlockContext`] : [`Block`, `LeafBlock`]]],
    top: t == `Document`,
  });
var k = [],
  ht = class {
    constructor(e) {
      ((this.nodeSet = e), (this.content = []), (this.nodes = []));
    }
    write(e, t, n, r = 0) {
      return (this.content.push(e, t, n, 4 + r * 4), this);
    }
    writeElements(e, t = 0) {
      for (let n of e) n.writeTo(this, t);
      return this;
    }
    finish(e, t) {
      return b.build({
        buffer: this.content,
        nodeSet: this.nodeSet,
        reused: this.nodes,
        topID: e,
        length: t,
      });
    }
  },
  A = class {
    constructor(e, t, n, r = k) {
      ((this.type = e), (this.from = t), (this.to = n), (this.children = r));
    }
    writeTo(e, t) {
      let n = e.content.length;
      (e.writeElements(this.children, t),
        e.content.push(this.type, this.from + t, this.to + t, e.content.length + 4 - n));
    }
    toTree(e) {
      return new ht(e)
        .writeElements(this.children, -this.from)
        .finish(this.type, this.to - this.from);
    }
  },
  gt = class {
    constructor(e, t) {
      ((this.tree = e), (this.from = t));
    }
    get to() {
      return this.from + this.tree.length;
    }
    get type() {
      return this.tree.type.id;
    }
    get children() {
      return k;
    }
    writeTo(e, t) {
      (e.nodes.push(this.tree), e.content.push(e.nodes.length - 1, this.from + t, this.to + t, -1));
    }
    toTree() {
      return this.tree;
    }
  };
function j(e, t, n, r) {
  return new A(e, t, n, r);
}
var _t = { resolve: `Emphasis`, mark: `EmphasisMark` },
  vt = { resolve: `Emphasis`, mark: `EmphasisMark` },
  M = {},
  yt = {},
  N = class {
    constructor(e, t, n, r, i = n - t) {
      ((this.type = e), (this.from = t), (this.to = n), (this.side = r), (this.size = i));
    }
  },
  bt = `!"#$%&'()*+,-./:;<=>?@[\\]^_\`{|}~`,
  P = /[!"#$%&'()*+,\-.\/:;<=>?@\[\\\]^_`{|}~\xA1\u2010-\u2027]/;
try {
  P = RegExp(`[\\p{S}|\\p{P}]`, `u`);
} catch {}
var xt = {
  Escape(e, t, n) {
    if (t != 92 || n == e.end - 1) return -1;
    let r = e.char(n + 1);
    for (let t = 0; t < 32; t++) if (bt.charCodeAt(t) == r) return e.append(j(C.Escape, n, n + 2));
    return -1;
  },
  Entity(e, t, n) {
    if (t != 38) return -1;
    let r = /^(?:#\d+|#x[a-f\d]+|\w+);/i.exec(e.slice(n + 1, n + 31));
    return r ? e.append(j(C.Entity, n, n + 1 + r[0].length)) : -1;
  },
  InlineCode(e, t, n) {
    if (t != 96 || (n && e.char(n - 1) == 96)) return -1;
    let r = n + 1;
    for (; r < e.end && e.char(r) == 96; ) r++;
    let i = r - n,
      a = 0;
    for (; r < e.end; r++)
      if (e.char(r) == 96) {
        if ((a++, a == i && e.char(r + 1) != 96))
          return e.append(
            j(C.InlineCode, n, r + 1, [j(C.CodeMark, n, n + i), j(C.CodeMark, r + 1 - i, r + 1)]),
          );
      } else a = 0;
    return -1;
  },
  HTMLTag(e, t, n) {
    if (t != 60 || n == e.end - 1) return -1;
    let r = e.slice(n + 1, e.end),
      i =
        /^(?:[a-z][-\w+.]+:[^\s>]+|[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)*)>/i.exec(
          r,
        );
    if (i)
      return e.append(
        j(C.Autolink, n, n + 1 + i[0].length, [
          j(C.LinkMark, n, n + 1),
          j(C.URL, n + 1, n + i[0].length),
          j(C.LinkMark, n + i[0].length, n + 1 + i[0].length),
        ]),
      );
    let a = /^!--(?:-?>|[^]*?-->)/.exec(r);
    if (a) return e.append(j(C.Comment, n, n + 1 + a[0].length));
    let o = /^\?[^]*?\?>/.exec(r);
    if (o) return e.append(j(C.ProcessingInstruction, n, n + 1 + o[0].length));
    let s =
      /^(?:![A-Z][^]*?>|!\[CDATA\[[^]*?\]\]>|\/[a-zA-Z][\w-]*\s*>|[a-zA-Z][\w-]*(\s+[a-zA-Z:_][\w-.:]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>)/.exec(
        r,
      );
    return s ? e.append(j(C.HTMLTag, n, n + 1 + s[0].length)) : -1;
  },
  Emphasis(e, t, n) {
    if (t != 95 && t != 42) return -1;
    let r = n + 1;
    for (; e.char(r) == t; ) r++;
    let i = e.slice(n - 1, n),
      a = e.slice(r, r + 1),
      o = P.test(i),
      s = P.test(a),
      c = /\s|^$/.test(i),
      l = /\s|^$/.test(a),
      u = !l && (!s || c || o),
      d = !c && (!o || l || s),
      f = u && (t == 42 || !d || o),
      p = d && (t == 42 || !u || s);
    return e.append(new N(t == 95 ? _t : vt, n, r, !!f | (p ? 2 : 0)));
  },
  HardBreak(e, t, n) {
    if (t == 92 && e.char(n + 1) == 10) return e.append(j(C.HardBreak, n, n + 2));
    if (t == 32) {
      let t = n + 1;
      for (; e.char(t) == 32; ) t++;
      if (e.char(t) == 10 && t >= n + 2) return e.append(j(C.HardBreak, n, t + 1));
    }
    return -1;
  },
  Link(e, t, n) {
    return t == 91 ? e.append(new N(M, n, n + 1, 1)) : -1;
  },
  Image(e, t, n) {
    return t == 33 && e.char(n + 1) == 91 ? e.append(new N(yt, n, n + 2, 1)) : -1;
  },
  LinkEnd(e, t, n) {
    if (t != 93) return -1;
    for (let t = e.parts.length - 1; t >= 0; t--) {
      let r = e.parts[t];
      if (r instanceof N && (r.type == M || r.type == yt)) {
        if (!r.side || (e.skipSpace(r.to) == n && !/[(\[]/.test(e.slice(n + 1, n + 2))))
          return ((e.parts[t] = null), -1);
        let i = e.takeContent(t),
          a = (e.parts[t] = St(e, i, r.type == M ? C.Link : C.Image, r.from, n + 1));
        if (r.type == M)
          for (let n = 0; n < t; n++) {
            let t = e.parts[n];
            t instanceof N && t.type == M && (t.side = 0);
          }
        return a.to;
      }
    }
    return -1;
  },
};
function St(e, t, n, r, i) {
  let { text: a } = e,
    o = e.char(i),
    s = i;
  if (
    (t.unshift(j(C.LinkMark, r, r + (n == C.Image ? 2 : 1))),
    t.push(j(C.LinkMark, i - 1, i)),
    o == 40)
  ) {
    let n = e.skipSpace(i + 1),
      r = Ct(a, n - e.offset, e.offset),
      o;
    (r &&
      ((n = e.skipSpace(r.to)),
      n != r.to && ((o = wt(a, n - e.offset, e.offset)), o && (n = e.skipSpace(o.to)))),
      e.char(n) == 41 &&
        (t.push(j(C.LinkMark, i, i + 1)),
        (s = n + 1),
        r && t.push(r),
        o && t.push(o),
        t.push(j(C.LinkMark, n, s))));
  } else if (o == 91) {
    let n = Tt(a, i - e.offset, e.offset, !1);
    n && (t.push(n), (s = n.to));
  }
  return j(n, r, s, t);
}
function Ct(e, t, n) {
  if (e.charCodeAt(t) == 60) {
    for (let r = t + 1, i = !1; r < e.length; r++) {
      let a = e.charCodeAt(r);
      if (a == 62 && !i) return j(C.URL, t + n, r + 1 + n);
      if ((a == 60 && !i) || a == 10) return !1;
      i = !i && a == 92;
    }
    return null;
  }
  {
    let r = 0,
      i = t;
    for (let t = !1; i < e.length; i++) {
      let n = e.charCodeAt(i);
      if (w(n)) break;
      if (t) t = !1;
      else if (n == 40) r++;
      else if (n == 41) {
        if (!r) break;
        r--;
      } else n == 92 && (t = !0);
    }
    return i > t ? j(C.URL, t + n, i + n) : i == e.length && null;
  }
}
function wt(e, t, n) {
  let r = e.charCodeAt(t);
  if (r != 39 && r != 34 && r != 40) return !1;
  let i = r == 40 ? 41 : r;
  for (let r = t + 1, a = !1; r < e.length; r++) {
    let o = e.charCodeAt(r);
    if (a) a = !1;
    else if (o == i) return j(C.LinkTitle, t + n, r + 1 + n);
    else o == 92 && (a = !0);
  }
  return null;
}
function Tt(e, t, n, r) {
  for (let i = !1, a = t + 1, o = Math.min(e.length, a + 1e3); a < o; a++) {
    let o = e.charCodeAt(a);
    if (i) i = !1;
    else if (o == 93) return !r && j(C.LinkLabel, t + n, a + 1 + n);
    else {
      if ((r && !w(o) && (r = !1), o == 91)) return !1;
      o == 92 && (i = !0);
    }
  }
  return null;
}
var F = class {
  constructor(e, t, n) {
    ((this.parser = e), (this.text = t), (this.offset = n), (this.parts = []));
  }
  char(e) {
    return e >= this.end ? -1 : this.text.charCodeAt(e - this.offset);
  }
  get end() {
    return this.offset + this.text.length;
  }
  slice(e, t) {
    return this.text.slice(e - this.offset, t - this.offset);
  }
  append(e) {
    return (this.parts.push(e), e.to);
  }
  addDelimiter(e, t, n, r, i) {
    return this.append(new N(e, t, n, !!r | (i ? 2 : 0)));
  }
  get hasOpenLink() {
    for (let e = this.parts.length - 1; e >= 0; e--) {
      let t = this.parts[e];
      if (t instanceof N && (t.type == M || t.type == yt)) return !0;
    }
    return !1;
  }
  addElement(e) {
    return this.append(e);
  }
  resolveMarkers(e) {
    for (let t = e; t < this.parts.length; t++) {
      let n = this.parts[t];
      if (!(n instanceof N && n.type.resolve && n.side & 2)) continue;
      let r = n.type == _t || n.type == vt,
        i = n.to - n.from,
        a,
        o = t - 1;
      for (; o >= e; o--) {
        let e = this.parts[o];
        if (
          e instanceof N &&
          e.side & 1 &&
          e.type == n.type &&
          !(
            r &&
            (n.side & 1 || e.side & 2) &&
            (e.size + n.size) % 3 == 0 &&
            (e.size % 3 || n.size % 3)
          )
        ) {
          a = e;
          break;
        }
      }
      if (!a) continue;
      let s = n.type.resolve,
        c = [],
        l = a.from,
        u = n.to;
      if (r) {
        let e = Math.min(2, a.to - a.from, i);
        ((l = a.to - e), (u = n.from + e), (s = e == 1 ? `Emphasis` : `StrongEmphasis`));
      }
      a.type.mark && c.push(this.elt(a.type.mark, l, a.to));
      for (let e = o + 1; e < t; e++)
        (this.parts[e] instanceof A && c.push(this.parts[e]), (this.parts[e] = null));
      n.type.mark && c.push(this.elt(n.type.mark, n.from, u));
      let d = this.elt(s, l, u, c);
      ((this.parts[o] = r && a.from != l ? new N(a.type, a.from, l, a.side, a.size) : null),
        (this.parts[t] = r && n.to != u ? new N(n.type, u, n.to, n.side, n.size) : null)
          ? this.parts.splice(t, 0, d)
          : (this.parts[t] = d));
    }
    let t = [];
    for (let n = e; n < this.parts.length; n++) {
      let e = this.parts[n];
      e instanceof A && t.push(e);
    }
    return t;
  }
  findOpeningDelimiter(e) {
    for (let t = this.parts.length - 1; t >= 0; t--) {
      let n = this.parts[t];
      if (n instanceof N && n.type == e && n.side & 1) return t;
    }
    return null;
  }
  takeContent(e) {
    let t = this.resolveMarkers(e);
    return ((this.parts.length = e), t);
  }
  getDelimiterAt(e) {
    let t = this.parts[e];
    return t instanceof N ? t : null;
  }
  skipSpace(e) {
    return T(this.text, e - this.offset) + this.offset;
  }
  elt(e, t, n, r) {
    return typeof e == `string` ? j(this.parser.getNodeType(e), t, n, r) : new gt(e, t);
  }
};
((F.linkStart = M), (F.imageStart = yt), (F.emphasisAsterisk = vt), (F.emphasisUnderscore = _t));
function Et(e, t) {
  if (!t.length) return e;
  if (!e.length) return t;
  let n = e.slice(),
    r = 0;
  for (let e of t) {
    for (; r < n.length && n[r].to < e.to; ) r++;
    if (r < n.length && n[r].from < e.from) {
      let t = n[r];
      t instanceof A && (n[r] = new A(t.type, t.from, t.to, Et(t.children, [e])));
    } else n.splice(r++, 0, e);
  }
  return n;
}
function Dt(e, t, n) {
  for (let r = t, i = !1; r > e; ) {
    let t = Math.max(e, r - 256),
      a = n.read(t, r);
    for (let e = a.length - 1; e >= 0; e--) {
      let n = a.charCodeAt(e);
      if (n == 10) {
        if (i) return t + e;
        i = !0;
      } else !w(n) && n != 62 && (i = !1);
    }
    r = t;
  }
  return e;
}
var Ot = [C.CodeBlock, C.ListItem, C.OrderedList, C.BulletList],
  kt = class {
    constructor(e, t) {
      ((this.fragments = e),
        (this.input = t),
        (this.i = 0),
        (this.fragment = null),
        (this.fragmentEnd = -1),
        (this.cursor = null),
        e.length && (this.fragment = e[this.i++]));
    }
    nextFragment() {
      ((this.fragment = this.i < this.fragments.length ? this.fragments[this.i++] : null),
        (this.cursor = null),
        (this.fragmentEnd = -1));
    }
    moveTo(e, t) {
      for (; this.fragment && this.fragment.to <= e; ) this.nextFragment();
      if (!this.fragment || this.fragment.from > (e ? e - 1 : 0)) return !1;
      this.fragmentEnd < 0 &&
        (this.fragmentEnd = this.fragment.openEnd
          ? Dt(this.fragment.from, this.fragment.to, this.input)
          : this.fragment.to);
      let n = this.cursor;
      n ||
        ((n = this.cursor = this.fragment.tree.cursor(ue.IncludeAnonymous | ue.IgnoreMounts)),
        n.firstChild());
      let r = e + this.fragment.offset;
      for (; n.to <= r; ) if (!n.parent()) return !1;
      for (;;) {
        if (n.from >= r) return this.fragment.from <= t;
        if (!n.childAfter(r)) return !1;
      }
    }
    matches(e) {
      let t = this.cursor.tree;
      for (; t && t.type.isAnonymous && t.children[0] instanceof b; ) t = t.children[0];
      return t && t.prop(y.contextHash) == e;
    }
    takeNodes(e) {
      let t = this.cursor,
        n = this.fragment.offset,
        r = this.fragmentEnd - +!!this.fragment.openEnd,
        i = e.absoluteLineStart,
        a = i,
        o = e.block.children.length,
        s = (e.lineStart - e.block.from) >> 2,
        c = a,
        l = o;
      e: for (;;) {
        if (
          t.to - n > Math.min(r, e.to) ||
          (t.type.isAnonymous && t.tree && (t.to - t.from > s || !At(t.tree)))
        ) {
          if (t.type.isAnonymous && t.firstChild()) continue;
          break;
        }
        let i = jt(t.from - n, e.ranges);
        if (t.to - n <= e.ranges[e.rangeI].to) e.addNode(t.tree, i);
        else {
          let n = new b(e.parser.nodeSet.types[C.Paragraph], [], [], 0, e.block.hashProp);
          (e.reusePlaceholders.set(n, t.tree), e.addNode(n, i));
        }
        for (
          (t.type.isAnonymous || t.type.is(`Block`)) &&
          (t.type.isAnonymous || Ot.indexOf(t.type.id) < 0
            ? ((a = c = t.to - n), (o = l = e.block.children.length))
            : ((a = c),
              (o = l),
              t.type.id == C.ListItem && ((c = t.to - n), (l = e.block.children.length))));
          ;
        ) {
          if (t.nextSibling()) continue e;
          if (!t.parent() || !t.type.isAnonymous) break e;
        }
      }
      for (; e.block.children.length > o; ) (e.block.children.pop(), e.block.positions.pop());
      return a - i;
    }
  };
function At(e) {
  for (; e.type.isAnonymous; ) {
    let t = e.children[e.children.length - 1];
    if (t instanceof b) e = t;
    else return !1;
  }
  return e.type.is(`Block`) && Ot.indexOf(e.type.id) < 0;
}
function jt(e, t) {
  let n = e;
  for (let r = 1; r < t.length; r++) {
    let i = t[r - 1].to,
      a = t[r].from;
    i < e && (n -= a - i);
  }
  return n;
}
var Mt = m({
    "Blockquote/...": h.quote,
    HorizontalRule: h.contentSeparator,
    "ATXHeading1/... SetextHeading1/...": h.heading1,
    "ATXHeading2/... SetextHeading2/...": h.heading2,
    "ATXHeading3/...": h.heading3,
    "ATXHeading4/...": h.heading4,
    "ATXHeading5/...": h.heading5,
    "ATXHeading6/...": h.heading6,
    "Comment CommentBlock": h.comment,
    Escape: h.escape,
    Entity: h.character,
    "Emphasis/...": h.emphasis,
    "StrongEmphasis/...": h.strong,
    "Link/... Image/...": h.link,
    "OrderedList/... BulletList/...": h.list,
    "BlockQuote/...": h.quote,
    "InlineCode CodeText": h.monospace,
    "URL Autolink": h.url,
    "HeaderMark HardBreak QuoteMark ListMark LinkMark EmphasisMark CodeMark":
      h.processingInstruction,
    "CodeInfo LinkLabel": h.labelName,
    LinkTitle: h.string,
    Paragraph: h.content,
  }),
  Nt = new ft(
    new ke(mt).extend(Mt),
    Object.keys(rt).map((e) => rt[e]),
    Object.keys(rt).map((e) => st[e]),
    Object.keys(rt),
    ct,
    Ve,
    Object.keys(xt).map((e) => xt[e]),
    Object.keys(xt),
    [],
  );
function Pt(e, t, n) {
  let r = [];
  for (let i = e.firstChild, a = t; ; i = i.nextSibling) {
    let e = i ? i.from : n;
    if ((e > a && r.push({ from: a, to: e }), !i)) break;
    a = i.to;
  }
  return r;
}
function Ft(e) {
  let { codeParser: t, htmlParser: n } = e;
  return {
    wrap: ge((e, r) => {
      let i = e.type.id;
      if (t && (i == C.CodeBlock || i == C.FencedCode)) {
        let n = ``;
        if (i == C.FencedCode) {
          let t = e.node.getChild(C.CodeInfo);
          t && (n = r.read(t.from, t.to));
        }
        let a = t(n);
        if (a)
          return {
            parser: a,
            overlay: (e) => e.type.id == C.CodeText,
            bracketed: i == C.FencedCode,
          };
      } else if (n && (i == C.HTMLBlock || i == C.HTMLTag || i == C.CommentBlock))
        return { parser: n, overlay: Pt(e.node, e.from, e.to) };
      return null;
    }),
  };
}
var It = { resolve: `Strikethrough`, mark: `StrikethroughMark` },
  Lt = {
    defineNodes: [
      { name: `Strikethrough`, style: { "Strikethrough/...": h.strikethrough } },
      { name: `StrikethroughMark`, style: h.processingInstruction },
    ],
    parseInline: [
      {
        name: `Strikethrough`,
        parse(e, t, n) {
          if (t != 126 || e.char(n + 1) != 126 || e.char(n + 2) == 126) return -1;
          let r = e.slice(n - 1, n),
            i = e.slice(n + 2, n + 3),
            a = /\s|^$/.test(r),
            o = /\s|^$/.test(i),
            s = P.test(r),
            c = P.test(i);
          return e.addDelimiter(It, n, n + 2, !o && (!c || a || s), !a && (!s || o || c));
        },
        after: `Emphasis`,
      },
    ],
  };
function I(e, t, n = 0, r, i = 0) {
  let a = 0,
    o = !0,
    s = -1,
    c = -1,
    l = !1,
    u = () => {
      r.push(e.elt(`TableCell`, i + s, i + c, e.parser.parseInline(t.slice(s, c), i + s)));
    };
  for (let d = n; d < t.length; d++) {
    let n = t.charCodeAt(d);
    (n == 124 && !l
      ? ((!o || s > -1) && a++,
        (o = !1),
        r && (s > -1 && u(), r.push(e.elt(`TableDelimiter`, d + i, d + i + 1))),
        (s = c = -1))
      : (l || (n != 32 && n != 9)) && (s < 0 && (s = d), (c = d + 1)),
      (l = !l && n == 92));
  }
  return (s > -1 && (a++, r && u()), a);
}
function Rt(e, t) {
  for (let n = t; n < e.length; n++) {
    let t = e.charCodeAt(n);
    if (t == 124) return !0;
    t == 92 && n++;
  }
  return !1;
}
var zt = /^(?:\s*>)*(?:\s*\|)?(\s*:?-+:?\s*\|)+(\s*:?-+:?\s*)?$/,
  Bt = class {
    constructor() {
      this.rows = null;
    }
    nextLine(e, t, n) {
      if (this.rows == null) {
        this.rows = !1;
        let r;
        if ((t.next == 45 || t.next == 58 || t.next == 124) && zt.test((r = t.text.slice(t.pos)))) {
          let i = [];
          I(e, n.content, 0, i, n.start) == I(e, r, 0) &&
            (this.rows = [
              e.elt(`TableHeader`, n.start, n.start + n.content.length, i),
              e.elt(`TableDelimiter`, e.lineStart + t.pos, e.lineStart + t.text.length),
            ]);
        }
      } else if (this.rows) {
        let n = [];
        (I(e, t.text, t.pos, n, e.lineStart),
          this.rows.push(e.elt(`TableRow`, e.lineStart + t.pos, e.lineStart + t.text.length, n)));
      }
      return !1;
    }
    finish(e, t) {
      return this.rows
        ? (e.addLeafElement(t, e.elt(`Table`, t.start, t.start + t.content.length, this.rows)), !0)
        : !1;
    }
  },
  Vt = {
    defineNodes: [
      { name: `Table`, block: !0 },
      { name: `TableHeader`, style: { "TableHeader/...": h.heading } },
      `TableRow`,
      { name: `TableCell`, style: h.content },
      { name: `TableDelimiter`, style: h.processingInstruction },
    ],
    parseBlock: [
      {
        name: `Table`,
        leaf(e, t) {
          return Rt(t.content, 0) ? new Bt() : null;
        },
        endLeaf(e, t, n) {
          if (n.parsers.some((e) => e instanceof Bt) || !Rt(t.text, t.basePos)) return !1;
          let r = e.peekLine();
          return zt.test(r) && I(e, t.text, t.basePos) == I(e, r, t.basePos);
        },
        before: `SetextHeading`,
      },
    ],
  },
  Ht = class {
    nextLine() {
      return !1;
    }
    finish(e, t) {
      return (
        e.addLeafElement(
          t,
          e.elt(`Task`, t.start, t.start + t.content.length, [
            e.elt(`TaskMarker`, t.start, t.start + 3),
            ...e.parser.parseInline(t.content.slice(3), t.start + 3),
          ]),
        ),
        !0
      );
    }
  },
  Ut = {
    defineNodes: [
      { name: `Task`, block: !0, style: h.list },
      { name: `TaskMarker`, style: h.atom },
    ],
    parseBlock: [
      {
        name: `TaskList`,
        leaf(e, t) {
          return /^\[[ xX]\][ \t]/.test(t.content) && e.parentType().name == `ListItem`
            ? new Ht()
            : null;
        },
        after: `SetextHeading`,
      },
    ],
  },
  Wt = /(www\.)|(https?:\/\/)|([\w.+-]{1,100}@)|(mailto:|xmpp:)/gy,
  Gt = /[\w-]+(\.[\w-]+)+(:\d+)?(\/[^\s<]*)?/gy,
  Kt = /[\w-]+\.[\w-]+($|[/:])/,
  qt = /[\w.+-]+@[\w-]+(\.[\w.-]+)+/gy,
  Jt = /\/[a-zA-Z\d@.]+/gy;
function Yt(e, t, n, r) {
  let i = 0;
  for (let a = t; a < n; a++) e[a] == r && i++;
  return i;
}
function Xt(e, t) {
  Gt.lastIndex = t;
  let n = Gt.exec(e);
  if (!n || Kt.exec(n[0])[0].indexOf(`_`) > -1) return -1;
  let r = t + n[0].length;
  for (;;) {
    let n = e[r - 1],
      i;
    if (/[?!.,:*_~]/.test(n) || (n == `)` && Yt(e, t, r, `)`) > Yt(e, t, r, `(`))) r--;
    else if (n == `;` && (i = /&(?:#\d+|#x[a-f\d]+|\w+);$/.exec(e.slice(t, r)))) r = t + i.index;
    else break;
  }
  return r;
}
function Zt(e, t) {
  qt.lastIndex = t;
  let n = qt.exec(e);
  if (!n) return -1;
  let r = n[0][n[0].length - 1];
  return r == `_` || r == `-` ? -1 : t + n[0].length - +(r == `.`);
}
var Qt = [
  Vt,
  Ut,
  Lt,
  {
    parseInline: [
      {
        name: `Autolink`,
        parse(e, t, n) {
          let r = n - e.offset;
          if (r && /\w/.test(e.text[r - 1])) return -1;
          Wt.lastIndex = r;
          let i = Wt.exec(e.text),
            a = -1;
          return !i ||
            (i[1] || i[2]
              ? ((a = Xt(e.text, r + i[0].length)),
                a > -1 &&
                  e.hasOpenLink &&
                  (a = r + /([^\[\]]|\[[^\]]*\])*/.exec(e.text.slice(r, a))[0].length))
              : i[3]
                ? (a = Zt(e.text, r))
                : ((a = Zt(e.text, r + i[0].length)),
                  a > -1 &&
                    i[0] == `xmpp:` &&
                    ((Jt.lastIndex = a), (i = Jt.exec(e.text)), i && (a = i.index + i[0].length))),
            a < 0)
            ? -1
            : (e.addElement(e.elt(`URL`, n, a + e.offset)), a + e.offset);
        },
      },
    ],
  },
];
function $t(e, t, n) {
  return (r, i, a) => {
    if (i != e || r.char(a + 1) == e) return -1;
    let o = [r.elt(n, a, a + 1)];
    for (let i = a + 1; i < r.end; i++) {
      let s = r.char(i);
      if (s == e) return r.addElement(r.elt(t, a, i + 1, o.concat(r.elt(n, i, i + 1))));
      if ((s == 92 && o.push(r.elt(`Escape`, i, i++ + 2)), w(s))) break;
    }
    return -1;
  };
}
var en = {
    defineNodes: [
      { name: `Superscript`, style: h.special(h.content) },
      { name: `SuperscriptMark`, style: h.processingInstruction },
    ],
    parseInline: [{ name: `Superscript`, parse: $t(94, `Superscript`, `SuperscriptMark`) }],
  },
  tn = {
    defineNodes: [
      { name: `Subscript`, style: h.special(h.content) },
      { name: `SubscriptMark`, style: h.processingInstruction },
    ],
    parseInline: [{ name: `Subscript`, parse: $t(126, `Subscript`, `SubscriptMark`) }],
  },
  nn = {
    defineNodes: [{ name: `Emoji`, style: h.character }],
    parseInline: [
      {
        name: `Emoji`,
        parse(e, t, n) {
          let r;
          return t != 58 || !(r = /^[a-zA-Z_0-9]+:/.exec(e.slice(n + 1, e.end)))
            ? -1
            : e.addElement(e.elt(`Emoji`, n, n + 1 + r[0].length));
        },
      },
    ],
  },
  rn = he({ commentTokens: { block: { open: `<!--`, close: `-->` } } }),
  an = new y(),
  on = Nt.configure({
    props: [
      Me.add((e) =>
        !e.is(`Block`) || e.is(`Document`) || sn(e) != null || cn(e)
          ? void 0
          : (e, t) => ({ from: t.doc.lineAt(e.from).to, to: e.to }),
      ),
      an.add(sn),
      r.add({ Document: () => null }),
      a.add({ Document: rn }),
    ],
  });
function sn(e) {
  let t = /^(?:ATX|Setext)Heading(\d)$/.exec(e.name);
  return t ? +t[1] : void 0;
}
function cn(e) {
  return e.name == `OrderedList` || e.name == `BulletList`;
}
function ln(e, t) {
  let n = e;
  for (;;) {
    let e = n.nextSibling,
      r;
    if (!e || ((r = sn(e.type)) != null && r <= t)) break;
    n = e;
  }
  return n.to;
}
var un = le.of((e, n, r) => {
  for (let i = t(e).resolveInner(r, -1); i && !(i.from < n); i = i.parent) {
    let e = i.type.prop(an);
    if (e == null) continue;
    let t = ln(i, e);
    if (t > r) return { from: r, to: t };
  }
  return null;
});
function dn(e) {
  return new Te(rn, e, [], `markdown`);
}
var fn = dn(on),
  L = dn(
    on.configure([
      Qt,
      tn,
      en,
      nn,
      { props: [Me.add({ Table: (e, t) => ({ from: t.doc.lineAt(e.from).to, to: e.to }) })] },
    ]),
  );
function pn(e, t) {
  return (n) => {
    if (n && e) {
      let t = null;
      if (
        ((n = /\S*/.exec(n)[0]),
        (t = typeof e == `function` ? e(n) : v.matchLanguageName(e, n, !0)),
        t instanceof v)
      )
        return t.support ? t.support.language.parser : Oe.getSkippingParser(t.load());
      if (t) return t.parser;
    }
    return t ? t.parser : null;
  };
}
var mn = class {
  constructor(e, t, n, r, i, a, o) {
    ((this.node = e),
      (this.from = t),
      (this.to = n),
      (this.spaceBefore = r),
      (this.spaceAfter = i),
      (this.type = a),
      (this.item = o));
  }
  blank(e, t = !0) {
    let n = this.spaceBefore + (this.node.name == `Blockquote` ? `>` : ``);
    if (e != null) {
      for (; n.length < e; ) n += ` `;
      return n;
    }
    for (let e = this.to - this.from - n.length - this.spaceAfter.length; e > 0; e--) n += ` `;
    return n + (t ? this.spaceAfter : ``);
  }
  marker(e, t) {
    let n = this.node.name == `OrderedList` ? String(+gn(this.item, e)[2] + t) : ``;
    return this.spaceBefore + n + this.type + this.spaceAfter;
  }
};
function hn(e, t) {
  let n = [],
    r = [];
  for (let t = e; t; t = t.parent) {
    if (t.name == `FencedCode`) return r;
    (t.name == `ListItem` || t.name == `Blockquote`) && n.push(t);
  }
  for (let e = n.length - 1; e >= 0; e--) {
    let i = n[e],
      a,
      o = t.lineAt(i.from),
      s = i.from - o.from;
    if (i.name == `Blockquote` && (a = /^ *>( ?)/.exec(o.text.slice(s))))
      r.push(new mn(i, s, s + a[0].length, ``, a[1], `>`, null));
    else if (
      i.name == `ListItem` &&
      i.parent.name == `OrderedList` &&
      (a = /^( *)\d+([.)])( *)/.exec(o.text.slice(s)))
    ) {
      let e = a[3],
        t = a[0].length;
      (e.length >= 4 && ((e = e.slice(0, e.length - 4)), (t -= 4)),
        r.push(new mn(i.parent, s, s + t, a[1], e, a[2], i)));
    } else if (
      i.name == `ListItem` &&
      i.parent.name == `BulletList` &&
      (a = /^( *)([-+*])( {1,4}\[[ xX]\])?( +)/.exec(o.text.slice(s)))
    ) {
      let e = a[4],
        t = a[0].length;
      e.length > 4 && ((e = e.slice(0, e.length - 4)), (t -= 4));
      let n = a[2];
      (a[3] && (n += a[3].replace(/[xX]/, ` `)), r.push(new mn(i.parent, s, s + t, a[1], e, n, i)));
    }
  }
  return r;
}
function gn(e, t) {
  return /^(\s*)(\d+)(?=[.)])/.exec(t.sliceString(e.from, e.from + 10));
}
function _n(e, t, n, r = 0) {
  for (let i = -1, a = e; ; ) {
    if (a.name == `ListItem`) {
      let e = gn(a, t),
        o = +e[2];
      if (i >= 0) {
        if (o != i + 1) return;
        n.push({ from: a.from + e[1].length, to: a.from + e[0].length, insert: String(i + 2 + r) });
      }
      i = o;
    }
    let e = a.nextSibling;
    if (!e) break;
    a = e;
  }
}
function vn(e, t) {
  let n = /^[ \t]*/.exec(e)[0].length;
  if (!n || t.facet(re) != `	`) return e;
  let r = _(e, 4, n),
    i = ``;
  for (let e = r; e > 0; ) e >= 4 ? ((i += `	`), (e -= 4)) : ((i += ` `), e--);
  return i + e.slice(n);
}
var yn =
    (e = {}) =>
    ({ state: n, dispatch: r }) => {
      let i = t(n),
        { doc: a } = n,
        o = null,
        s = n.changeByRange((t) => {
          if (!t.empty || (!L.isActiveAt(n, t.from, -1) && !L.isActiveAt(n, t.from, 1)))
            return (o = { range: t });
          let r = t.from,
            s = a.lineAt(r),
            c = hn(i.resolveInner(r, -1), a);
          for (; c.length && c[c.length - 1].from > r - s.from; ) c.pop();
          if (!c.length) return (o = { range: t });
          let l = c[c.length - 1];
          if (l.to - l.spaceAfter.length > r - s.from) return (o = { range: t });
          let d = r >= l.to - l.spaceAfter.length && !/\S/.test(s.text.slice(l.to));
          if (l.item && d) {
            if (l.item.from < s.from && !/^[\s>]*$/.test(s.text.slice(0, l.to)))
              return (o = { range: t });
            let i = l.node.firstChild,
              d = l.node.getChild(`ListItem`, `ListItem`);
            if (
              i.to >= r ||
              (d && d.to < r) ||
              (s.from > 0 && !/[^\s>]/.test(a.lineAt(s.from - 1).text)) ||
              e.nonTightLists === !1
            ) {
              let e = c.length > 1 ? c[c.length - 2] : null,
                t,
                n = ``;
              e && e.item
                ? ((t = s.from + e.from), (n = e.marker(a, 1)))
                : (t = s.from + (e ? e.to : 0));
              let i = [{ from: t, to: r, insert: n }];
              return (
                l.node.name == `OrderedList` && _n(l.item, a, i, -2),
                e && e.node.name == `OrderedList` && _n(e.item, a, i),
                { range: u.cursor(t + n.length), changes: i }
              );
            }
            {
              let e = Cn(c, n, s);
              return {
                range: u.cursor(r + e.length + 1),
                changes: { from: s.from, insert: e + n.lineBreak },
              };
            }
          }
          if (l.node.name == `Blockquote` && d && s.from) {
            let e = a.lineAt(s.from - 1),
              r = />\s*$/.exec(e.text);
            if (r && r.index == l.from) {
              let i = n.changes([
                { from: e.from + r.index, to: e.to },
                { from: s.from + l.from, to: s.to },
              ]);
              return { range: t.map(i), changes: i };
            }
          }
          let f = [];
          l.node.name == `OrderedList` && _n(l.item, a, f);
          let p = l.item && l.item.from < s.from,
            m = ``;
          if (!p || /^[\s\d.)\-+*>]*/.exec(s.text)[0].length >= l.to)
            for (let e = 0, t = c.length - 1; e <= t; e++)
              m +=
                e == t && !p
                  ? c[e].marker(a, 1)
                  : c[e].blank(e < t ? _(s.text, 4, c[e + 1].from) - m.length : null);
          let h = r;
          for (; h > s.from && /\s/.test(s.text.charAt(h - s.from - 1)); ) h--;
          return (
            (m = vn(m, n)),
            Sn(l.node, n.doc) && (m = Cn(c, n, s) + n.lineBreak + m),
            f.push({ from: h, to: r, insert: n.lineBreak + m }),
            { range: u.cursor(h + m.length + 1), changes: f }
          );
        });
      return !o && (r(n.update(s, { scrollIntoView: !0, userEvent: `input` })), !0);
    },
  bn = yn();
function xn(e) {
  return e.name == `QuoteMark` || e.name == `ListMark`;
}
function Sn(e, t) {
  if (e.name != `OrderedList` && e.name != `BulletList`) return !1;
  let n = e.firstChild,
    r = e.getChild(`ListItem`, `ListItem`);
  if (!r) return !1;
  let i = t.lineAt(n.to),
    a = t.lineAt(r.from),
    o = /^[\s>]*$/.test(i.text);
  return i.number + +!o < a.number;
}
function Cn(e, t, n) {
  let r = ``;
  for (let t = 0, i = e.length - 2; t <= i; t++)
    r += e[t].blank(t < i ? _(n.text, 4, e[t + 1].from) - r.length : null, t < i);
  return vn(r, t);
}
function wn(e, t) {
  let n = e.resolveInner(t, -1),
    r = t;
  xn(n) && ((r = n.from), (n = n.parent));
  for (let e; (e = n.childBefore(r)); )
    if (xn(e)) r = e.from;
    else if (e.name == `OrderedList` || e.name == `BulletList`) ((n = e.lastChild), (r = n.to));
    else break;
  return n;
}
var Tn = ({ state: e, dispatch: n }) => {
    let r = t(e),
      i = null,
      a = e.changeByRange((t) => {
        let n = t.from,
          { doc: a } = e;
        if (t.empty && L.isActiveAt(e, t.from)) {
          let t = a.lineAt(n),
            i = hn(wn(r, n), a);
          if (i.length) {
            let r = i[i.length - 1],
              a = r.to - r.spaceAfter.length + +!!r.spaceAfter;
            if (n - t.from > a && !/\S/.test(t.text.slice(a, n - t.from)))
              return { range: u.cursor(t.from + a), changes: { from: t.from + a, to: n } };
            if (
              n - t.from == a &&
              ((r.item && t.from <= r.item.from) || /^[\s>]*$/.test(t.text.slice(0, r.to)))
            ) {
              let i = t.from + r.from;
              if (r.item && r.node.from < r.item.from && /\S/.test(t.text.slice(r.from, r.to))) {
                let n = r.blank(_(t.text, 4, r.to) - _(t.text, 4, r.from));
                return (
                  i == t.from && (n = vn(n, e)),
                  {
                    range: u.cursor(i + n.length),
                    changes: { from: i, to: t.from + r.to, insert: n },
                  }
                );
              }
              if (i < n) return { range: u.cursor(i), changes: { from: i, to: n } };
            }
          }
        }
        return (i = { range: t });
      });
    return !i && (n(e.update(a, { scrollIntoView: !0, userEvent: `delete` })), !0);
  },
  En = [
    { key: `Enter`, run: bn },
    { key: `Backspace`, run: Tn },
  ],
  Dn = Pe({ matchClosingTags: !1 });
function On(e = {}) {
  let {
    codeLanguages: t,
    defaultCodeLanguage: n,
    addKeymap: r = !0,
    base: { parser: i } = fn,
    completeHTMLTags: a = !0,
    pasteURLAsLink: o = !0,
    htmlTagLanguage: s = Dn,
  } = e;
  if (!(i instanceof ft))
    throw RangeError("Base parser provided to `markdown` should be a Markdown parser");
  let c = e.extensions ? [e.extensions] : [],
    l = [s.support, un],
    u;
  (o && l.push(Pn), n instanceof be ? (l.push(n.support), (u = n.language)) : n && (u = n));
  let d = t || u ? pn(t, u) : void 0;
  (c.push(Ft({ codeParser: d, htmlParser: s.language.parser })), r && l.push(ee.high(ie.of(En))));
  let f = dn(i.configure(c));
  return (a && l.push(f.data.of({ autocomplete: kn })), new be(f, l));
}
function kn(e) {
  let { state: n, pos: r } = e,
    i = /<[:\-\.\w\u00b7-\uffff]*$/.exec(n.sliceDoc(r - 25, r));
  if (!i) return null;
  let a = t(n).resolveInner(r, -1);
  for (; a && !a.type.isTop; ) {
    if (
      a.name == `CodeBlock` ||
      a.name == `FencedCode` ||
      a.name == `ProcessingInstructionBlock` ||
      a.name == `CommentBlock` ||
      a.name == `Link` ||
      a.name == `Image`
    )
      return null;
    a = a.parent;
  }
  return { from: r - i[0].length, to: r, options: jn(), validFor: /^<[:\-\.\w\u00b7-\uffff]*$/ };
}
var An = null;
function jn() {
  if (An) return An;
  let e = Fe(new Ne(g.create({ extensions: Dn }), 0, !0));
  return (An = e ? e.options : []);
}
var Mn = /link|processing|image|url/i;
function Nn(e, t) {
  let { from: n, to: r } = e;
  if (r <= t.from || n >= t.to || (n < t.from && r > t.to)) return !1;
  let i = e.node,
    a = i.firstChild,
    o = i.lastChild;
  return (
    a &&
      o &&
      a.from == n &&
      o.to == r &&
      /Mark/.test(a.name) &&
      o.name == a.name &&
      ((n = a.to), (r = o.from)),
    (t.from < n || t.to > r) && (n < t.from || r > t.to)
  );
}
var Pn = f.domEventHandlers({
    paste: (e, n) => {
      let { main: r } = n.state.selection;
      if (r.empty) return !1;
      let i = e.clipboardData?.getData(`text/plain`);
      if (
        !i ||
        !/^(https?:\/\/|mailto:|xmpp:|www\.)/.test(i) ||
        (/^www\./.test(i) && (i = `https://` + i), !L.isActiveAt(n.state, r.from, 1))
      )
        return !1;
      let a = t(n.state),
        o = !1;
      return (
        a.iterate({
          from: r.from,
          to: r.to,
          enter: (e) => {
            (Mn.test(e.name) || Nn(e, r)) && (o = !0);
          },
          leave: (e) => {
            (Mn.test(e.name) || Nn(e, r)) && (o = !0);
          },
        }),
        !o &&
          (n.dispatch({
            changes: [
              { from: r.from, insert: `[` },
              { from: r.to, insert: `](${i})` },
            ],
            userEvent: `input.paste`,
            scrollIntoView: !0,
          }),
          !0)
      );
    },
  }),
  Fn = (e) => {
    let { state: t } = e,
      n = t.doc.lineAt(t.selection.main.from),
      r = Bn(e.state, n.from);
    return r.line ? Ln(e) : r.block ? zn(e) : !1;
  };
function In(e, t) {
  return ({ state: n, dispatch: r }) => {
    if (n.readOnly) return !1;
    let i = e(t, n);
    return i ? (r(n.update(i)), !0) : !1;
  };
}
var Ln = In(Wn, 0),
  Rn = In(Un, 0),
  zn = In((e, t) => Un(e, t, Hn(t)), 0);
function Bn(e, t) {
  let n = e.languageDataAt(`commentTokens`, t, 1);
  return n.length ? n[0] : {};
}
var R = 50;
function Vn(e, { open: t, close: n }, r, i) {
  let a = e.sliceDoc(r - R, r),
    o = e.sliceDoc(i, i + R),
    s = /\s*$/.exec(a)[0].length,
    c = /^\s*/.exec(o)[0].length,
    l = a.length - s;
  if (a.slice(l - t.length, l) == t && o.slice(c, c + n.length) == n)
    return { open: { pos: r - s, margin: s && 1 }, close: { pos: i + c, margin: c && 1 } };
  let u, d;
  i - r <= 100
    ? (u = d = e.sliceDoc(r, i))
    : ((u = e.sliceDoc(r, r + R)), (d = e.sliceDoc(i - R, i)));
  let f = /^\s*/.exec(u)[0].length,
    p = /\s*$/.exec(d)[0].length,
    m = d.length - p - n.length;
  return u.slice(f, f + t.length) == t && d.slice(m, m + n.length) == n
    ? {
        open: { pos: r + f + t.length, margin: +!!/\s/.test(u.charAt(f + t.length)) },
        close: { pos: i - p - n.length, margin: +!!/\s/.test(d.charAt(m - 1)) },
      }
    : null;
}
function Hn(e) {
  let t = [];
  for (let n of e.selection.ranges) {
    let r = e.doc.lineAt(n.from),
      i = n.to <= r.to ? r : e.doc.lineAt(n.to);
    i.from > r.from && i.from == n.to && (i = n.to == r.to + 1 ? r : e.doc.lineAt(n.to - 1));
    let a = t.length - 1;
    a >= 0 && t[a].to > r.from
      ? (t[a].to = i.to)
      : t.push({ from: r.from + /^\s*/.exec(r.text)[0].length, to: i.to });
  }
  return t;
}
function Un(e, t, n = t.selection.ranges) {
  let r = n.map((e) => Bn(t, e.from).block);
  if (!r.every((e) => e)) return null;
  let i = n.map((e, n) => Vn(t, r[n], e.from, e.to));
  if (e != 2 && !i.every((e) => e))
    return {
      changes: t.changes(
        n.map((e, t) =>
          i[t]
            ? []
            : [
                { from: e.from, insert: r[t].open + ` ` },
                { from: e.to, insert: ` ` + r[t].close },
              ],
        ),
      ),
    };
  if (e != 1 && i.some((e) => e)) {
    let e = [];
    for (let t = 0, n; t < i.length; t++)
      if ((n = i[t])) {
        let i = r[t],
          { open: a, close: o } = n;
        e.push(
          { from: a.pos - i.open.length, to: a.pos + a.margin },
          { from: o.pos - o.margin, to: o.pos + i.close.length },
        );
      }
    return { changes: e };
  }
  return null;
}
function Wn(e, t, n = t.selection.ranges) {
  let r = [],
    i = -1;
  e: for (let { from: e, to: a } of n) {
    let n = r.length,
      o = 1e9,
      s;
    for (let n = e; n <= a; ) {
      let c = t.doc.lineAt(n);
      if (s == null && ((s = Bn(t, c.from).line), !s)) continue e;
      if (c.from > i && (e == a || a > c.from)) {
        i = c.from;
        let e = /^\s*/.exec(c.text)[0].length,
          t = e == c.length,
          n = c.text.slice(e, e + s.length) == s ? e : -1;
        (e < c.text.length && e < o && (o = e),
          r.push({ line: c, comment: n, token: s, indent: e, empty: t, single: !1 }));
      }
      n = c.to + 1;
    }
    if (o < 1e9)
      for (let e = n; e < r.length; e++) r[e].indent < r[e].line.text.length && (r[e].indent = o);
    r.length == n + 1 && (r[n].single = !0);
  }
  if (e != 2 && r.some((e) => e.comment < 0 && (!e.empty || e.single))) {
    let e = [];
    for (let { line: t, token: n, indent: i, empty: a, single: o } of r)
      (o || !a) && e.push({ from: t.from + i, insert: n + ` ` });
    let n = t.changes(e);
    return { changes: n, selection: t.selection.map(n, 1) };
  }
  if (e != 1 && r.some((e) => e.comment >= 0)) {
    let e = [];
    for (let { line: t, comment: n, token: i } of r)
      if (n >= 0) {
        let r = t.from + n,
          a = r + i.length;
        (t.text[a - t.from] == ` ` && a++, e.push({ from: r, to: a }));
      }
    return { changes: e };
  }
  return null;
}
var Gn = oe.define(),
  Kn = oe.define(),
  qn = se.define(),
  Jn = se.define({
    combine(e) {
      return _e(
        e,
        { minDepth: 100, newGroupDelay: 500, joinToEvent: (e, t) => t },
        {
          minDepth: Math.max,
          newGroupDelay: Math.min,
          joinToEvent: (e, t) => (n, r) => e(n, r) || t(n, r),
        },
      );
    },
  }),
  Yn = De.define({
    create() {
      return U.empty;
    },
    update(e, t) {
      let n = t.state.facet(Jn),
        r = t.annotation(Gn);
      if (r) {
        let i = V.fromTransaction(t, r.selection),
          a = r.side,
          o = a == 0 ? e.undone : e.done;
        return (
          (o = i ? er(o, o.length, n.minDepth, i) : ar(o, t.startState.selection)),
          new U(a == 0 ? r.rest : o, a == 0 ? o : r.rest)
        );
      }
      let i = t.annotation(Kn);
      if (
        ((i == `full` || i == `before`) && (e = e.isolate()), t.annotation(we.addToHistory) === !1)
      )
        return t.changes.empty ? e : e.addMapping(t.changes.desc);
      let a = V.fromTransaction(t),
        o = t.annotation(we.time),
        s = t.annotation(we.userEvent);
      return (
        a
          ? (e = e.addChanges(a, o, s, n, t))
          : t.selection && (e = e.addSelection(t.startState.selection, o, s, n.newGroupDelay)),
        (i == `full` || i == `after`) && (e = e.isolate()),
        e
      );
    },
    toJSON(e) {
      return { done: e.done.map((e) => e.toJSON()), undone: e.undone.map((e) => e.toJSON()) };
    },
    fromJSON(e) {
      return new U(e.done.map(V.fromJSON), e.undone.map(V.fromJSON));
    },
  });
function Xn(e = {}) {
  return [
    Yn,
    Jn.of(e),
    f.domEventHandlers({
      beforeinput(e, t) {
        let n = e.inputType == `historyUndo` ? Zn : e.inputType == `historyRedo` ? B : null;
        return n ? (e.preventDefault(), n(t)) : !1;
      },
    }),
  ];
}
function z(e, t) {
  return function ({ state: n, dispatch: r }) {
    if (!t && n.readOnly) return !1;
    let i = n.field(Yn, !1);
    if (!i) return !1;
    let a = i.pop(e, n, t);
    return a ? (r(a), !0) : !1;
  };
}
var Zn = z(0, !1),
  B = z(1, !1),
  Qn = z(0, !0),
  $n = z(1, !0),
  V = class e {
    constructor(e, t, n, r, i) {
      ((this.changes = e),
        (this.effects = t),
        (this.mapped = n),
        (this.startSelection = r),
        (this.selectionsAfter = i));
    }
    setSelAfter(t) {
      return new e(this.changes, this.effects, this.mapped, this.startSelection, t);
    }
    toJSON() {
      return {
        changes: this.changes?.toJSON(),
        mapped: this.mapped?.toJSON(),
        startSelection: this.startSelection?.toJSON(),
        selectionsAfter: this.selectionsAfter.map((e) => e.toJSON()),
      };
    }
    static fromJSON(t) {
      return new e(
        t.changes && d.fromJSON(t.changes),
        [],
        t.mapped && s.fromJSON(t.mapped),
        t.startSelection && u.fromJSON(t.startSelection),
        t.selectionsAfter.map(u.fromJSON),
      );
    }
    static fromTransaction(t, n) {
      let r = H;
      for (let e of t.startState.facet(qn)) {
        let n = e(t);
        n.length && (r = r.concat(n));
      }
      return !r.length && t.changes.empty
        ? null
        : new e(t.changes.invert(t.startState.doc), r, void 0, n || t.startState.selection, H);
    }
    static selection(t) {
      return new e(void 0, H, void 0, void 0, t);
    }
  };
function er(e, t, n, r) {
  let i = t + 1 > n + 20 ? t - n - 1 : 0,
    a = e.slice(i, t);
  return (a.push(r), a);
}
function tr(e, t) {
  let n = [],
    r = !1;
  return (
    e.iterChangedRanges((e, t) => n.push(e, t)),
    t.iterChangedRanges((e, t, i, a) => {
      for (let e = 0; e < n.length; ) {
        let t = n[e++],
          o = n[e++];
        a >= t && i <= o && (r = !0);
      }
    }),
    r
  );
}
function nr(e, t) {
  return (
    e.ranges.length == t.ranges.length &&
    e.ranges.filter((e, n) => e.empty != t.ranges[n].empty).length === 0
  );
}
function rr(e, t) {
  return e.length ? (t.length ? e.concat(t) : e) : t;
}
var H = [],
  ir = 200;
function ar(e, t) {
  if (e.length) {
    let n = e[e.length - 1],
      r = n.selectionsAfter.slice(Math.max(0, n.selectionsAfter.length - ir));
    return r.length && r[r.length - 1].eq(t)
      ? e
      : (r.push(t), er(e, e.length - 1, 1e9, n.setSelAfter(r)));
  }
  return [V.selection([t])];
}
function or(e) {
  let t = e[e.length - 1],
    n = e.slice();
  return (
    (n[e.length - 1] = t.setSelAfter(t.selectionsAfter.slice(0, t.selectionsAfter.length - 1))),
    n
  );
}
function sr(e, t) {
  if (!e.length) return e;
  let n = e.length,
    r = H;
  for (; n; ) {
    let i = cr(e[n - 1], t, r);
    if ((i.changes && !i.changes.empty) || i.effects.length) {
      let t = e.slice(0, n);
      return ((t[n - 1] = i), t);
    }
    ((t = i.mapped), n--, (r = i.selectionsAfter));
  }
  return r.length ? [V.selection(r)] : H;
}
function cr(e, t, n) {
  let r = rr(e.selectionsAfter.length ? e.selectionsAfter.map((e) => e.map(t)) : H, n);
  if (!e.changes) return V.selection(r);
  let i = e.changes.map(t),
    a = t.mapDesc(e.changes, !0),
    o = e.mapped ? e.mapped.composeDesc(a) : a;
  return new V(i, pe.mapEffects(e.effects, t), o, e.startSelection.map(a), r);
}
var lr = /^(input\.type|delete)($|\.)/,
  U = class e {
    constructor(e, t, n = 0, r = void 0) {
      ((this.done = e), (this.undone = t), (this.prevTime = n), (this.prevUserEvent = r));
    }
    isolate() {
      return this.prevTime ? new e(this.done, this.undone) : this;
    }
    addChanges(t, n, r, i, a) {
      let o = this.done,
        s = o[o.length - 1];
      return (
        (o =
          s &&
          s.changes &&
          !s.changes.empty &&
          t.changes &&
          (!r || lr.test(r)) &&
          ((!s.selectionsAfter.length &&
            n - this.prevTime < i.newGroupDelay &&
            i.joinToEvent(a, tr(s.changes, t.changes))) ||
            r == `input.type.compose`)
            ? er(
                o,
                o.length - 1,
                i.minDepth,
                new V(
                  t.changes.compose(s.changes),
                  rr(pe.mapEffects(t.effects, s.changes), s.effects),
                  s.mapped,
                  s.startSelection,
                  H,
                ),
              )
            : er(o, o.length, i.minDepth, t)),
        new e(o, H, n, r)
      );
    }
    addSelection(t, n, r, i) {
      let a = this.done.length ? this.done[this.done.length - 1].selectionsAfter : H;
      return a.length > 0 &&
        n - this.prevTime < i &&
        r == this.prevUserEvent &&
        r &&
        /^select($|\.)/.test(r) &&
        nr(a[a.length - 1], t)
        ? this
        : new e(ar(this.done, t), this.undone, n, r);
    }
    addMapping(t) {
      return new e(sr(this.done, t), sr(this.undone, t), this.prevTime, this.prevUserEvent);
    }
    pop(e, t, n) {
      let r = e == 0 ? this.done : this.undone;
      if (r.length == 0) return null;
      let i = r[r.length - 1],
        a =
          i.selectionsAfter[0] ||
          (i.startSelection ? i.startSelection.map(i.changes.invertedDesc, 1) : t.selection);
      if (n && i.selectionsAfter.length)
        return t.update({
          selection: i.selectionsAfter[i.selectionsAfter.length - 1],
          annotations: Gn.of({ side: e, rest: or(r), selection: a }),
          userEvent: e == 0 ? `select.undo` : `select.redo`,
          scrollIntoView: !0,
        });
      if (i.changes) {
        let n = r.length == 1 ? H : r.slice(0, r.length - 1);
        return (
          i.mapped && (n = sr(n, i.mapped)),
          t.update({
            changes: i.changes,
            selection: i.startSelection,
            effects: i.effects,
            annotations: Gn.of({ side: e, rest: n, selection: a }),
            filter: !1,
            userEvent: e == 0 ? `undo` : `redo`,
            scrollIntoView: !0,
          })
        );
      }
      return null;
    }
  };
U.empty = new U(H, H);
var ur = [
  { key: `Mod-z`, run: Zn, preventDefault: !0 },
  { key: `Mod-y`, mac: `Mod-Shift-z`, run: B, preventDefault: !0 },
  { linux: `Ctrl-Shift-z`, run: B, preventDefault: !0 },
  { key: `Mod-u`, run: Qn, preventDefault: !0 },
  { key: `Alt-u`, mac: `Mod-Shift-u`, run: $n, preventDefault: !0 },
];
function W(e, t) {
  return u.create(e.ranges.map(t), e.mainIndex);
}
function G(e, t) {
  return e.update({ selection: t, scrollIntoView: !0, userEvent: `select` });
}
function K({ state: e, dispatch: t }, n) {
  let r = W(e.selection, n);
  return !r.eq(e.selection, !0) && (t(G(e, r)), !0);
}
function dr(e, t) {
  return u.cursor(t ? e.to : e.from);
}
function fr(e, t) {
  return K(e, (n) => (n.empty ? e.moveByChar(n, t) : dr(n, t)));
}
function q(e) {
  return e.textDirectionAt(e.state.selection.main.head) == l.LTR;
}
var pr = (e) => fr(e, !q(e)),
  mr = (e) => fr(e, q(e));
function hr(e, t) {
  return K(e, (n) => (n.empty ? e.moveByGroup(n, t) : dr(n, t)));
}
var gr = (e) => hr(e, !q(e)),
  _r = (e) => hr(e, q(e));
typeof Intl < `u` && Intl.Segmenter;
function vr(e, t, n) {
  if (t.type.prop(n)) return !0;
  let r = t.to - t.from;
  return (r && (r > 2 || /[^\s,.;:]/.test(e.sliceDoc(t.from, t.to)))) || t.firstChild;
}
function yr(e, n, r) {
  let a = t(e).resolveInner(n.head),
    o = r ? y.closedBy : y.openedBy;
  for (let t = n.head; ; ) {
    let n = r ? a.childAfter(t) : a.childBefore(t);
    if (!n) break;
    vr(e, n, o) ? (a = n) : (t = r ? n.to : n.from);
  }
  let s = a.type.prop(o),
    c,
    l;
  return (
    (l =
      s && (c = r ? i(e, a.from, 1) : i(e, a.to, -1)) && c.matched
        ? r
          ? c.end.to
          : c.end.from
        : r
          ? a.to
          : a.from),
    u.cursor(l, r ? -1 : 1)
  );
}
var br = (e) => K(e, (t) => yr(e.state, t, !q(e))),
  xr = (e) => K(e, (t) => yr(e.state, t, q(e)));
function Sr(e, t) {
  return K(e, (n) => {
    if (!n.empty) return dr(n, t);
    let r = e.moveVertically(n, t);
    return r.head == n.head ? e.moveToLineBoundary(n, t) : r;
  });
}
var Cr = (e) => Sr(e, !1),
  wr = (e) => Sr(e, !0);
function Tr(e) {
  let t = e.scrollDOM.clientHeight < e.scrollDOM.scrollHeight - 2,
    n = 0,
    r = 0,
    i;
  if (t) {
    for (let t of e.state.facet(f.scrollMargins)) {
      let i = t(e);
      (i?.top && (n = Math.max(i?.top, n)), i?.bottom && (r = Math.max(i?.bottom, r)));
    }
    i = e.scrollDOM.clientHeight - n - r;
  } else i = (e.dom.ownerDocument.defaultView || window).innerHeight;
  return {
    marginTop: n,
    marginBottom: r,
    selfScroll: t,
    height: Math.max(e.defaultLineHeight, i - 5),
  };
}
function Er(e, t) {
  let n = Tr(e),
    { state: r } = e,
    i = W(r.selection, (r) => (r.empty ? e.moveVertically(r, t, n.height) : dr(r, t)));
  if (i.eq(r.selection)) return !1;
  let a;
  if (n.selfScroll) {
    let t = e.coordsAtPos(r.selection.main.head),
      o = e.scrollDOM.getBoundingClientRect(),
      s = o.top + n.marginTop,
      c = o.bottom - n.marginBottom;
    t &&
      t.top > s &&
      t.bottom < c &&
      (a = f.scrollIntoView(i.main.head, { y: `start`, yMargin: t.top - s }));
  }
  return (e.dispatch(G(r, i), { effects: a }), !0);
}
var Dr = (e) => Er(e, !1),
  Or = (e) => Er(e, !0);
function J(e, t, n) {
  let r = e.lineBlockAt(t.head),
    i = e.moveToLineBoundary(t, n);
  if (
    (i.head == t.head && i.head != (n ? r.to : r.from) && (i = e.moveToLineBoundary(t, n, !1)),
    !n && i.head == r.from && r.length)
  ) {
    let n = /^\s*/.exec(e.state.sliceDoc(r.from, Math.min(r.from + 100, r.to)))[0].length;
    n && t.head != r.from + n && (i = u.cursor(r.from + n));
  }
  return i;
}
var kr = (e) => K(e, (t) => J(e, t, !0)),
  Ar = (e) => K(e, (t) => J(e, t, !1)),
  jr = (e) => K(e, (t) => J(e, t, !q(e))),
  Mr = (e) => K(e, (t) => J(e, t, q(e))),
  Nr = (e) => K(e, (t) => e.moveToLineBoundary(t, !1, !1)),
  Pr = (e) => K(e, (t) => e.moveToLineBoundary(t, !0, !1));
function Fr(e, t, n) {
  let r = !1,
    a = W(e.selection, (t) => {
      let a =
        i(e, t.head, -1) ||
        i(e, t.head, 1) ||
        (t.head > 0 && i(e, t.head - 1, 1)) ||
        (t.head < e.doc.length && i(e, t.head + 1, -1));
      if (!a || !a.end) return t;
      r = !0;
      let o = a.start.from == t.head ? a.end.to : a.end.from;
      return n ? u.range(t.anchor, o) : u.cursor(o);
    });
  return r ? (t(G(e, a)), !0) : !1;
}
var Ir = ({ state: e, dispatch: t }) => Fr(e, t, !1);
function Y(e, t, n) {
  let r = W(e.state.selection, (e) => {
    e.undirectional && e.head >= e.anchor != t && (e = u.range(e.head, e.anchor));
    let r = n(e);
    return u.range(e.anchor, r.head, r.goalColumn, r.bidiLevel || void 0, r.assoc);
  });
  return !r.eq(e.state.selection) && (e.dispatch(G(e.state, r)), !0);
}
function Lr(e, t) {
  return Y(e, t, (n) => e.moveByChar(n, t));
}
var Rr = (e) => Lr(e, !q(e)),
  zr = (e) => Lr(e, q(e));
function Br(e, t) {
  return Y(e, t, (n) => e.moveByGroup(n, t));
}
var Vr = (e) => Br(e, !q(e)),
  Hr = (e) => Br(e, q(e)),
  Ur = (e) => {
    let t = !q(e);
    return Y(e, t, (n) => yr(e.state, n, t));
  },
  Wr = (e) => {
    let t = q(e);
    return Y(e, t, (n) => yr(e.state, n, t));
  };
function Gr(e, t) {
  return Y(e, t, (n) => e.moveVertically(n, t));
}
var Kr = (e) => Gr(e, !1),
  qr = (e) => Gr(e, !0);
function Jr(e, t) {
  return Y(e, t, (n) => e.moveVertically(n, t, Tr(e).height));
}
var Yr = (e) => Jr(e, !1),
  Xr = (e) => Jr(e, !0),
  Zr = (e) => Y(e, !0, (t) => J(e, t, !0)),
  Qr = (e) => Y(e, !1, (t) => J(e, t, !1)),
  $r = (e) => {
    let t = !q(e);
    return Y(e, t, (n) => J(e, n, t));
  },
  ei = (e) => {
    let t = q(e);
    return Y(e, t, (n) => J(e, n, t));
  },
  ti = (e) => Y(e, !1, (t) => u.cursor(e.lineBlockAt(t.head).from)),
  ni = (e) => Y(e, !0, (t) => u.cursor(e.lineBlockAt(t.head).to)),
  ri = ({ state: e, dispatch: t }) => (t(G(e, { anchor: 0 })), !0),
  ii = ({ state: e, dispatch: t }) => (t(G(e, { anchor: e.doc.length })), !0),
  ai = ({ state: e, dispatch: t }) => (t(G(e, { anchor: e.selection.main.anchor, head: 0 })), !0),
  oi = ({ state: e, dispatch: t }) => (
    t(G(e, { anchor: e.selection.main.anchor, head: e.doc.length })),
    !0
  ),
  si = ({ state: e, dispatch: t }) => (
    t(e.update({ selection: { anchor: 0, head: e.doc.length }, userEvent: `select` })),
    !0
  ),
  ci = ({ state: e, dispatch: t }) => {
    let n = Ei(e).map(({ from: t, to: n }) =>
      u.undirectionalRange(t, Math.min(n + 1, e.doc.length)),
    );
    return (t(e.update({ selection: u.create(n), userEvent: `select` })), !0);
  },
  li = ({ state: e, dispatch: n }) => {
    let r = W(e.selection, (n) => {
      let r = t(e),
        i = r.resolveStack(n.from, 1);
      if (n.empty) {
        let e = r.resolveStack(n.from, -1);
        e.node.from >= i.node.from && e.node.to <= i.node.to && (i = e);
      }
      for (let e = i; e; e = e.next) {
        let { node: t } = e;
        if (((t.from < n.from && t.to >= n.to) || (t.to > n.to && t.from <= n.from)) && e.next)
          return u.undirectionalRange(t.from, t.to);
      }
      return n;
    });
    return !r.eq(e.selection) && (n(G(e, r)), !0);
  };
function ui(e, t) {
  let { state: n } = e,
    r = n.selection,
    i = n.selection.ranges.slice();
  for (let r of n.selection.ranges) {
    let a = n.doc.lineAt(r.head);
    if (t ? a.to < e.state.doc.length : a.from > 0)
      for (let n = r; ; ) {
        let r = e.moveVertically(n, t);
        if (r.head < a.from || r.head > a.to) {
          i.some((e) => e.head == r.head) || i.push(r);
          break;
        }
        if (r.head == n.head) break;
        n = r;
      }
  }
  return i.length != r.ranges.length && (e.dispatch(G(n, u.create(i, i.length - 1))), !0);
}
var di = (e) => ui(e, !1),
  fi = (e) => ui(e, !0),
  pi = ({ state: e, dispatch: t }) => {
    let n = e.selection,
      r = null;
    return (
      n.ranges.length > 1
        ? (r = u.create([n.main]))
        : n.main.empty || (r = u.create([u.cursor(n.main.head)])),
      r ? (t(G(e, r)), !0) : !1
    );
  };
function X(e, t) {
  if (e.state.readOnly) return !1;
  let n = `delete.selection`,
    { state: r } = e,
    i = r.changeByRange((r) => {
      let { from: i, to: a } = r;
      if (i == a) {
        let o = t(r);
        (o < i
          ? ((n = `delete.backward`), (o = mi(e, o, !1)))
          : o > i && ((n = `delete.forward`), (o = mi(e, o, !0))),
          (i = Math.min(i, o)),
          (a = Math.max(a, o)));
      } else ((i = mi(e, i, !1)), (a = mi(e, a, !0)));
      return i == a
        ? { range: r }
        : { changes: { from: i, to: a }, range: u.cursor(i, i < r.head ? -1 : 1) };
    });
  return (
    !i.changes.empty &&
    (e.dispatch(
      r.update(i, {
        scrollIntoView: !0,
        userEvent: n,
        effects: n == `delete.selection` ? f.announce.of(r.phrase(`Selection deleted`)) : void 0,
      }),
    ),
    !0)
  );
}
function mi(e, t, n) {
  if (e instanceof f)
    for (let r of e.state.facet(f.atomicRanges).map((t) => t(e)))
      r.between(t, t, (e, r) => {
        e < t && r > t && (t = n ? r : e);
      });
  return t;
}
var hi = (e, t, n) =>
    X(e, (r) => {
      let i = r.from,
        { state: a } = e,
        o = a.doc.lineAt(i),
        s,
        c;
      if (
        n &&
        !t &&
        i > o.from &&
        i < o.from + 200 &&
        !/[^ \t]/.test((s = o.text.slice(0, i - o.from)))
      ) {
        if (s[s.length - 1] == `	`) return i - 1;
        let e = _(s, a.tabSize) % je(a) || je(a);
        for (let t = 0; t < e && s[s.length - 1 - t] == ` `; t++) i--;
        c = i;
      } else
        ((c = x(o.text, i - o.from, t, t) + o.from),
          c == i && o.number != (t ? a.doc.lines : 1)
            ? (c += t ? 1 : -1)
            : !t &&
              /[\ufe00-\ufe0f]/.test(o.text.slice(c - o.from, i - o.from)) &&
              (c = x(o.text, c - o.from, !1, !1) + o.from));
      return c;
    }),
  gi = (e) => hi(e, !1, !0),
  _i = (e) => hi(e, !0, !1),
  vi = (e, t) =>
    X(e, (n) => {
      let r = n.head,
        { state: i } = e,
        a = i.doc.lineAt(r),
        o = i.charCategorizer(r);
      for (let e = null; ; ) {
        if (r == (t ? a.to : a.from)) {
          r == n.head && a.number != (t ? i.doc.lines : 1) && (r += t ? 1 : -1);
          break;
        }
        let s = x(a.text, r - a.from, t) + a.from,
          c = a.text.slice(Math.min(r, s) - a.from, Math.max(r, s) - a.from),
          l = o(c);
        if (e != null && l != e) break;
        ((c != ` ` || r != n.head) && (e = l), (r = s));
      }
      return r;
    }),
  yi = (e) => vi(e, !1),
  bi = (e) => vi(e, !0),
  xi = (e) =>
    X(e, (t) => {
      let n = e.lineBlockAt(t.head).to;
      return t.head < n ? n : Math.min(e.state.doc.length, t.head + 1);
    }),
  Si = (e) =>
    X(e, (t) => {
      let n = e.moveToLineBoundary(t, !1).head;
      return t.head > n ? n : Math.max(0, t.head - 1);
    }),
  Ci = (e) =>
    X(e, (t) => {
      let n = e.moveToLineBoundary(t, !0).head;
      return t.head < n ? n : Math.min(e.state.doc.length, t.head + 1);
    }),
  wi = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let n = e.changeByRange((e) => ({
      changes: { from: e.from, to: e.to, insert: xe.of([``, ``]) },
      range: u.cursor(e.from),
    }));
    return (t(e.update(n, { scrollIntoView: !0, userEvent: `input` })), !0);
  },
  Ti = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let n = e.changeByRange((t) => {
      if (!t.empty || t.from == 0 || t.from == e.doc.length) return { range: t };
      let n = t.from,
        r = e.doc.lineAt(n),
        i = n == r.from ? n - 1 : x(r.text, n - r.from, !1) + r.from,
        a = n == r.to ? n + 1 : x(r.text, n - r.from, !0) + r.from;
      return {
        changes: { from: i, to: a, insert: e.doc.slice(n, a).append(e.doc.slice(i, n)) },
        range: u.cursor(a),
      };
    });
    return (
      !n.changes.empty && (t(e.update(n, { scrollIntoView: !0, userEvent: `move.character` })), !0)
    );
  };
function Ei(e) {
  let t = [],
    n = -1;
  for (let r of e.selection.ranges) {
    let i = e.doc.lineAt(r.from),
      a = e.doc.lineAt(r.to);
    if ((!r.empty && r.to == a.from && (a = e.doc.lineAt(r.to - 1)), n >= i.number)) {
      let e = t[t.length - 1];
      ((e.to = a.to), e.ranges.push(r));
    } else t.push({ from: i.from, to: a.to, ranges: [r] });
    n = a.number + 1;
  }
  return t;
}
function Di(e, t, n) {
  if (e.readOnly) return !1;
  let r = [],
    i = [];
  for (let t of Ei(e)) {
    if (n ? t.to == e.doc.length : t.from == 0) continue;
    let a = e.doc.lineAt(n ? t.to + 1 : t.from - 1),
      o = a.length + 1;
    if (n) {
      r.push({ from: t.to, to: a.to }, { from: t.from, insert: a.text + e.lineBreak });
      for (let n of t.ranges)
        i.push(u.range(Math.min(e.doc.length, n.anchor + o), Math.min(e.doc.length, n.head + o)));
    } else {
      r.push({ from: a.from, to: t.from }, { from: t.to, insert: e.lineBreak + a.text });
      for (let e of t.ranges) i.push(u.range(e.anchor - o, e.head - o));
    }
  }
  return r.length
    ? (t(
        e.update({
          changes: r,
          scrollIntoView: !0,
          selection: u.create(i, e.selection.mainIndex),
          userEvent: `move.line`,
        }),
      ),
      !0)
    : !1;
}
var Oi = ({ state: e, dispatch: t }) => Di(e, t, !1),
  ki = ({ state: e, dispatch: t }) => Di(e, t, !0);
function Ai(e, t, n) {
  if (e.readOnly) return !1;
  let r = [];
  for (let t of Ei(e))
    n
      ? r.push({ from: t.from, insert: e.doc.slice(t.from, t.to) + e.lineBreak })
      : r.push({ from: t.to, insert: e.lineBreak + e.doc.slice(t.from, t.to) });
  let i = e.changes(r);
  return (
    t(
      e.update({
        changes: i,
        selection: e.selection.map(i, n ? 1 : -1),
        scrollIntoView: !0,
        userEvent: `input.copyline`,
      }),
    ),
    !0
  );
}
var ji = ({ state: e, dispatch: t }) => Ai(e, t, !1),
  Mi = ({ state: e, dispatch: t }) => Ai(e, t, !0),
  Ni = (e) => {
    if (e.state.readOnly) return !1;
    let { state: t } = e,
      n = t.changes(
        Ei(t).map(
          ({ from: e, to: n }) => (e > 0 ? e-- : n < t.doc.length && n++, { from: e, to: n }),
        ),
      ),
      r = W(t.selection, (t) => {
        let n;
        if (e.lineWrapping) {
          let r = e.lineBlockAt(t.head),
            i = e.coordsAtPos(t.head, t.assoc || 1);
          i && (n = r.bottom + e.documentTop - i.bottom + e.defaultLineHeight / 2);
        }
        return e.moveVertically(t, !0, n);
      }).map(n);
    return (
      e.dispatch({ changes: n, selection: r, scrollIntoView: !0, userEvent: `delete.line` }),
      !0
    );
  };
function Pi(e, n) {
  if (/\(\)|\[\]|\{\}/.test(e.sliceDoc(n - 1, n + 1))) return { from: n, to: n };
  let r = t(e).resolveInner(n),
    i = r.childBefore(n),
    a = r.childAfter(n),
    o;
  return i &&
    a &&
    i.to <= n &&
    a.from >= n &&
    (o = i.type.prop(y.closedBy)) &&
    o.indexOf(a.name) > -1 &&
    e.doc.lineAt(i.to).from == e.doc.lineAt(a.from).from &&
    !/\S/.test(e.sliceDoc(i.to, a.from))
    ? { from: i.to, to: a.from }
    : null;
}
var Fi = Li(!1),
  Ii = Li(!0);
function Li(e) {
  return ({ state: t, dispatch: n }) => {
    if (t.readOnly) return !1;
    let r = t.changeByRange((n) => {
      let { from: r, to: i } = n,
        a = t.doc.lineAt(r),
        o = !e && r == i && Pi(t, r);
      e && (r = i = (i <= a.to ? a : t.doc.lineAt(i)).to);
      let s = new ce(t, { simulateBreak: r, simulateDoubleBreak: !!o }),
        c = ne(s, r);
      for (
        c ??= _(/^\s*/.exec(t.doc.lineAt(r).text)[0], t.tabSize);
        i < a.to && /\s/.test(a.text[i - a.from]);
      )
        i++;
      o
        ? ({ from: r, to: i } = o)
        : r > a.from && r < a.from + 100 && !/\S/.test(a.text.slice(0, r)) && (r = a.from);
      let l = [``, Ae(t, c)];
      return (
        o && l.push(Ae(t, s.lineIndent(a.from, -1))),
        { changes: { from: r, to: i, insert: xe.of(l) }, range: u.cursor(r + 1 + l[1].length) }
      );
    });
    return (n(t.update(r, { scrollIntoView: !0, userEvent: `input` })), !0);
  };
}
function Ri(e, t) {
  let n = -1;
  return e.changeByRange((r) => {
    let i = [];
    for (let a = r.from; a <= r.to; ) {
      let o = e.doc.lineAt(a);
      (o.number > n && (r.empty || r.to > o.from) && (t(o, i, r), (n = o.number)), (a = o.to + 1));
    }
    let a = e.changes(i);
    return { changes: i, range: u.range(a.mapPos(r.anchor, 1), a.mapPos(r.head, 1)) };
  });
}
var zi = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let n = Object.create(null),
      r = new ce(e, { overrideIndentation: (e) => n[e] ?? -1 }),
      i = Ri(e, (t, i, a) => {
        let o = ne(r, t.from);
        if (o == null) return;
        /\S/.test(t.text) || (o = 0);
        let s = /^\s*/.exec(t.text)[0],
          c = Ae(e, o);
        (s != c || a.from < t.from + s.length) &&
          ((n[t.from] = o), i.push({ from: t.from, to: t.from + s.length, insert: c }));
      });
    return (i.changes.empty || t(e.update(i, { userEvent: `indent` })), !0);
  },
  Bi = ({ state: e, dispatch: t }) =>
    !e.readOnly &&
    (t(
      e.update(
        Ri(e, (t, n) => {
          n.push({ from: t.from, insert: e.facet(re) });
        }),
        { userEvent: `input.indent` },
      ),
    ),
    !0),
  Vi = ({ state: e, dispatch: t }) =>
    !e.readOnly &&
    (t(
      e.update(
        Ri(e, (t, n) => {
          let r = /^\s*/.exec(t.text)[0];
          if (!r) return;
          let i = _(r, e.tabSize),
            a = 0,
            o = Ae(e, Math.max(0, i - je(e)));
          for (; a < r.length && a < o.length && r.charCodeAt(a) == o.charCodeAt(a); ) a++;
          n.push({ from: t.from + a, to: t.from + r.length, insert: o.slice(a) });
        }),
        { userEvent: `delete.dedent` },
      ),
    ),
    !0),
  Hi = (e) => (e.setTabFocusMode(), !0),
  Ui = [
    { key: `Ctrl-b`, run: pr, shift: Rr, preventDefault: !0 },
    { key: `Ctrl-f`, run: mr, shift: zr },
    { key: `Ctrl-p`, run: Cr, shift: Kr },
    { key: `Ctrl-n`, run: wr, shift: qr },
    { key: `Ctrl-a`, run: Nr, shift: ti },
    { key: `Ctrl-e`, run: Pr, shift: ni },
    { key: `Ctrl-d`, run: _i },
    { key: `Ctrl-h`, run: gi },
    { key: `Ctrl-k`, run: xi },
    { key: `Ctrl-Alt-h`, run: yi },
    { key: `Ctrl-o`, run: wi },
    { key: `Ctrl-t`, run: Ti },
    { key: `Ctrl-v`, run: Or },
  ],
  Wi = [
    { key: `ArrowLeft`, run: pr, shift: Rr, preventDefault: !0 },
    { key: `Mod-ArrowLeft`, mac: `Alt-ArrowLeft`, run: gr, shift: Vr, preventDefault: !0 },
    { mac: `Cmd-ArrowLeft`, run: jr, shift: $r, preventDefault: !0 },
    { key: `ArrowRight`, run: mr, shift: zr, preventDefault: !0 },
    { key: `Mod-ArrowRight`, mac: `Alt-ArrowRight`, run: _r, shift: Hr, preventDefault: !0 },
    { mac: `Cmd-ArrowRight`, run: Mr, shift: ei, preventDefault: !0 },
    { key: `ArrowUp`, run: Cr, shift: Kr, preventDefault: !0 },
    { mac: `Cmd-ArrowUp`, run: ri, shift: ai },
    { mac: `Ctrl-ArrowUp`, run: Dr, shift: Yr },
    { key: `ArrowDown`, run: wr, shift: qr, preventDefault: !0 },
    { mac: `Cmd-ArrowDown`, run: ii, shift: oi },
    { mac: `Ctrl-ArrowDown`, run: Or, shift: Xr },
    { key: `PageUp`, run: Dr, shift: Yr },
    { key: `PageDown`, run: Or, shift: Xr },
    { key: `Home`, run: Ar, shift: Qr, preventDefault: !0 },
    { key: `Mod-Home`, run: ri, shift: ai },
    { key: `End`, run: kr, shift: Zr, preventDefault: !0 },
    { key: `Mod-End`, run: ii, shift: oi },
    { key: `Enter`, run: Fi, shift: Fi },
    { key: `Mod-a`, run: si },
    { key: `Backspace`, run: gi, shift: gi, preventDefault: !0 },
    { key: `Delete`, run: _i, preventDefault: !0 },
    { key: `Mod-Backspace`, mac: `Alt-Backspace`, run: yi, preventDefault: !0 },
    { key: `Mod-Delete`, mac: `Alt-Delete`, run: bi, preventDefault: !0 },
    { mac: `Mod-Backspace`, run: Si, preventDefault: !0 },
    { mac: `Mod-Delete`, run: Ci, preventDefault: !0 },
  ].concat(Ui.map((e) => ({ mac: e.key, run: e.run, shift: e.shift }))),
  Gi = [
    { key: `Alt-ArrowLeft`, mac: `Ctrl-ArrowLeft`, run: br, shift: Ur },
    { key: `Alt-ArrowRight`, mac: `Ctrl-ArrowRight`, run: xr, shift: Wr },
    { key: `Alt-ArrowUp`, run: Oi },
    { key: `Shift-Alt-ArrowUp`, run: ji },
    { key: `Alt-ArrowDown`, run: ki },
    { key: `Shift-Alt-ArrowDown`, run: Mi },
    { key: `Mod-Alt-ArrowUp`, run: di },
    { key: `Mod-Alt-ArrowDown`, run: fi },
    { key: `Escape`, run: pi },
    { key: `Mod-Enter`, run: Ii },
    { key: `Alt-l`, mac: `Ctrl-l`, run: ci },
    { key: `Mod-i`, run: li, preventDefault: !0 },
    { key: `Mod-[`, run: Vi },
    { key: `Mod-]`, run: Bi },
    { key: `Mod-Alt-\\`, run: zi },
    { key: `Shift-Mod-k`, run: Ni },
    { key: `Shift-Mod-\\`, run: Ir },
    { key: `Mod-/`, run: Fn },
    { key: `Alt-A`, mac: `Ctrl-A`, run: Rn },
    { key: `Ctrl-m`, mac: `Shift-Alt-m`, run: Hi },
  ].concat(Wi),
  Ki = { key: `Tab`, run: Bi, shift: Vi };
function Z(e) {
  return new be(de.define(e));
}
function Q(e) {
  return S(
    () => import(`./dist-l7mP1K5O.js`).then((t) => t.sql({ dialect: t[e] })),
    __vite__mapDeps([0, 1, 2, 3, 4, 5]),
    import.meta.url,
  );
}
var qi = [
    v.of({
      name: `C`,
      extensions: [`c`, `h`, `ino`],
      load() {
        return S(
          () => import(`./dist-BaqT22xK.js`).then((e) => e.cpp()),
          __vite__mapDeps([6, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `C++`,
      alias: [`cpp`],
      extensions: [`cpp`, `c++`, `cc`, `cxx`, `hpp`, `h++`, `hh`, `hxx`],
      load() {
        return S(
          () => import(`./dist-BaqT22xK.js`).then((e) => e.cpp()),
          __vite__mapDeps([6, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `CQL`,
      alias: [`cassandra`],
      extensions: [`cql`],
      load() {
        return Q(`Cassandra`);
      },
    }),
    v.of({
      name: `CSS`,
      extensions: [`css`],
      load() {
        return S(
          () => import(`./dist-5r0bOwLu.js`).then((e) => e.i).then((e) => e.css()),
          __vite__mapDeps([7, 3, 1, 2, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Go`,
      extensions: [`go`],
      load() {
        return S(
          () => import(`./dist-BTTyz0Ua.js`).then((e) => e.go()),
          __vite__mapDeps([8, 1, 2, 3, 4, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `HTML`,
      alias: [`xhtml`],
      extensions: [`html`, `htm`, `handlebars`, `hbs`],
      load() {
        return S(
          () => import(`./dist-Dm2elcxs.js`).then((e) => e.t).then((e) => e.html()),
          __vite__mapDeps([9, 3, 1, 2, 4, 7, 10, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Java`,
      extensions: [`java`],
      load() {
        return S(
          () => import(`./dist-D3_4Yb0s.js`).then((e) => e.java()),
          __vite__mapDeps([11, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `JavaScript`,
      alias: [`ecmascript`, `js`, `node`],
      extensions: [`js`, `mjs`, `cjs`],
      load() {
        return S(
          () => import(`./dist-BZiAfLcQ.js`).then((e) => e.t).then((e) => e.javascript()),
          __vite__mapDeps([10, 3, 1, 2, 4, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Jinja`,
      extensions: [`j2`, `jinja`, `jinja2`],
      load() {
        return S(
          () => import(`./dist-DUUw3vzI.js`).then((e) => e.jinja()),
          __vite__mapDeps([12, 1, 2, 3, 4, 9, 7, 10, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `JSON`,
      alias: [`json5`],
      extensions: [`json`, `map`],
      load() {
        return S(
          () => import(`./dist-C40ihF9S.js`).then((e) => e.json()),
          __vite__mapDeps([13, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `JSX`,
      extensions: [`jsx`],
      load() {
        return S(
          () =>
            import(`./dist-BZiAfLcQ.js`).then((e) => e.t).then((e) => e.javascript({ jsx: !0 })),
          __vite__mapDeps([10, 3, 1, 2, 4, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `LESS`,
      extensions: [`less`],
      load() {
        return S(
          () => import(`./dist-DsK_9dnq.js`).then((e) => e.less()),
          __vite__mapDeps([14, 1, 2, 3, 4, 7]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Liquid`,
      extensions: [`liquid`],
      load() {
        return S(
          () => import(`./dist-CDv8qnrb.js`).then((e) => e.liquid()),
          __vite__mapDeps([15, 1, 2, 3, 4, 9, 7, 10, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `MariaDB SQL`,
      load() {
        return Q(`MariaSQL`);
      },
    }),
    v.of({
      name: `Markdown`,
      extensions: [`md`, `markdown`, `mkd`],
      load() {
        return S(() => import(`./dist-KERJitEU.js`).then((e) => e.markdown()), [], import.meta.url);
      },
    }),
    v.of({
      name: `MS SQL`,
      load() {
        return Q(`MSSQL`);
      },
    }),
    v.of({
      name: `MySQL`,
      load() {
        return Q(`MySQL`);
      },
    }),
    v.of({
      name: `PHP`,
      extensions: [`php`, `php3`, `php4`, `php5`, `php7`, `phtml`],
      load() {
        return S(
          () => import(`./dist-B40Y2Y8f.js`).then((e) => e.php()),
          __vite__mapDeps([16, 1, 2, 3, 4, 9, 7, 10, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `PLSQL`,
      extensions: [`pls`],
      load() {
        return Q(`PLSQL`);
      },
    }),
    v.of({
      name: `PostgreSQL`,
      load() {
        return Q(`PostgreSQL`);
      },
    }),
    v.of({
      name: `Python`,
      extensions: [`BUILD`, `bzl`, `py`, `pyw`],
      filename: /^(BUCK|BUILD)$/,
      load() {
        return S(
          () => import(`./dist-BRCirUX2.js`).then((e) => e.python()),
          __vite__mapDeps([17, 1, 2, 3, 4, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Rust`,
      extensions: [`rs`],
      load() {
        return S(
          () => import(`./dist-lIjQbema.js`).then((e) => e.rust()),
          __vite__mapDeps([18, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Sass`,
      extensions: [`sass`],
      load() {
        return S(
          () => import(`./dist-ChkX9V2H.js`).then((e) => e.sass({ indented: !0 })),
          __vite__mapDeps([19, 1, 2, 3, 4, 7]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `SCSS`,
      extensions: [`scss`],
      load() {
        return S(
          () => import(`./dist-ChkX9V2H.js`).then((e) => e.sass()),
          __vite__mapDeps([19, 1, 2, 3, 4, 7]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `SQL`,
      extensions: [`sql`],
      load() {
        return Q(`StandardSQL`);
      },
    }),
    v.of({
      name: `SQLite`,
      load() {
        return Q(`SQLite`);
      },
    }),
    v.of({
      name: `TSX`,
      extensions: [`tsx`],
      load() {
        return S(
          () =>
            import(`./dist-BZiAfLcQ.js`)
              .then((e) => e.t)
              .then((e) => e.javascript({ jsx: !0, typescript: !0 })),
          __vite__mapDeps([10, 3, 1, 2, 4, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `TypeScript`,
      alias: [`ts`],
      extensions: [`ts`, `mts`, `cts`],
      load() {
        return S(
          () =>
            import(`./dist-BZiAfLcQ.js`)
              .then((e) => e.t)
              .then((e) => e.javascript({ typescript: !0 })),
          __vite__mapDeps([10, 3, 1, 2, 4, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `WebAssembly`,
      extensions: [`wat`, `wast`],
      load() {
        return S(
          () => import(`./dist-eAHWT0Ej.js`).then((e) => e.wast()),
          __vite__mapDeps([20, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `XML`,
      alias: [`rss`, `wsdl`, `xsd`],
      extensions: [`xml`, `xsl`, `xsd`, `svg`],
      load() {
        return S(
          () => import(`./dist-DYV-J8CT.js`).then((e) => e.xml()),
          __vite__mapDeps([21, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `YAML`,
      alias: [`yml`],
      extensions: [`yaml`, `yml`],
      load() {
        return S(
          () => import(`./dist-CdPt063u.js`).then((e) => e.yaml()),
          __vite__mapDeps([22, 1, 2, 3, 4]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `APL`,
      extensions: [`dyalog`, `apl`],
      load() {
        return S(() => import(`./apl-gfMMiTNf.js`).then((e) => Z(e.apl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `PGP`,
      alias: [`asciiarmor`],
      extensions: [`asc`, `pgp`, `sig`],
      load() {
        return S(
          () => import(`./asciiarmor-C_eisQCp.js`).then((e) => Z(e.asciiArmor)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `ASN.1`,
      extensions: [`asn`, `asn1`],
      load() {
        return S(
          () => import(`./asn1-DCl_8MCW.js`).then((e) => Z(e.asn1({}))),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Asterisk`,
      filename: /^extensions\.conf$/i,
      load() {
        return S(
          () => import(`./asterisk-BEn0Cwpx.js`).then((e) => Z(e.asterisk)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Brainfuck`,
      extensions: [`b`, `bf`],
      load() {
        return S(
          () => import(`./brainfuck-D5EjA2JK.js`).then((e) => Z(e.brainfuck)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Cobol`,
      extensions: [`cob`, `cpy`],
      load() {
        return S(() => import(`./cobol-bnG83MfR.js`).then((e) => Z(e.cobol)), [], import.meta.url);
      },
    }),
    v.of({
      name: `C#`,
      alias: [`csharp`, `cs`],
      extensions: [`cs`],
      load() {
        return S(() => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.csharp)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Clojure`,
      extensions: [`clj`, `cljc`, `cljx`],
      load() {
        return S(
          () => import(`./clojure-BflJGmDX.js`).then((e) => Z(e.clojure)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `ClojureScript`,
      extensions: [`cljs`],
      load() {
        return S(
          () => import(`./clojure-BflJGmDX.js`).then((e) => Z(e.clojure)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Closure Stylesheets (GSS)`,
      extensions: [`gss`],
      load() {
        return S(() => import(`./css-CnaYoQib.js`).then((e) => Z(e.gss)), [], import.meta.url);
      },
    }),
    v.of({
      name: `CMake`,
      extensions: [`cmake`, `cmake.in`],
      filename: /^CMakeLists\.txt$/,
      load() {
        return S(() => import(`./cmake-84nbDH0I.js`).then((e) => Z(e.cmake)), [], import.meta.url);
      },
    }),
    v.of({
      name: `CoffeeScript`,
      alias: [`coffee`, `coffee-script`],
      extensions: [`coffee`],
      load() {
        return S(
          () => import(`./coffeescript-De_zI4J0.js`).then((e) => Z(e.coffeeScript)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Common Lisp`,
      alias: [`lisp`],
      extensions: [`cl`, `lisp`, `el`],
      load() {
        return S(
          () => import(`./commonlisp-DgAKBe0r.js`).then((e) => Z(e.commonLisp)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Cypher`,
      extensions: [`cyp`, `cypher`],
      load() {
        return S(
          () => import(`./cypher-p9eYesGn.js`).then((e) => Z(e.cypher)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Cython`,
      extensions: [`pyx`, `pxd`, `pxi`],
      load() {
        return S(
          () => import(`./python-B_1Jd8HM.js`).then((e) => Z(e.cython)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Crystal`,
      extensions: [`cr`],
      load() {
        return S(
          () => import(`./crystal-Bl6YKCG_.js`).then((e) => Z(e.crystal)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `D`,
      extensions: [`d`],
      load() {
        return S(() => import(`./d-DWkQyNnU.js`).then((e) => Z(e.d)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Dart`,
      extensions: [`dart`],
      load() {
        return S(() => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.dart)), [], import.meta.url);
      },
    }),
    v.of({
      name: `diff`,
      extensions: [`diff`, `patch`],
      load() {
        return S(() => import(`./diff-ChtP43wD.js`).then((e) => Z(e.diff)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Dockerfile`,
      filename: /^Dockerfile$/,
      load() {
        return S(
          () => import(`./dockerfile-BBTf49U5.js`).then((e) => Z(e.dockerFile)),
          __vite__mapDeps([23, 24]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `DTD`,
      extensions: [`dtd`],
      load() {
        return S(() => import(`./dtd-DTF72YNO.js`).then((e) => Z(e.dtd)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Dylan`,
      extensions: [`dylan`, `dyl`, `intr`],
      load() {
        return S(() => import(`./dylan-S7ucR4pR.js`).then((e) => Z(e.dylan)), [], import.meta.url);
      },
    }),
    v.of({
      name: `EBNF`,
      load() {
        return S(() => import(`./ebnf-D4c0_ac3.js`).then((e) => Z(e.ebnf)), [], import.meta.url);
      },
    }),
    v.of({
      name: `ECL`,
      extensions: [`ecl`],
      load() {
        return S(() => import(`./ecl-BVIeWmwY.js`).then((e) => Z(e.ecl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `edn`,
      extensions: [`edn`],
      load() {
        return S(
          () => import(`./clojure-BflJGmDX.js`).then((e) => Z(e.clojure)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Eiffel`,
      extensions: [`e`],
      load() {
        return S(
          () => import(`./eiffel-BEjRio4Q.js`).then((e) => Z(e.eiffel)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Elm`,
      extensions: [`elm`],
      load() {
        return S(() => import(`./elm-Cshzl8qu.js`).then((e) => Z(e.elm)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Erlang`,
      extensions: [`erl`],
      load() {
        return S(
          () => import(`./erlang-DSpMhKmD.js`).then((e) => Z(e.erlang)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Esper`,
      load() {
        return S(() => import(`./sql-DuQMFDvy.js`).then((e) => Z(e.esper)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Factor`,
      extensions: [`factor`],
      load() {
        return S(
          () => import(`./factor-BUvVcdpO.js`).then((e) => Z(e.factor)),
          __vite__mapDeps([25, 24]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `FCL`,
      load() {
        return S(() => import(`./fcl-ClOhbFR7.js`).then((e) => Z(e.fcl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Forth`,
      extensions: [`forth`, `fth`, `4th`],
      load() {
        return S(() => import(`./forth-COjfsNza.js`).then((e) => Z(e.forth)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Fortran`,
      extensions: [`f`, `for`, `f77`, `f90`, `f95`],
      load() {
        return S(
          () => import(`./fortran-Bt6PBEDR.js`).then((e) => Z(e.fortran)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `F#`,
      alias: [`fsharp`],
      extensions: [`fs`],
      load() {
        return S(
          () => import(`./mllike-B45xgp2S.js`).then((e) => Z(e.fSharp)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Gas`,
      extensions: [`s`],
      load() {
        return S(() => import(`./gas-BHEdbvp9.js`).then((e) => Z(e.gas)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Gherkin`,
      extensions: [`feature`],
      load() {
        return S(
          () => import(`./gherkin-oBAE_ms0.js`).then((e) => Z(e.gherkin)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Groovy`,
      extensions: [`groovy`, `gradle`],
      filename: /^Jenkinsfile$/,
      load() {
        return S(
          () => import(`./groovy-CUrWKPia.js`).then((e) => Z(e.groovy)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Haskell`,
      extensions: [`hs`],
      load() {
        return S(
          () => import(`./haskell-BRsoo5mP.js`).then((e) => Z(e.haskell)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Haxe`,
      extensions: [`hx`],
      load() {
        return S(() => import(`./haxe-DjVOVvNP.js`).then((e) => Z(e.haxe)), [], import.meta.url);
      },
    }),
    v.of({
      name: `HXML`,
      extensions: [`hxml`],
      load() {
        return S(() => import(`./haxe-DjVOVvNP.js`).then((e) => Z(e.hxml)), [], import.meta.url);
      },
    }),
    v.of({
      name: `HTTP`,
      load() {
        return S(() => import(`./http-CLVgA2GD.js`).then((e) => Z(e.http)), [], import.meta.url);
      },
    }),
    v.of({
      name: `IDL`,
      extensions: [`pro`],
      load() {
        return S(() => import(`./idl-BUZw3wgd.js`).then((e) => Z(e.idl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `JSON-LD`,
      alias: [`jsonld`],
      extensions: [`jsonld`],
      load() {
        return S(
          () => import(`./javascript-lS2r2ifg.js`).then((e) => Z(e.jsonld)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Julia`,
      extensions: [`jl`],
      load() {
        return S(() => import(`./julia-CQfgDRfP.js`).then((e) => Z(e.julia)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Kotlin`,
      extensions: [`kt`, `kts`],
      load() {
        return S(() => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.kotlin)), [], import.meta.url);
      },
    }),
    v.of({
      name: `LiveScript`,
      alias: [`ls`],
      extensions: [`ls`],
      load() {
        return S(
          () => import(`./livescript-BXxG0Yva.js`).then((e) => Z(e.liveScript)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Lua`,
      extensions: [`lua`],
      load() {
        return S(() => import(`./lua-DPCEkfD_.js`).then((e) => Z(e.lua)), [], import.meta.url);
      },
    }),
    v.of({
      name: `mIRC`,
      extensions: [`mrc`],
      load() {
        return S(() => import(`./mirc-C9zpzAZU.js`).then((e) => Z(e.mirc)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Mathematica`,
      extensions: [`m`, `nb`, `wl`, `wls`],
      load() {
        return S(
          () => import(`./mathematica-u8YMmbU0.js`).then((e) => Z(e.mathematica)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Modelica`,
      extensions: [`mo`],
      load() {
        return S(
          () => import(`./modelica-CqHI_q-D.js`).then((e) => Z(e.modelica)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `MUMPS`,
      extensions: [`mps`],
      load() {
        return S(() => import(`./mumps-BSzj6Xyz.js`).then((e) => Z(e.mumps)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Mbox`,
      extensions: [`mbox`],
      load() {
        return S(() => import(`./mbox-BEMVcqjs.js`).then((e) => Z(e.mbox)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Nginx`,
      filename: /nginx.*\.conf$/i,
      load() {
        return S(() => import(`./nginx-C-ORUuei.js`).then((e) => Z(e.nginx)), [], import.meta.url);
      },
    }),
    v.of({
      name: `NSIS`,
      extensions: [`nsh`, `nsi`],
      load() {
        return S(
          () => import(`./nsis-BCeocq1i.js`).then((e) => Z(e.nsis)),
          __vite__mapDeps([26, 24]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `NTriples`,
      extensions: [`nt`, `nq`],
      load() {
        return S(
          () => import(`./ntriples-CzMBulkp.js`).then((e) => Z(e.ntriples)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Objective-C`,
      alias: [`objective-c`, `objc`],
      extensions: [`m`],
      load() {
        return S(
          () => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.objectiveC)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Objective-C++`,
      alias: [`objective-c++`, `objc++`],
      extensions: [`mm`],
      load() {
        return S(
          () => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.objectiveCpp)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `OCaml`,
      extensions: [`ml`, `mli`, `mll`, `mly`],
      load() {
        return S(() => import(`./mllike-B45xgp2S.js`).then((e) => Z(e.oCaml)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Octave`,
      extensions: [`m`],
      load() {
        return S(
          () => import(`./octave-D2Q8cUp1.js`).then((e) => Z(e.octave)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Oz`,
      extensions: [`oz`],
      load() {
        return S(() => import(`./oz-BwTct_5T.js`).then((e) => Z(e.oz)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Pascal`,
      extensions: [`p`, `pas`],
      load() {
        return S(
          () => import(`./pascal-Dp_KdFgX.js`).then((e) => Z(e.pascal)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Perl`,
      extensions: [`pl`, `pm`],
      load() {
        return S(() => import(`./perl-BkSkiI9m.js`).then((e) => Z(e.perl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Pig`,
      extensions: [`pig`],
      load() {
        return S(() => import(`./pig-AF4Hwhju.js`).then((e) => Z(e.pig)), [], import.meta.url);
      },
    }),
    v.of({
      name: `PowerShell`,
      extensions: [`ps1`, `psd1`, `psm1`],
      load() {
        return S(
          () => import(`./powershell-D8WpQPaX.js`).then((e) => Z(e.powerShell)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Properties files`,
      alias: [`ini`, `properties`],
      extensions: [`properties`, `ini`, `in`],
      load() {
        return S(
          () => import(`./properties-C357ku5U.js`).then((e) => Z(e.properties)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `ProtoBuf`,
      extensions: [`proto`],
      load() {
        return S(
          () => import(`./protobuf-D1ij_kNL.js`).then((e) => Z(e.protobuf)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Pug`,
      alias: [`jade`],
      extensions: [`pug`, `jade`],
      load() {
        return S(
          () => import(`./pug-BqCHZ5xT.js`).then((e) => Z(e.pug)),
          __vite__mapDeps([27, 28]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Puppet`,
      extensions: [`pp`],
      load() {
        return S(
          () => import(`./puppet-BZyAS7I4.js`).then((e) => Z(e.puppet)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Q`,
      extensions: [`q`],
      load() {
        return S(() => import(`./q-B9NhS7L_.js`).then((e) => Z(e.q)), [], import.meta.url);
      },
    }),
    v.of({
      name: `R`,
      alias: [`rscript`],
      extensions: [`r`, `R`],
      load() {
        return S(() => import(`./r-CxDmU1I4.js`).then((e) => Z(e.r)), [], import.meta.url);
      },
    }),
    v.of({
      name: `RPM Changes`,
      load() {
        return S(
          () => import(`./rpm-gpDK5sbt.js`).then((e) => Z(e.rpmChanges)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `RPM Spec`,
      extensions: [`spec`],
      load() {
        return S(() => import(`./rpm-gpDK5sbt.js`).then((e) => Z(e.rpmSpec)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Ruby`,
      alias: [`jruby`, `macruby`, `rake`, `rb`, `rbx`],
      extensions: [`rb`],
      filename: /^(Gemfile|Rakefile)$/,
      load() {
        return S(() => import(`./ruby-ChfNwlCY.js`).then((e) => Z(e.ruby)), [], import.meta.url);
      },
    }),
    v.of({
      name: `SAS`,
      extensions: [`sas`],
      load() {
        return S(() => import(`./sas-C2OyD2Y6.js`).then((e) => Z(e.sas)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Scala`,
      extensions: [`scala`],
      load() {
        return S(() => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.scala)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Scheme`,
      extensions: [`scm`, `ss`],
      load() {
        return S(
          () => import(`./scheme-D9qYN0V5.js`).then((e) => Z(e.scheme)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Shell`,
      alias: [`bash`, `sh`, `zsh`],
      extensions: [`sh`, `ksh`, `bash`],
      filename: /^PKGBUILD$/,
      load() {
        return S(() => import(`./shell-DwuoZtxw.js`).then((e) => Z(e.shell)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Sieve`,
      extensions: [`siv`, `sieve`],
      load() {
        return S(() => import(`./sieve-tLWDfEkZ.js`).then((e) => Z(e.sieve)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Smalltalk`,
      extensions: [`st`],
      load() {
        return S(
          () => import(`./smalltalk-BLp5-jwC.js`).then((e) => Z(e.smalltalk)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Solr`,
      load() {
        return S(() => import(`./solr-B78wSQJQ.js`).then((e) => Z(e.solr)), [], import.meta.url);
      },
    }),
    v.of({
      name: `SML`,
      extensions: [`sml`, `sig`, `fun`, `smackspec`],
      load() {
        return S(() => import(`./mllike-B45xgp2S.js`).then((e) => Z(e.sml)), [], import.meta.url);
      },
    }),
    v.of({
      name: `SPARQL`,
      alias: [`sparul`],
      extensions: [`rq`, `sparql`],
      load() {
        return S(
          () => import(`./sparql-Dz-mlCAC.js`).then((e) => Z(e.sparql)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Spreadsheet`,
      alias: [`excel`, `formula`],
      load() {
        return S(
          () => import(`./spreadsheet-CTIncYxj.js`).then((e) => Z(e.spreadsheet)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Squirrel`,
      extensions: [`nut`],
      load() {
        return S(
          () => import(`./clike-xvONpD0Z.js`).then((e) => Z(e.squirrel)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Stylus`,
      extensions: [`styl`],
      load() {
        return S(
          () => import(`./stylus-BOVgKnng.js`).then((e) => Z(e.stylus)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Swift`,
      extensions: [`swift`],
      load() {
        return S(() => import(`./swift-DKB6_1j6.js`).then((e) => Z(e.swift)), [], import.meta.url);
      },
    }),
    v.of({
      name: `sTeX`,
      load() {
        return S(() => import(`./stex-DNzd62Q_.js`).then((e) => Z(e.stex)), [], import.meta.url);
      },
    }),
    v.of({
      name: `LaTeX`,
      alias: [`tex`],
      extensions: [`text`, `ltx`, `tex`],
      load() {
        return S(() => import(`./stex-DNzd62Q_.js`).then((e) => Z(e.stex)), [], import.meta.url);
      },
    }),
    v.of({
      name: `SystemVerilog`,
      extensions: [`v`, `sv`, `svh`],
      load() {
        return S(
          () => import(`./verilog-BdtOf-4D.js`).then((e) => Z(e.verilog)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Tcl`,
      extensions: [`tcl`],
      load() {
        return S(() => import(`./tcl-BGfruO1u.js`).then((e) => Z(e.tcl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Textile`,
      extensions: [`textile`],
      load() {
        return S(
          () => import(`./textile-C4jVoHG1.js`).then((e) => Z(e.textile)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `TiddlyWiki`,
      load() {
        return S(
          () => import(`./tiddlywiki-VlUiK86J.js`).then((e) => Z(e.tiddlyWiki)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Tiki wiki`,
      load() {
        return S(() => import(`./tiki-CvUEFusT.js`).then((e) => Z(e.tiki)), [], import.meta.url);
      },
    }),
    v.of({
      name: `TOML`,
      extensions: [`toml`],
      load() {
        return S(() => import(`./toml-BPTmHmyx.js`).then((e) => Z(e.toml)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Troff`,
      extensions: [`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`],
      load() {
        return S(() => import(`./troff-C2dAgh7P.js`).then((e) => Z(e.troff)), [], import.meta.url);
      },
    }),
    v.of({
      name: `TTCN`,
      extensions: [`ttcn`, `ttcn3`, `ttcnpp`],
      load() {
        return S(() => import(`./ttcn-PPSTk1ow.js`).then((e) => Z(e.ttcn)), [], import.meta.url);
      },
    }),
    v.of({
      name: `TTCN_CFG`,
      extensions: [`cfg`],
      load() {
        return S(
          () => import(`./ttcn-cfg-2b4Gb5sE.js`).then((e) => Z(e.ttcnCfg)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Turtle`,
      extensions: [`ttl`],
      load() {
        return S(
          () => import(`./turtle-Cx3rYX2g.js`).then((e) => Z(e.turtle)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Web IDL`,
      extensions: [`webidl`],
      load() {
        return S(
          () => import(`./webidl-D5jiJvOU.js`).then((e) => Z(e.webIDL)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `VB.NET`,
      extensions: [`vb`],
      load() {
        return S(() => import(`./vb-BthdM_4N.js`).then((e) => Z(e.vb)), [], import.meta.url);
      },
    }),
    v.of({
      name: `VBScript`,
      extensions: [`vbs`],
      load() {
        return S(
          () => import(`./vbscript-D9f6rSsU.js`).then((e) => Z(e.vbScript)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Velocity`,
      extensions: [`vtl`],
      load() {
        return S(
          () => import(`./velocity-CqftRsjg.js`).then((e) => Z(e.velocity)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Verilog`,
      extensions: [`v`],
      load() {
        return S(
          () => import(`./verilog-BdtOf-4D.js`).then((e) => Z(e.verilog)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `VHDL`,
      extensions: [`vhd`, `vhdl`],
      load() {
        return S(() => import(`./vhdl-kS471soi.js`).then((e) => Z(e.vhdl)), [], import.meta.url);
      },
    }),
    v.of({
      name: `XQuery`,
      extensions: [`xy`, `xquery`, `xq`, `xqm`, `xqy`],
      load() {
        return S(
          () => import(`./xquery-BKJx4mf9.js`).then((e) => Z(e.xQuery)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Yacas`,
      extensions: [`ys`],
      load() {
        return S(() => import(`./yacas-CXXgtw0p.js`).then((e) => Z(e.yacas)), [], import.meta.url);
      },
    }),
    v.of({
      name: `Z80`,
      extensions: [`z80`],
      load() {
        return S(() => import(`./z80-Co3PbHdE.js`).then((e) => Z(e.z80)), [], import.meta.url);
      },
    }),
    v.of({
      name: `MscGen`,
      extensions: [`mscgen`, `mscin`, `msc`],
      load() {
        return S(
          () => import(`./mscgen-qgSLujhx.js`).then((e) => Z(e.mscgen)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Xù`,
      extensions: [`xu`],
      load() {
        return S(() => import(`./mscgen-qgSLujhx.js`).then((e) => Z(e.xu)), [], import.meta.url);
      },
    }),
    v.of({
      name: `MsGenny`,
      extensions: [`msgenny`],
      load() {
        return S(
          () => import(`./mscgen-qgSLujhx.js`).then((e) => Z(e.msgenny)),
          [],
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Vue`,
      extensions: [`vue`],
      load() {
        return S(
          () => import(`./dist-DbXa7Gh8.js`).then((e) => e.vue()),
          __vite__mapDeps([29, 1, 2, 3, 4, 9, 7, 10, 5]),
          import.meta.url,
        );
      },
    }),
    v.of({
      name: `Angular Template`,
      load() {
        return S(
          () => import(`./dist-DUf1Cipv.js`).then((e) => e.angular()),
          __vite__mapDeps([30, 1, 2, 3, 4, 9, 7, 10, 5]),
          import.meta.url,
        );
      },
    }),
  ],
  Ji = e({
    EditorView: () => f,
    cmAddCursor: () => na,
    cmFindAdapter: () => sa,
    cmRedo: () => aa,
    cmUndo: () => ia,
    createSourceEditor: () => ra,
  }),
  Yi = pe.define(),
  $ = De.define({
    create: () => null,
    update(e, t) {
      for (let n of t.effects) n.is(Yi) && (e = n.value);
      return e;
    },
  }),
  Xi = o.mark({ class: `cm-find-match` }),
  Zi = o.mark({ class: `cm-find-match cm-find-active` }),
  Qi = te.fromClass(
    class {
      decorations;
      constructor(e) {
        this.decorations = this.build(e);
      }
      update(e) {
        (e.docChanged ||
          e.viewportChanged ||
          e.selectionSet ||
          e.startState.field($) !== e.state.field($)) &&
          (this.decorations = this.build(e.view));
      }
      build(e) {
        let t = e.state.field($);
        if (!t) return o.none;
        let n = [],
          r = e.state.selection.main;
        for (let { from: i, to: a } of e.visibleRanges) {
          let o = e.state.sliceDoc(i, a),
            s = new RegExp(t.source, t.flags),
            c,
            l = 0;
          for (; (c = s.exec(o)) && l++ < 5e3; ) {
            if (!c[0].length) {
              s.lastIndex++;
              continue;
            }
            let e = i + c.index,
              t = e + c[0].length;
            n.push((e === r.from && t === r.to ? Zi : Xi).range(e, t));
          }
        }
        return o.set(n, !0);
      }
    },
    { decorations: (e) => e.decorations },
  );
function $i(e, t, n) {
  let r = e.state.doc.lineAt(t),
    i = t - r.from,
    a = _(r.text, e.state.tabSize, i);
  if (i === r.length) {
    let r = e.coordsAtPos(t);
    if (r && n > r.right) return a + Math.round((n - r.right) / e.defaultCharacterWidth);
  }
  return a;
}
function ea(e, t, n, r, i) {
  let { state: a } = e,
    o = e.posAtCoords({ x: t, y: n }, !1),
    s = e.posAtCoords({ x: r, y: i }, !1),
    c = $i(e, o, t),
    l = $i(e, s, r),
    d = a.doc.lineAt(o).number,
    f = a.doc.lineAt(s).number,
    p = [];
  for (let e = Math.min(d, f); e <= Math.max(d, f); e++) {
    let t = a.doc.line(e),
      n = Ee(t.text, Math.min(c, l), a.tabSize, !0);
    if (n < 0) {
      p.push(u.cursor(t.to));
      continue;
    }
    let r = Ee(t.text, Math.max(c, l), a.tabSize);
    p.push(c <= l ? u.range(t.from + n, t.from + r) : u.range(t.from + r, t.from + n));
  }
  return u.create(p, f >= d ? p.length - 1 : 0);
}
var ta = f.mouseSelectionStyle.of((e, t) => {
  if (t.button !== 0 || !t.altKey || t.metaKey || t.ctrlKey || t.shiftKey) return null;
  let n = t.clientX,
    r = t.clientY,
    i = e.posAtCoords({ x: n, y: r }, !1),
    a = e.state.selection;
  return {
    update(e) {
      e.docChanged && ((i = e.changes.mapPos(i)), (a = a.map(e.changes)));
    },
    get(t) {
      if (Math.hypot(t.clientX - n, t.clientY - r) >= 4) return ea(e, n, r, t.clientX, t.clientY);
      let o = a.ranges.findIndex((e) => e.empty && e.head === i);
      if (o < 0) return a.addRange(u.cursor(i));
      if (a.ranges.length < 2) return a;
      let s = a.ranges.filter((e, t) => t !== o);
      return u.create(s, s.length - 1);
    },
  };
});
function na(e, t) {
  ((t < 0 ? di : fi)(e), e.focus());
}
function ra(e, t, r) {
  let i = new Ce(),
    a = new f({
      parent: e,
      state: g.create({
        doc: t,
        extensions: [
          Xn(),
          ae(),
          g.allowMultipleSelections.of(!0),
          ta,
          n(),
          c(),
          me(),
          f.lineWrapping,
          re.of(` `.repeat(r.tabSize)),
          On({ base: L, codeLanguages: qi }),
          ye(p),
          ie.of([...Gi, ...ur, Ki]),
          $,
          Qi,
          i.of(g.readOnly.of(r.readOnly)),
          f.contentAttributes.of({
            spellcheck: `false`,
            autocorrect: `off`,
            autocapitalize: `off`,
          }),
          f.updateListener.of((e) => {
            if (
              (e.docChanged && r.onChange(e.state.doc.toString()), e.selectionSet && r.onSelection)
            ) {
              let t = e.state.selection.main;
              r.onSelection(t.empty ? `` : e.state.sliceDoc(t.from, t.to));
            }
          }),
        ],
      }),
    });
  return {
    view: a,
    setDoc(e) {
      e !== a.state.doc.toString() &&
        a.dispatch({ changes: { from: 0, to: a.state.doc.length, insert: e } });
    },
    setReadOnly(e) {
      a.dispatch({ effects: i.reconfigure(g.readOnly.of(e)) });
    },
    destroy() {
      a.destroy();
    },
  };
}
function ia(e) {
  Zn(e);
}
function aa(e) {
  B(e);
}
function oa(e) {
  if (!e.query) return null;
  try {
    let t = e.regex ? e.query : Ie(e.query);
    return (e.wholeWord && (t = `\\b(?:${t})\\b`), new RegExp(t, e.caseSensitive ? `gm` : `gim`));
  } catch {
    return null;
  }
}
function sa(e) {
  let t = null,
    n = null,
    r = (e) => {
      if (!n) return [];
      let t = e.state.doc.toString(),
        r = new RegExp(n.source, n.flags),
        i = [],
        a;
      for (; (a = r.exec(t)) && i.length < 2e4; )
        a[0].length ? i.push({ from: a.index, to: a.index + a[0].length, m: a }) : r.lastIndex++;
      return i;
    },
    i = (e, t = r(e)) => {
      let n = e.state.selection.main,
        i = t.findIndex((e) => e.from === n.from && e.to === n.to);
      return { count: t.length, current: i + 1 };
    },
    a = (e, t) => {
      e.dispatch({
        selection: u.range(t.from, t.to),
        effects: f.scrollIntoView(t.from, { y: `center` }),
      });
    },
    o = (e, n) =>
      t?.regex
        ? e
            .replace(/\$(\d+|&)/g, (e, t) => (t === `&` ? n[0] : (n[Number(t)] ?? ``)))
            .replace(
              /\\n/g,
              `
`,
            )
            .replace(/\\t/g, `	`)
        : e;
  return {
    setQuery(o, s = !0) {
      let c = e();
      if (((t = o), (n = oa(o)), !c)) return { count: 0, current: 0 };
      c.dispatch({ effects: Yi.of(n) });
      let l = r(c);
      if (s && l.length) {
        let e = c.state.selection.main.from;
        a(c, l.find((t) => t.from >= e) || l[0]);
      }
      return i(c, l);
    },
    next() {
      let t = e();
      if (!t) return { count: 0, current: 0 };
      let n = r(t);
      if (n.length) {
        let e = t.state.selection.main.to;
        a(t, n.find((t) => t.from >= e) || n[0]);
      }
      return i(t, n);
    },
    prev() {
      let t = e();
      if (!t) return { count: 0, current: 0 };
      let n = r(t);
      if (n.length) {
        let e = t.state.selection.main.from,
          r = n.filter((t) => t.to <= e);
        a(t, r[r.length - 1] || n[n.length - 1]);
      }
      return i(t, n);
    },
    replaceOne() {
      let n = e();
      if (!n || !t) return { count: 0, current: 0 };
      let i = r(n),
        a = n.state.selection.main,
        s = i.find((e) => e.from === a.from && e.to === a.to);
      if (s) {
        let e = o(t.replace, s.m);
        n.dispatch({
          changes: { from: s.from, to: s.to, insert: e },
          selection: u.cursor(s.from + e.length),
        });
      }
      return this.next();
    },
    replaceAll() {
      let n = e();
      if (!n || !t) return { count: 0, current: 0 };
      let a = r(n);
      return (
        a.length &&
          n.dispatch({
            changes: a.map((e) => ({ from: e.from, to: e.to, insert: o(t.replace, e.m) })),
          }),
        i(n)
      );
    },
    clear() {
      ((n = null), e()?.dispatch({ effects: Yi.of(null) }));
    },
  };
}
export {
  f as EditorView,
  yn as a,
  L as c,
  na as cmAddCursor,
  sa as cmFindAdapter,
  aa as cmRedo,
  ia as cmUndo,
  ra as createSourceEditor,
  bn as i,
  Pn as l,
  fn as n,
  On as o,
  Tn as r,
  En as s,
  Ji as t,
};
