var e;
function t(t) {
  let n = t.trim();
  if (!n) return null;
  let r = /^#([\da-f]{6})$/i.exec(n);
  if (r) {
    let e = parseInt(r[1], 16);
    return [e >> 16, (e >> 8) & 255, e & 255];
  }
  if (e === void 0) {
    let t = document.createElement(`canvas`);
    ((t.width = t.height = 1), (e = t.getContext(`2d`, { willReadFrequently: !0 })));
  }
  if (
    !e ||
    ((e.fillStyle = `#010203`), (e.fillStyle = n), e.fillStyle === `#010203` && n !== `#010203`)
  )
    return null;
  (e.clearRect(0, 0, 1, 1), e.fillRect(0, 0, 1, 1));
  let i = e.getImageData(0, 0, 1, 1).data;
  return [i[0], i[1], i[2]];
}
var n = (e) => `#` + e.map((e) => Math.round(e).toString(16).padStart(2, `0`)).join(``),
  r = (e, t, n) => [
    e[0] * n + t[0] * (1 - n),
    e[1] * n + t[1] * (1 - n),
    e[2] * n + t[2] * (1 - n),
  ];
function i([e, t, n]) {
  let r = Math.max(e, t, n),
    i = r - Math.min(e, t, n);
  return i < 24
    ? null
    : ((r === e ? ((t - n) / i) % 6 : r === t ? (n - e) / i + 2 : (e - t) / i + 4) * 60 + 360) %
        360;
}
function a(e, t) {
  let n = i(e),
    r = i(t);
  if (n === null || r === null) return Math.hypot(e[0] - t[0], e[1] - t[1], e[2] - t[2]) > 64;
  let a = Math.abs(n - r);
  return Math.min(a, 360 - a) >= 25;
}
var o = {
    sequence: {
      actorFontWeight: 600,
      width: 112,
      height: 42,
      actorMargin: 44,
      boxMargin: 8,
      boxTextMargin: 6,
      noteMargin: 10,
      messageMargin: 32,
      mirrorActors: !1,
      diagramMarginX: 12,
      diagramMarginY: 8,
    },
    gantt: {
      useWidth: 760,
      fontSize: 12,
      sectionFontSize: 12,
      barHeight: 22,
      barGap: 6,
      topPadding: 46,
      leftPadding: 72,
      gridLineStartPadding: 32,
      rightPadding: 24,
      axisFormat: `%-m/%-d`,
    },
    pie: { textPosition: 0.7 },
    quadrantChart: {
      chartWidth: 480,
      chartHeight: 420,
      titleFontSize: 15,
      quadrantLabelFontSize: 13,
      xAxisLabelFontSize: 12,
      yAxisLabelFontSize: 12,
      pointLabelFontSize: 12,
      pointRadius: 4.5,
      quadrantExternalBorderStrokeWidth: 1,
    },
    xyChart: {
      width: 680,
      height: 380,
      titleFontSize: 15,
      xAxis: {
        labelFontSize: 12,
        titleFontSize: 12,
        tickLength: 4,
        tickWidth: 1,
        axisLineWidth: 1,
      },
      yAxis: {
        labelFontSize: 12,
        titleFontSize: 12,
        tickLength: 4,
        tickWidth: 1,
        axisLineWidth: 1,
      },
    },
  },
  s = new Map();
function c() {
  s.clear();
}
function l(e) {
  let i = document.documentElement,
    o = !e || (e.id === i.dataset.theme && e.kind === i.dataset.kind),
    c = o ? `page` : `${e.id}:${e.kind}`,
    l = s.get(c);
  if (l) return l;
  let u = null;
  o ||
    ((u = document.createElement(`div`)),
    (u.dataset.theme = e.id),
    (u.dataset.kind = e.kind),
    (u.hidden = !0),
    document.body.append(u));
  let d = getComputedStyle(u || i),
    f = (u || i).dataset.kind === `dark`,
    m = (e, n, r) => t(d.getPropertyValue(e)) || (f ? r : n),
    h = m(`--paper`, [252, 252, 251], [29, 32, 37]),
    g = m(`--ink`, [30, 36, 43], [218, 221, 226]),
    _ = m(`--ink-soft`, [75, 84, 95], [169, 175, 185]),
    v = m(`--ink-faint`, [141, 149, 159], [112, 120, 132]),
    y = m(`--hairline`, [228, 230, 227], [45, 49, 56]),
    b = m(`--hairline-strong`, [207, 211, 206], [60, 66, 75]),
    x = m(`--accent`, [30, 127, 107], [99, 196, 168]),
    S = m(`--warning`, [183, 121, 31], [224, 176, 80]),
    C = m(`--caution`, [194, 65, 45], [226, 114, 94]),
    w = m(`--accent-ink`, [255, 255, 255], [16, 32, 27]);
  u?.remove();
  let T = [];
  for (let e of [
    x,
    m(`--note`, [47, 111, 208], [111, 163, 245]),
    S,
    m(`--important`, [123, 79, 208], [169, 139, 240]),
    m(`--tip`, [30, 138, 94], [95, 199, 154]),
    C,
  ])
    T.every((t) => a(t, e)) && T.push(e);
  let E = Array.from({ length: 12 }, (e, t) => {
      let n = T[t % T.length];
      if (t < T.length) return n;
      let i = t < T.length * 2 ? 0.6 : 0.35;
      return f ? r(n, g, i) : r(n, h, i);
    }),
    D = f ? 1.5 : 1,
    O = (e, t) => n(r(e, h, Math.min(1, t * D))),
    k = n(h),
    A = n(g),
    j = n(r(_, v, 0.45)),
    M = O(x, 0.1),
    N = n(r(x, h, 0.62)),
    P = n(r(g, h, f ? 0.06 : 0.035)),
    F = (e) => E[e % E.length],
    I = {
      darkMode: f,
      background: k,
      fontSize: `14px`,
      radius: 12,
      strokeWidth: 1,
      dropShadow: `none`,
      primaryColor: M,
      primaryBorderColor: N,
      primaryTextColor: A,
      secondaryColor: O(F(1), 0.1),
      secondaryBorderColor: n(r(F(1), h, 0.55)),
      secondaryTextColor: A,
      tertiaryColor: P,
      tertiaryBorderColor: n(b),
      tertiaryTextColor: A,
      mainBkg: M,
      nodeBorder: N,
      nodeTextColor: A,
      textColor: A,
      titleColor: A,
      lineColor: j,
      defaultLinkColor: j,
      arrowheadColor: j,
      edgeLabelBackground: k,
      clusterBkg: P,
      clusterBorder: n(b),
      noteBkgColor: O(S, 0.13),
      noteBorderColor: n(r(S, h, 0.5)),
      noteTextColor: A,
      actorBkg: M,
      actorBorder: N,
      actorTextColor: A,
      actorLineColor: n(v),
      signalColor: j,
      signalTextColor: A,
      labelBoxBkgColor: M,
      labelBoxBorderColor: N,
      labelTextColor: A,
      loopTextColor: A,
      activationBkgColor: O(x, 0.2),
      activationBorderColor: N,
      sequenceNumberColor: k,
      sectionBkgColor: O(x, 0.06),
      altSectionBkgColor: k,
      sectionBkgColor2: O(F(1), 0.06),
      excludeBkgColor: P,
      taskBkgColor: O(x, 0.28),
      taskBorderColor: N,
      taskTextColor: A,
      taskTextLightColor: A,
      taskTextDarkColor: A,
      taskTextOutsideColor: A,
      taskTextClickableColor: n(x),
      activeTaskBkgColor: O(x, 0.14),
      activeTaskBorderColor: n(x),
      doneTaskBkgColor: n(r(v, h, 0.3)),
      doneTaskBorderColor: n(v),
      critBkgColor: O(C, 0.25),
      critBorderColor: n(C),
      todayLineColor: n(C),
      vertLineColor: n(_),
      gridColor: n(y),
      stateBkg: M,
      stateLabelColor: A,
      labelBackgroundColor: k,
      compositeBackground: k,
      compositeTitleBackground: M,
      compositeBorder: N,
      altBackground: P,
      transitionColor: j,
      transitionLabelColor: A,
      specialStateColor: j,
      innerEndBackground: N,
      errorBkgColor: O(C, 0.12),
      errorTextColor: n(C),
      classText: A,
      rowOdd: k,
      rowEven: P,
      attributeBackgroundColorOdd: k,
      attributeBackgroundColorEven: P,
      relationColor: j,
      relationLabelBackground: k,
      relationLabelColor: A,
      requirementBackground: M,
      requirementBorderColor: N,
      requirementTextColor: A,
      personBkg: M,
      personBorder: N,
      archEdgeColor: j,
      archEdgeArrowColor: j,
      archGroupBorderColor: n(b),
      pieTitleTextColor: A,
      pieSectionTextColor: f ? k : A,
      pieLegendTextColor: A,
      pieStrokeColor: k,
      pieOuterStrokeColor: k,
      pieOpacity: `1`,
      quadrant1Fill: O(x, 0.09),
      quadrant2Fill: O(F(1), 0.07),
      quadrant3Fill: P,
      quadrant4Fill: O(F(2), 0.07),
      quadrant1TextFill: A,
      quadrant2TextFill: A,
      quadrant3TextFill: A,
      quadrant4TextFill: A,
      quadrantPointFill: n(x),
      quadrantPointTextFill: A,
      quadrantXAxisTextFill: A,
      quadrantYAxisTextFill: A,
      quadrantTitleFill: A,
      quadrantInternalBorderStrokeFill: n(b),
      quadrantExternalBorderStrokeFill: n(b),
      xyChart: {
        backgroundColor: k,
        titleColor: A,
        dataLabelColor: A,
        legendTextColor: A,
        xAxisTitleColor: A,
        xAxisLabelColor: n(_),
        xAxisTickColor: n(v),
        xAxisLineColor: n(v),
        yAxisTitleColor: A,
        yAxisLabelColor: n(_),
        yAxisTickColor: n(v),
        yAxisLineColor: n(v),
        plotColorPalette: E.map(n).join(`,`),
      },
      commitLabelColor: A,
      commitLabelBackground: P,
      tagLabelColor: A,
      tagLabelBackground: M,
      tagLabelBorder: N,
    };
  for (let e = 0; e < 12; e++)
    ((I[`pie` + (e + 1)] = n(f ? F(e) : r(F(e), h, 0.45))),
      (I[`cScale` + e] = n(r(F(e), h, f ? 0.34 : 0.26))),
      (I[`cScalePeer` + e] = n(r(F(e), h, 0.55))),
      (I[`cScaleInv` + e] = n(F(e))),
      (I[`cScaleLabel` + e] = A));
  for (let e = 0; e < 8; e++)
    ((I[`git` + e] = n(F(e))),
      (I[`gitInv` + e] = k),
      (I[`gitBranchLabel` + e] = k),
      (I[`fillType` + e] = O(F(e), 0.16)),
      (I[`venn` + (e + 1)] = n(F(e))));
  ((I.pieTitleTextSize = `15px`), (I.pieSectionTextSize = `13px`), (I.pieLegendTextSize = `13px`));
  let L = p({
      P: k,
      I: A,
      soft: n(_),
      H: n(y),
      A: n(x),
      AI: n(w),
      surface: P,
      frame: n(r(v, h, 0.6)),
      L: j,
      series: E.map(n),
    }),
    R = { key: c, dark: f, vars: I, series: E.map(n), css: L };
  return (s.set(c, R), R);
}
var u = [
    [`d="M 0 0 L 11.5 7 L 0 14 z"`, `d="M 3 3.2 L 11.5 7 L 3 10.8 L 5 7 z"`],
    [`points="0,7 11.5,14 11.5,0"`, `points="0,7 8.5,10.8 6.5,7 8.5,3.2"`],
    [`d="M 0 0 L 10 5 L 0 10 z"`, `d="M 1.5 1.2 L 10 5 L 1.5 8.8 L 3.6 5 z"`],
    [`d="M 0 5 L 10 10 L 10 0 z"`, `d="M 0 5 L 8.5 8.8 L 6.4 5 L 8.5 1.2 z"`],
    [`d="M -1 0 L 10 5 L 0 10 z"`, `d="M 1.5 1.6 L 10 5 L 1.5 8.4 L 3.5 5 z"`],
  ],
  d = / filter="url\(#[^)"]*drop-shadow\)"/g;
function f(e) {
  for (let [t, n] of u) e = e.split(t).join(n);
  return e.replace(d, ``);
}
function p(e) {
  return `
.node rect.label-container:not([rx]), .node rect.label-container[rx="0"] { rx: 6px; ry: 6px; }
.node .label-container { stroke-linejoin: round; }
.node .nodeLabel { font-weight: 500; }
.node circle.label-container { fill: ${e.A}; stroke: ${e.A}; }
.node:has(> circle.label-container) .nodeLabel { color: ${e.AI}; }
.flowchart-link { stroke-width: 1.4px; stroke-linecap: round; stroke-linejoin: round; }
.flowchart-link.edge-thickness-thick { stroke-width: 2.6px; }
.flowchart-link.edge-pattern-dotted { stroke-dasharray: 0.1 4.5; stroke-width: 1.8px; }
.flowchart-link.edge-pattern-dashed { stroke-dasharray: 6 4; }
.labelBkg { background-color: transparent; }
span.edgeLabel { display: inline-block; background-color: ${e.P}; color: ${e.soft}; font-size: 12px; line-height: 18px; padding: 0 7px; border-radius: 9px; box-shadow: 0 0 0 1px ${e.H}; }
span.edgeLabel:empty { display: none; }
.edgeLabel p { background-color: transparent; }
.arrowMarkerPath { stroke-linejoin: round; }
.cluster[data-look] rect, .cluster rect { rx: 12px; ry: 12px; fill: ${e.surface}; stroke: ${e.H}; }
.cluster-label .nodeLabel, .cluster-label span { color: ${e.soft}; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }

.label.name .nodeLabel { font-size: 12px; font-weight: 600; letter-spacing: 0.04em; }
.label.attribute-type .nodeLabel, .label.attribute-comment .nodeLabel { font-size: 13px; font-weight: 400; color: ${e.soft}; }
.label.attribute-name .nodeLabel { font-size: 13px; font-weight: 500; }
.label.attribute-keys .nodeLabel { font-size: 11px; font-weight: 600; letter-spacing: 0.04em; color: ${e.A}; }
g.node circle.state-start { fill: ${e.I}; stroke: ${e.I}; }

rect.actor { rx: 8px; ry: 8px; }
/* WebKit doesn't carry the text's centring baseline down to its lines */
text.actor > tspan, .noteText > tspan { dominant-baseline: central; alignment-baseline: central; }
.actor-line { stroke: ${e.frame}; stroke-dasharray: 3 4; }
.messageLine0, .messageLine1 { stroke-width: 1.3; }
.messageLine1 { stroke-dasharray: 4 4; }
[id$="-sequencenumber"] { fill: ${e.A}; }
[id$="-sequencenumber"] circle { r: 4.25px; }
.sequenceNumber { fill: ${e.AI}; font-family: inherit; font-size: 10.5px; font-weight: 600; }
.note { rx: 6px; ry: 6px; }
.loopLine { stroke: ${e.frame}; stroke-width: 1px; stroke-dasharray: 4 3; }
.labelBox { fill: ${e.surface}; stroke: ${e.frame}; }
.labelText, .labelText > tspan { fill: ${e.soft}; font-weight: 600; }
.loopText, .loopText > tspan, .sectionTitle, .sectionTitle > tspan { fill: ${e.soft}; }

.grid .tick line { stroke: ${e.H}; opacity: 1; }
.grid .tick text { fill: ${e.soft}; }
.grid path { stroke: none; }
rect.task { rx: 5px; ry: 5px; }
/* titles: gantt's, and journey's and timeline's (sized 4ex, in bold, by attribute: those two charts are
   drawn wide and come out scaled down, so their titles keep that size) */
.titleText { font-size: 15px; font-weight: 600; }
text[font-size="4ex"] { font-weight: 600; font-family: inherit; fill: ${e.I}; }
.today { stroke-width: 1.5px; }

.pieOuterCircle { stroke: none; }
.pieTitleText { font-weight: 600; }
.slice { font-weight: 600; }
.legend rect { rx: 3px; ry: 3px; }
.legend text { fill: ${e.soft}; }

line[stroke="black"][marker-end]:not([stroke-dasharray]) { stroke: ${e.L}; stroke-width: 1.5px; }
line[stroke="black"][stroke-dasharray] { stroke: ${e.frame}; stroke-width: 1px; stroke-dasharray: 3 4; }
marker[id$="-arrowhead"] path { fill: ${e.L}; stroke: ${e.L}; }
.eventWrapper { filter: none; }
.task-line { stroke: ${e.frame}; stroke-dasharray: 3 4; }
circle[class^="actor-"] { stroke: none; }
${e.series.slice(0, 6).map((e, t) => `circle.actor-${t} { fill: ${e}; }`).join(`
`)}
/* journey text comes with Open Sans set inline */
text.task, text.journey-section, text.legend { font-family: inherit !important; }
.face { fill: ${e.P}; stroke: ${e.soft}; stroke-width: 1.5px; }
.mouth { stroke: ${e.soft}; }

.arrow { stroke-width: 4px; }
circle.commit { r: 7.5px; }
circle.commit.commit-merge { r: 3.5px; }
.commit-label-bkg { fill: transparent; }
.commit-label { fill: ${e.soft}; font-size: 10.5px; }
g[class^="bar-plot"] rect { rx: 3px; ry: 3px; }
g[class^="line-plot"] path { stroke-width: 2.5px; stroke-linejoin: round; stroke-linecap: round; }

.mindmap-node .nodeLabel { font-weight: 500; }
.section-root .nodeLabel { font-weight: 600; }
.edge-depth-0 { stroke-width: 7px; }
.edge-depth-1 { stroke-width: 4.5px; }
.edge-depth-2 { stroke-width: 3px; }
.edge-depth-3, .edge-depth-4, .edge-depth-5 { stroke-width: 2px; }
`;
}
export { o as MERMAID_LAYOUT, c as clearDiagramPalettes, l as diagramPalette, f as polishSvg };
