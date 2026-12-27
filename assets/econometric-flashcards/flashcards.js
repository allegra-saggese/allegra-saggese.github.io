(function () {
  'use strict';
  var body = document.body, app = document.getElementById('ef-app');
  var BASE = body.dataset.base, KIND = body.dataset.kind;
  var TYPES = [
    ['special-case-of', 'A special case of', 'Special case of'],
    ['estimator-of', 'Estimates', 'Estimates'],
    ['assumption-required-for', 'Assumptions it needs', 'Assumption for'],
    ['in-formula-of', 'In its formula', 'In its formula']
  ];
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function math(node) {
    if (window.renderMathInElement) {
      window.renderMathInElement(node, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
    }
  }
  function tex(latex, display) {
    var d = el('div');
    try { window.katex.render(latex, d, { displayMode: !!display, throwOnError: false }); }
    catch (e) { d.textContent = latex; }
    return d;
  }
  function url(id) { return BASE + id + '/'; }
  function chapterLabel(w) { return (typeof w.chapter === 'number' ? 'Chapter ' : 'Appendix ') + w.chapter; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // links seen from one concept: the four groups shown in the panel and on the page
  function groups(data, id) {
    var byId = data.byId, me = byId[id], g = {};
    TYPES.forEach(function (t) { g[t[0]] = []; });
    me.links.forEach(function (l) {
      if (l.type === 'special-case-of' || l.type === 'estimator-of') g[l.type].push(l.to);
    });
    data.concepts.forEach(function (c) {
      c.links.forEach(function (l) {
        if (l.to === id && (l.type === 'assumption-required-for' || l.type === 'in-formula-of')) g[l.type].push(c.id);
      });
    });
    return g;
  }
  // every concept that points at this one, or that this one points at
  function usedIn(data, id) {
    var mine = groups(data, id), shown = {}, out = [];
    TYPES.forEach(function (t) { mine[t[0]].forEach(function (x) { shown[x] = 1; }); });
    function add(x) { if (!shown[x] && x !== id) { shown[x] = 1; out.push(x); } }
    data.byId[id].links.forEach(function (l) { add(l.to); });
    data.concepts.forEach(function (c) { c.links.forEach(function (l) { if (l.to === id) add(c.id); }); });
    return out;
  }
  function chips(data, ids) {
    return el('div', { class: 'ef-chips' }, ids.map(function (i) {
      return el('a', { class: 'ef-chip', href: url(i), text: data.byId[i].name });
    }));
  }


  /* ---------- page extras carried over from the mockup ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, text) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; }
  var PURPLE = '#6C356E', LILAC = '#DCC0E2', INK = '#010C13', OLIVE = '#33362B', MUTED = '#5C5F52', MONO = 'IBM Plex Mono, monospace';
  function axisGraph(g) {
    var hx = g.axis === 'x', svg = sv('svg', { viewBox: '0 0 450 320', role: 'img', 'aria-label': 'Scatter plot of ' + g.points.length + ' points with the ' + (hx ? 'horizontal' : 'vertical') + ' axis highlighted' });
    var X = function (v) { return 50 + 45 * v; }, Y = function (v) { return 280 - 30 * v; };
    var mid = g.points[Math.floor(g.points.length / 2)];
    if (hx) svg.appendChild(sv('rect', { x: 50, y: 268, width: 360, height: 44, rx: 6, fill: LILAC }));
    else svg.appendChild(sv('rect', { x: 6, y: 30, width: 56, height: 250, rx: 6, fill: LILAC }));
    if (hx) svg.appendChild(sv('line', { x1: X(mid[0]), y1: Y(mid[1]), x2: X(mid[0]), y2: 280, stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
    else svg.appendChild(sv('line', { x1: 50, y1: Y(mid[1]), x2: X(mid[0]), y2: Y(mid[1]), stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
    svg.appendChild(sv('line', { x1: 50, y1: 30, x2: 50, y2: 280, stroke: hx ? INK : PURPLE, 'stroke-width': hx ? 1.5 : 5 }));
    svg.appendChild(sv('line', { x1: 50, y1: 280, x2: 410, y2: 280, stroke: hx ? PURPLE : INK, 'stroke-width': hx ? 5 : 1.5 }));
    for (var i = 1; i <= 7; i++) {
      svg.appendChild(sv('line', { x1: X(i), y1: 280, x2: X(i), y2: 287, stroke: hx ? PURPLE : INK, 'stroke-width': hx ? 2 : 1.5 }));
      svg.appendChild(sv('text', { x: X(i), y: 304, 'text-anchor': 'middle', 'font-family': MONO, 'font-size': hx ? 14 : 13, 'font-weight': hx ? 700 : 400, fill: hx ? PURPLE : MUTED }, i));
    }
    for (var j = 1; j <= 7; j++) {
      if (hx && j % 2) continue;
      svg.appendChild(sv('line', { x1: 44, y1: Y(j), x2: 50, y2: Y(j), stroke: hx ? INK : PURPLE, 'stroke-width': hx ? 1.5 : 2 }));
      svg.appendChild(sv('text', { x: 38, y: Y(j) + 5, 'text-anchor': 'end', 'font-family': MONO, 'font-size': hx ? 13 : 14, 'font-weight': hx ? 400 : 700, fill: hx ? MUTED : PURPLE }, j));
    }
    g.points.forEach(function (p) {
      svg.appendChild(sv('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5.5, fill: OLIVE }));
      var t = sv('text', { x: X(p[0]) + 9, y: Y(p[1]) - 9, 'font-family': MONO, 'font-size': 14, fill: INK });
      t.appendChild(document.createTextNode('('));
      t.appendChild(sv('tspan', hx ? { fill: PURPLE, 'font-weight': 700 } : {}, p[0]));
      t.appendChild(document.createTextNode(', '));
      t.appendChild(sv('tspan', hx ? {} : { fill: PURPLE, 'font-weight': 700 }, p[1]));
      t.appendChild(document.createTextNode(')'));
      svg.appendChild(t);
    });
    svg.appendChild(sv('text', { x: 398, y: 262, 'font-family': 'Georgia, serif', 'font-style': 'italic', 'font-size': hx ? 22 : 18, 'font-weight': hx ? 700 : 400, fill: hx ? PURPLE : INK }, 'x'));
    svg.appendChild(sv('text', { x: 70, y: 28, 'font-family': 'Georgia, serif', 'font-style': 'italic', 'font-size': hx ? 18 : 22, 'font-weight': hx ? 400 : 700, fill: hx ? INK : PURPLE }, 'y'));
    return svg;
  }
  function errorGapGraph() {
    var svg = sv('svg', { viewBox: '0 0 260 190', role: 'img', 'aria-label': 'Scatter of points around an upward population regression line, with the vertical gap between one point and the line marked u' });
    svg.appendChild(sv('line', { x1: 30, y1: 10, x2: 30, y2: 165, stroke: INK, 'stroke-width': 1.5 }));
    svg.appendChild(sv('line', { x1: 30, y1: 165, x2: 250, y2: 165, stroke: INK, 'stroke-width': 1.5 }));
    svg.appendChild(sv('line', { x1: 40, y1: 140, x2: 240, y2: 40, stroke: OLIVE, 'stroke-width': 2.5 }));
    [[60, 118], [85, 130], [110, 92], [135, 104], [190, 78], [215, 42]].forEach(function (p) { svg.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 4, fill: MUTED })); });
    svg.appendChild(sv('line', { x1: 160, y1: 80, x2: 160, y2: 36, stroke: PURPLE, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
    svg.appendChild(sv('circle', { cx: 160, cy: 36, r: 5, fill: PURPLE }));
    svg.appendChild(sv('text', { x: 168, y: 60, 'font-family': 'Georgia, serif', 'font-style': 'italic', 'font-size': 18, fill: PURPLE }, 'u'));
    svg.appendChild(sv('text', { x: 120, y: 158, 'font-family': 'Georgia, serif', 'font-style': 'italic', 'font-size': 12, fill: OLIVE }, 'E(y | x) = \u03b2\u2080 + \u03b2\u2081x'));
    svg.appendChild(sv('text', { x: 240, y: 182, 'font-family': 'Georgia, serif', 'font-style': 'italic', 'font-size': 13, fill: INK }, 'x'));
    svg.appendChild(sv('text', { x: 14, y: 18, 'font-family': 'Georgia, serif', 'font-style': 'italic', 'font-size': 13, fill: INK }, 'y'));
    return svg;
  }
  function variableCard(f) {
    var box = el('div', { class: 'ef-var' });
    box.appendChild(el('p', { class: 'ef-bigsym', text: f.symbol }));
    box.appendChild(el('p', { class: 'ef-cap', text: f.model_caption }));
    box.appendChild(tex(f.model_latex, true));
    box.appendChild(el('p', { class: 'ef-cap', text: f.sample_caption }));
    var ci = f.column === 'x' ? 0 : 1;
    var head = el('tr', {}, [el('th', { text: 'obs. i' }), el('th', { text: 'x', class: ci === 0 ? 'hl' : '' }), el('th', { text: 'y', class: ci === 1 ? 'hl' : '' })]);
    var tb = el('tbody', {}, f.points.map(function (p, i) {
      return el('tr', {}, [el('th', { text: String(i + 1) }), el('td', { text: String(p[0]), class: ci === 0 ? 'hl' : '' }), el('td', { text: String(p[1]), class: ci === 1 ? 'hl' : '' })]);
    }));
    var vec = el('div', { class: 'ef-vec' }, [el('i', { text: f.symbol }), el('span', { text: '=' }), el('div', { class: 'ef-vecbody' }, f.points.map(function (p) { return el('span', { text: String(p[ci]) }); }))]);
    box.appendChild(el('div', { class: 'ef-sample' }, [el('table', { class: 'ef-table' }, [el('thead', {}, [head]), tb]), vec]));
    return box;
  }

  /* ---------- graphs drawn from the graph type in the data file ---------- */
  var SERIF = 'Georgia, serif';
  var GX = function (v) { return 30 + 21 * v; }, GY = function (v) { return 165 - 15 * v; };
  var B0 = 2, B1 = 0.6;                                   // the population line behind every graph
  function prf(x) { return B0 + B1 * x; }
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function noise(r) { return (r() + r() + r() - 1.5) * 2; }   // close to normal, standard deviation 1
  function ols(p) {
    var n = p.length, mx = 0, my = 0, sxy = 0, sxx = 0, sst = 0, ssr = 0;
    p.forEach(function (q) { mx += q[0] / n; my += q[1] / n; });
    p.forEach(function (q) { sxy += (q[0] - mx) * (q[1] - my); sxx += (q[0] - mx) * (q[0] - mx); });
    var b1 = sxy / sxx, b0 = my - b1 * mx, f = function (x) { return b0 + b1 * x; };
    p.forEach(function (q) { sst += (q[1] - my) * (q[1] - my); ssr += (q[1] - f(q[0])) * (q[1] - f(q[0])); });
    return { b0: b0, b1: b1, f: f, r2: 1 - ssr / sst };
  }
  var SAMPLE = [[1, 2.4], [2, 1.5], [3, 4.3], [4, 2.8], [5, 5.9], [6, 4.3], [7, 8.0], [8, 6.4], [9, 9.1], [9.5, 7.5]];
  var FIT = ols(SAMPLE), ONE = SAMPLE[6], COLS = [2, 4, 6, 8];
  var HAT = '\u0177 = \u03b2\u2080 + \u03b2\u2081x', HATS = [4, 9], PRF = 'E(y | x) = \u03b2\u2080 + \u03b2\u2081x';

  function g0(label) { return sv('svg', { viewBox: '0 0 260 190', role: 'img', 'aria-label': label }); }
  function ln(s, x1, y1, x2, y2, stroke, w, dash) { var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: stroke || INK, 'stroke-width': w || 1.5 }; if (dash) a['stroke-dasharray'] = dash; s.appendChild(sv('line', a)); }
  function dot(s, x, y, r, fill, op) { var a = { cx: x, cy: y, r: r || 3.5, fill: fill || MUTED }; if (op) a.opacity = op; s.appendChild(sv('circle', a)); }
  function lab(s, x, y, text, o) {
    o = o || {};
    var a = { x: x, y: y, 'font-family': o.mono ? MONO : SERIF, 'font-size': o.size || 12, fill: o.fill || INK };
    if (!o.mono && !o.upright) a['font-style'] = 'italic';
    if (o.anchor) a['text-anchor'] = o.anchor;
    if (o.hats) a['data-hats'] = o.hats.join(',');
    var t = sv('text', a, text); s.appendChild(t); return t;
  }
  function axes(s, xl) { ln(s, 30, 10, 30, 165); ln(s, 30, 165, 250, 165); lab(s, 240, 182, xl || 'x', { size: 13 }); lab(s, 14, 18, 'y', { size: 13 }); }
  function pline(s, f, stroke, w, dash) { ln(s, GX(0), GY(f(0)), GX(10.3), GY(f(10.3)), stroke || OLIVE, w || 2.5, dash); }
  function bell(s, x, mu, sd, amp) {                       // a density of y drawn sideways at one value of x
    var d = 'M' + GX(x) + ' ' + GY(mu - 3 * sd).toFixed(1);
    for (var k = -30; k <= 30; k++) { var z = k / 10; d += ' L' + (GX(x) + amp * Math.exp(-z * z / 2)).toFixed(1) + ' ' + GY(mu + z * sd).toFixed(1); }
    s.appendChild(sv('path', { d: d + ' Z', fill: LILAC, 'fill-opacity': 0.55, stroke: PURPLE, 'stroke-width': 1.5 }));
  }
  function columns(s, hi) {                                // points stacked at a few values of x
    var r = rng(7);
    COLS.forEach(function (x) { for (var i = 0; i < 9; i++) dot(s, GX(x), GY(prf(x) + 1.1 * noise(r)), 2.6, x === hi ? OLIVE : MUTED, x === hi ? null : 0.4); });
  }
  function sample(s, fill, op) { SAMPLE.forEach(function (p) { dot(s, GX(p[0]), GY(p[1]), 3.5, fill || OLIVE, op); }); }
  function hats(svg) {                                     // a circumflex over each character listed in data-hats
    Array.prototype.forEach.call(svg.querySelectorAll('text[data-hats]'), function (t) {
      if (!t.getExtentOfChar) return;
      var fs = parseFloat(t.getAttribute('font-size')), y = parseFloat(t.getAttribute('y'));
      t.getAttribute('data-hats').split(',').forEach(function (i) {
        var r; try { r = t.getExtentOfChar(+i); } catch (e) { return; }
        var cx = r.x + r.width / 2 + fs * 0.07, top = y - fs * 0.98, w = fs * 0.2;
        svg.appendChild(sv('path', { d: 'M' + (cx - w).toFixed(1) + ' ' + (top + fs * 0.16).toFixed(1) + ' L' + cx.toFixed(1) + ' ' + top.toFixed(1) + ' L' + (cx + w).toFixed(1) + ' ' + (top + fs * 0.16).toFixed(1), fill: 'none', stroke: t.getAttribute('fill'), 'stroke-width': Math.max(1, fs * 0.08), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      });
    });
  }

  var GRAPHS = {
    'conditional-distribution': function () {
      var s = g0('Points stacked at four values of x. At one value the distribution of y is drawn, with its mean marked.'), m = prf(6);
      axes(s); columns(s, 6); bell(s, 6, m, 1.1, 26);
      ln(s, 30, GY(m), GX(6), GY(m), PURPLE, 1.5, '4 3'); dot(s, GX(6), GY(m), 4.5, PURPLE);
      lab(s, 36, GY(m) - 7, 'E(y | x = x\u2080)', { fill: PURPLE });
      ln(s, GX(6), 165, GX(6), 170); lab(s, GX(6), 182, 'x\u2080', { anchor: 'middle' });
      return s;
    },
    'line-of-conditional-means': function () {
      var s = g0('Points stacked at four values of x, with the mean of y marked at each value and the means joined by a line.');
      axes(s); columns(s, null);
      s.appendChild(sv('path', { d: COLS.map(function (x, i) { return (i ? 'L' : 'M') + GX(x) + ' ' + GY(prf(x)); }).join(' '), fill: 'none', stroke: PURPLE, 'stroke-width': 2 }));
      COLS.forEach(function (x) { dot(s, GX(x), GY(prf(x)), 4.5, PURPLE); });
      lab(s, GX(8) + 9, GY(prf(8)) - 8, 'E(y | x)', { fill: PURPLE });
      return s;
    },
    'population-regression-line': function () {
      var s = g0('An upward straight line, with the distribution of y centred on the line at three values of x.');
      axes(s);
      [2.5, 5.5, 8.5].forEach(function (x) { bell(s, x, prf(x), 0.9, 22); });
      pline(s, prf);
      [2.5, 5.5, 8.5].forEach(function (x) { dot(s, GX(x), GY(prf(x)), 3.5, PURPLE); });
      lab(s, 122, 158, PRF, { fill: OLIVE });
      return s;
    },
    'decomposition': function () {
      var s = g0('One point above the population regression line. Its height is split into the part on the line and the error term u above it.'), x = 6.5, yl = prf(x), y = yl + 2.6;
      axes(s); pline(s, prf);
      ln(s, GX(x), 165, GX(x), GY(yl), OLIVE, 2.5); ln(s, GX(x), GY(yl), GX(x), GY(y), PURPLE, 2.5, '5 4'); dot(s, GX(x), GY(y), 5, PURPLE);
      lab(s, GX(x) + 8, GY(y) - 6, '(x, y)');
      lab(s, GX(x) + 8, (GY(yl) + GY(y)) / 2 + 6, 'u', { fill: PURPLE, size: 18 });
      lab(s, GX(x) + 8, (165 + GY(yl)) / 2 + 12, '\u03b2\u2080 + \u03b2\u2081x', { fill: OLIVE });
      return s;
    },
    'line-intercept': function () {
      var s = g0('The population regression line, with the point where it crosses the vertical axis marked as the intercept.');
      axes(s); pline(s, prf); dot(s, GX(0), GY(B0), 5.5, PURPLE);
      lab(s, GX(0) + 10, GY(B0) + 20, '\u03b2\u2080', { fill: PURPLE, size: 18 });
      lab(s, 122, 158, PRF, { fill: OLIVE });
      return s;
    },
    'line-slope': function () {
      var s = g0('The population regression line, with a one-unit step in x and the change in the mean of y that goes with it marked as the slope.'), a = 4, b = 7;
      axes(s); pline(s, prf);
      ln(s, GX(a), GY(prf(a)), GX(b), GY(prf(a)), MUTED, 1.5, '4 3'); ln(s, GX(b), GY(prf(a)), GX(b), GY(prf(b)), PURPLE, 3);
      lab(s, (GX(a) + GX(b)) / 2, GY(prf(a)) + 15, '1', { anchor: 'middle', upright: true, fill: MUTED, size: 13 });
      lab(s, GX(b) + 7, (GY(prf(a)) + GY(prf(b))) / 2 + 6, '\u03b2\u2081', { fill: PURPLE, size: 18 });
      lab(s, 122, 158, PRF, { fill: OLIVE });
      return s;
    },
    'errors-centred': function () {
      var s = g0('Points scattered around the population regression line. At each of three values of x the points above and below the line balance out.');
      axes(s); pline(s, prf);
      [2, 5, 8].forEach(function (x) {
        ln(s, GX(x), GY(prf(x) - 2.4), GX(x), GY(prf(x) + 2.4), PURPLE, 1, '3 3');
        [-2.2, -1.3, -0.5, 0.5, 1.3, 2.2].forEach(function (d) { dot(s, GX(x), GY(prf(x) + d), 3, MUTED); });
        dot(s, GX(x), GY(prf(x)), 4, PURPLE);
      });
      lab(s, 40, 24, 'E(u | x) = 0', { fill: PURPLE, size: 13 });
      return s;
    },
    'fitted-line': function () {
      var s = g0('A sample of ten points with the fitted line and the vertical distance from each point to the line.');
      axes(s);
      SAMPLE.forEach(function (p) { ln(s, GX(p[0]), GY(p[1]), GX(p[0]), GY(FIT.f(p[0])), PURPLE, 1.5); });
      pline(s, FIT.f); sample(s);
      lab(s, 250, 158, HAT, { fill: OLIVE, hats: HATS, anchor: 'end' });
      return s;
    },
    'squared-residuals': function () {
      var s = g0('A sample of ten points with the fitted line and a square drawn on each residual.');
      axes(s);
      SAMPLE.forEach(function (p) {
        var y1 = GY(p[1]), y2 = GY(FIT.f(p[0])), side = Math.abs(y1 - y2), left = p[0] > 7;
        s.appendChild(sv('rect', { x: left ? GX(p[0]) - side : GX(p[0]), y: Math.min(y1, y2), width: side, height: side, fill: LILAC, 'fill-opacity': 0.6, stroke: PURPLE, 'stroke-width': 1 }));
      });
      pline(s, FIT.f); sample(s);
      lab(s, 250, 158, HAT, { fill: OLIVE, hats: HATS, anchor: 'end' });
      return s;
    },
    'fitted-vs-population-line': function () {
      var s = g0('A sample of ten points with its fitted line, drawn against the dashed population regression line that it estimates.');
      axes(s); pline(s, prf, MUTED, 2, '6 4'); pline(s, FIT.f, PURPLE, 2.5); sample(s);
      lab(s, 250, 144, HAT, { fill: PURPLE, hats: HATS, anchor: 'end' });
      lab(s, 250, 159, PRF, { fill: MUTED, anchor: 'end' });
      return s;
    },
    'point-on-line': function () {
      var s = g0('A sample of ten points with the fitted line. For one observation, the point on the line at the same x is marked as its fitted value.'), f = FIT.f(ONE[0]);
      axes(s); sample(s, MUTED, 0.45); pline(s, FIT.f);
      ln(s, GX(ONE[0]), 165, GX(ONE[0]), GY(ONE[1]), MUTED, 1, '2 3'); ln(s, 30, GY(f), GX(ONE[0]), GY(f), PURPLE, 1.5, '4 3');
      dot(s, GX(ONE[0]), GY(ONE[1]), 4.5, OLIVE); dot(s, GX(ONE[0]), GY(f), 5, PURPLE);
      lab(s, 36, GY(f) - 6, '\u0177', { fill: PURPLE, size: 18 });
      lab(s, 250, 158, HAT, { fill: OLIVE, hats: HATS, anchor: 'end' });
      return s;
    },
    'vertical-gap': function () {
      var s = g0('A sample of ten points with the fitted line. The vertical gap between one observation and the line is marked as its residual.'), f = FIT.f(ONE[0]);
      axes(s); sample(s, MUTED); pline(s, FIT.f);
      ln(s, GX(ONE[0]), GY(f), GX(ONE[0]), GY(ONE[1]), PURPLE, 2.5, '5 4'); dot(s, GX(ONE[0]), GY(ONE[1]), 5, PURPLE);
      lab(s, GX(ONE[0]) - 9, (GY(f) + GY(ONE[1])) / 2 + 3, '\u00fb', { fill: PURPLE, size: 18, anchor: 'end' });
      lab(s, 250, 158, HAT, { fill: OLIVE, hats: HATS, anchor: 'end' });
      return s;
    },
    'two-scatterplots': function () {
      var s = g0('Two scatter plots with fitted lines: a shapeless cloud with R-squared near zero, and points tight around the line with R-squared near one.');
      [[22, 5, 5, 0.05, 2], [150, 5, 1.5, 0.75, 0.32]].forEach(function (c) {
        var r = rng(c[1]), X = function (v) { return c[0] + 9 * v; }, Y = function (v) { return 150 - 13 * v; }, p = [], i;
        for (i = 0; i < 28; i++) { var x = 0.6 + 9 * r(); p.push([x, Math.max(0.3, Math.min(9.7, c[2] + c[3] * x + c[4] * noise(r)))]); }
        var f = ols(p);
        ln(s, c[0], 20, c[0], 150); ln(s, c[0], 150, c[0] + 96, 150);
        p.forEach(function (q) { dot(s, X(q[0]), Y(q[1]), 2.6, MUTED); });
        ln(s, X(0.2), Y(f.f(0.2)), X(10), Y(f.f(10)), OLIVE, 2.5);
        lab(s, c[0] + 48, 172, 'R\u00b2 = ' + f.r2.toFixed(2), { anchor: 'middle', fill: PURPLE, size: 14 });
        lab(s, c[0] + 90, 162, 'x', { size: 11 }); lab(s, c[0] - 10, 26, 'y', { size: 11 });
      });
      return s;
    },
    'line-chart': function (g) {
      var s = g0('R-squared and adjusted R-squared against the number of explanatory variables. R-squared keeps rising; adjusted R-squared rises and then falls.');
      var X = function (k) { return 44 + 34 * (k - 1); }, Y = function (v) { return 150 - (v - 0.35) * 620; };
      ln(s, 36, 14, 36, 150); ln(s, 36, 150, 224, 150);
      [0.4, 0.5].forEach(function (v) { ln(s, 32, Y(v), 36, Y(v)); lab(s, 29, Y(v) + 3, v.toFixed(1), { mono: true, size: 9, anchor: 'end', fill: MUTED }); });
      g.x.forEach(function (k) { ln(s, X(k), 150, X(k), 154); lab(s, X(k), 165, k, { mono: true, size: 9, anchor: 'middle', fill: MUTED }); });
      lab(s, 130, 182, 'number of explanatory variables', { upright: true, size: 10, anchor: 'middle', fill: MUTED });
      [['R-squared', OLIVE, 'R\u00b2', -8], ['Adjusted R-squared', PURPLE, 'adjusted R\u00b2', 16]].forEach(function (d) {
        var v = g.series[d[0]];
        s.appendChild(sv('path', { d: v.map(function (y, i) { return (i ? 'L' : 'M') + X(g.x[i]) + ' ' + Y(y).toFixed(1); }).join(' '), fill: 'none', stroke: d[1], 'stroke-width': 2.5 }));
        v.forEach(function (y, i) { dot(s, X(g.x[i]), Y(y), 3, d[1]); });
        lab(s, X(g.x[v.length - 1]) + 6, Y(v[v.length - 1]) + d[3], d[2], { fill: d[1], size: 12, anchor: 'end' });
      });
      return s;
    },
    'curve': function () {
      var s = g0('The sampling variance of the slope estimator against the R-squared from regressing that explanatory variable on the others. The curve rises steeply as that R-squared approaches one.');
      var X = function (r) { return 30 + 200 * r; }, Y = function (v) { return 165 - 10.5 * v; }, d = '', k, t;
      ln(s, 30, 10, 30, 165); ln(s, 30, 165, 250, 165); ln(s, X(1), 14, X(1), 165, MUTED, 1, '3 3');
      for (k = 0; k <= 93; k++) d += (k ? ' L' : 'M') + X(k / 100).toFixed(1) + ' ' + Y(1 / (1 - k / 100)).toFixed(1);
      s.appendChild(sv('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-width': 2.5 }));
      [0, 0.5, 1].forEach(function (r) { ln(s, X(r), 165, X(r), 169); lab(s, X(r), 179, r, { mono: true, size: 9, anchor: 'middle', fill: MUTED }); });
      t = lab(s, 160, 184, 'R', { size: 13 }); t.appendChild(sv('tspan', { dy: 3, 'font-size': 9 }, 'j')); t.appendChild(sv('tspan', { dy: -9, 'font-size': 9 }, '2'));
      t = lab(s, 38, 20, 'Var(\u03b2', { size: 13, hats: [4] }); t.appendChild(sv('tspan', { dy: 3, 'font-size': 9 }, 'j')); t.appendChild(sv('tspan', { dy: -3 }, ')'));
      return s;
    }
  };

  /* ---------- graphs drawn from the proposals approved on 2026-12-22, one per concept id ---------- */
  var CREAM = '#E0D9C4';
  function phi(z) { return Math.exp(-z * z / 2); }
  function word(s, x, y, text, o) { o = o || {}; o.upright = true; o.size = o.size || 9; o.fill = o.fill || MUTED; return lab(s, x, y, text, o); }
  function hax(s, base, x0, x1) { ln(s, x0 == null ? 20 : x0, base, x1 == null ? 240 : x1, base); }
  function tick(s, x, base, text, o) { ln(s, x, base, x, base + 4); if (text != null) { o = o || {}; o.anchor = 'middle'; o.size = o.size || 11; return lab(s, x, base + 15, text, o); } }
  function more(t, text) { t.appendChild(sv('tspan', { dy: -3 }, text)); return t; }   // back on the baseline after a subscript
  function interval(s, y, m, h, c) { ln(s, m - h, y, m + h, y, c, 2.5); ln(s, m - h, y - 4, m - h, y + 4, c, 2.5); ln(s, m + h, y - 4, m + h, y + 4, c, 2.5); dot(s, m, y, 3.8, c); }
  function sub(t, text) { t.appendChild(sv('tspan', { dy: 3, 'font-size': parseFloat(t.getAttribute('font-size')) * 0.7 }, text)); return t; }   // a subscript after a label
  // a curve f(z) drawn over [a, b]: z maps to cx + sx * z, height h * f(z) above the baseline; closed and filled when fill is given
  function curve(s, f, a, b, cx, sx, base, h, stroke, fill, w) {
    var d = '', n = 60, i, z;
    for (i = 0; i <= n; i++) { z = a + (b - a) * i / n; d += (i ? ' L' : 'M') + (cx + sx * z).toFixed(1) + ' ' + (base - h * f(z)).toFixed(1); }
    if (fill) d = 'M' + (cx + sx * a).toFixed(1) + ' ' + base + ' L' + d.slice(1) + ' L' + (cx + sx * b).toFixed(1) + ' ' + base + ' Z';
    s.appendChild(sv('path', { d: d, fill: fill || 'none', 'fill-opacity': fill ? 0.7 : 1, stroke: fill ? 'none' : (stroke || OLIVE), 'stroke-width': w || 2 }));
  }
  function bellH(s, cx, sd, h, base, stroke, w) { curve(s, phi, -3, 3, cx, sd, base, h, stroke, null, w); }
  function shade(s, a, b, cx, sd, h, base, fill) { curve(s, phi, a, b, cx, sd, base, h, null, fill || LILAC); }
  function vdash(s, x, y1, y2, stroke) { ln(s, x, y1, x, y2, stroke || PURPLE, 1.5, '4 3'); }
  function arrow(s, x1, y1, x2, y2, stroke) {
    var a = Math.atan2(y2 - y1, x2 - x1), k = 5; stroke = stroke || MUTED; ln(s, x1, y1, x2, y2, stroke, 1.5);
    s.appendChild(sv('path', { d: 'M' + x2 + ' ' + y2 + ' L' + (x2 - k * Math.cos(a - 0.45)).toFixed(1) + ' ' + (y2 - k * Math.sin(a - 0.45)).toFixed(1) + ' L' + (x2 - k * Math.cos(a + 0.45)).toFixed(1) + ' ' + (y2 - k * Math.sin(a + 0.45)).toFixed(1) + ' Z', fill: stroke }));
  }
  // one of two side-by-side panels with its own axes; returns the scales for data in [0, 10]
  function pane(s, i, xl, yl) {
    var x0 = i ? 150 : 22, P = { x0: x0, X: function (v) { return x0 + 9.6 * v; }, Y: function (v) { return 150 - 13 * v; } };
    ln(s, x0, 20, x0, 150); ln(s, x0, 150, x0 + 98, 150);
    lab(s, x0 + 98, 162, xl == null ? 'x' : xl, { size: 11, anchor: 'end' }); lab(s, x0 - 5, 28, yl == null ? 'y' : yl, { size: 11, anchor: 'end' });
    return P;
  }
  function pts(n, seed, f, sd, lo, hi) { var r = rng(seed), p = [], i, x; for (i = 0; i < n; i++) { x = (lo == null ? 0.8 : lo) + ((hi == null ? 9.4 : hi) - (lo == null ? 0.8 : lo)) * r(); p.push([x, f(x) + (typeof sd === 'function' ? sd(x) : sd) * noise(r)]); } return p; }
  function scat(s, p, X, Y, r, fill, op) { p.forEach(function (q) { dot(s, X(q[0]), Y(q[1]), r || 2.4, fill || MUTED, op); }); }
  function fitln(s, p, X, Y, stroke, w, a, b) { var f = ols(p); ln(s, X(a == null ? 0.3 : a), Y(f.f(a == null ? 0.3 : a)), X(b == null ? 10 : b), Y(f.f(b == null ? 10 : b)), stroke || OLIVE, w || 2); return f; }
  function corr(p) { var n = p.length, mx = 0, my = 0, a = 0, b = 0, c = 0; p.forEach(function (q) { mx += q[0] / n; my += q[1] / n; }); p.forEach(function (q) { a += (q[0] - mx) * (q[1] - my); b += (q[0] - mx) * (q[0] - mx); c += (q[1] - my) * (q[1] - my); }); return a / Math.sqrt(b * c); }
  function rho(p) { var r = corr(p); return '\u03c1 = ' + (Math.abs(r) < 0.05 ? '0' : r.toFixed(1).replace('-', '\u2212')); }
  function arch(n, seed) { var r = rng(seed), p = [], e = [], i, x; for (i = 0; i < n; i++) { e[i] = i < n / 2 ? 0.35 * noise(r) : e[n - 1 - i]; x = 0.8 + 8.4 * i / (n - 1); p.push([x, 8.2 - 0.33 * (x - 5) * (x - 5) + e[i]]); } return p; }
  function flat(n, seed) { var p = pts(n, seed, function () { return 5; }, 1.9), f = ols(p); return p.map(function (q) { return [q[0], q[1] - f.b1 * (q[0] - 5)]; }); }
  // a small data table; hl lists highlighted columns, grey lists greyed ones, box is the index of an outlined row
  function table(s, x, y, cols, rows, o) {
    o = o || {}; var cw = o.cw || 44, rh = 17, w = cw * cols.length, fs = o.fs || 8.5;
    (o.hl || []).forEach(function (c) { s.appendChild(sv('rect', { x: x + c * cw, y: y, width: cw, height: rh * (rows.length + 1), fill: LILAC, 'fill-opacity': 0.75 })); });
    ln(s, x, y + rh, x + w, y + rh, INK, 1.2);
    cols.forEach(function (c, j) { lab(s, x + j * cw + cw / 2, y + 12, c, { mono: true, size: fs, anchor: 'middle', fill: (o.grey || []).indexOf(j) >= 0 ? '#B9BBB0' : INK }); });
    rows.forEach(function (r, i) {
      if (i) ln(s, x, y + rh * (i + 1), x + w, y + rh * (i + 1), CREAM, 1);
      r.forEach(function (v, j) { lab(s, x + j * cw + cw / 2, y + rh * (i + 1) + 12, v, { mono: true, size: fs, anchor: 'middle', fill: (o.grey || []).indexOf(j) >= 0 ? '#B9BBB0' : (o.hl || []).indexOf(j) >= 0 ? PURPLE : MUTED }); });
    });
    if (o.box != null) s.appendChild(sv('rect', { x: x - 2, y: y + rh * (o.box + 1) + 1, width: w + 4, height: rh - 2, rx: 3, fill: 'none', stroke: PURPLE, 'stroke-width': 1.5 }));
  }
  function target(s, cx, cy, R, shots) {
    [1, 0.66, 0.33].forEach(function (k) { s.appendChild(sv('circle', { cx: cx, cy: cy, r: R * k, fill: 'none', stroke: MUTED, 'stroke-width': 1 })); });
    dot(s, cx, cy, 2, OLIVE); shots.forEach(function (q) { dot(s, cx + q[0] * R, cy + q[1] * R, 2.6, PURPLE); });
  }
  function shots(seed, mx, my, sd) { var r = rng(seed), o = [], i; for (i = 0; i < 9; i++) o.push([mx + sd * noise(r), my + sd * noise(r)]); return o; }
  var REG = [['West', 1, 0, 0, 0], ['South', 0, 1, 0, 0], ['Midwest', 0, 0, 1, 0], ['Northeast', 0, 0, 0, 1], ['South', 0, 1, 0, 0]];
  var MEANS = [['3, 7, 8', '6.0'], ['2, 5, 9', '5.3'], ['6, 8, 10', '8.0'], ['2, 3, 9', '4.7']];
  function tdens(v) { return function (z) { return Math.pow(1 + z * z / v, -(v + 1) / 2); }; }
  function tails(s, c, cx, sd, h, base) { shade(s, -3, -c, cx, sd, h, base); shade(s, c, 3, cx, sd, h, base); }
  function testBase(s, c) { var cx = 130, sd = 32, h = 100, base = 150; if (c) tails(s, c, cx, sd, h, base); bellH(s, cx, sd, h, base); hax(s, base); lab(s, 244, 163, 't', { size: 12, anchor: 'end' }); return function (z) { return cx + sd * z; }; }
  function twoBells(s, a, b, tk, hat) {
    bellH(s, 130, b[0], b[1], 150, b[2]); bellH(s, 130, a[0], a[1], 150, a[2], 2.5); hax(s, 150); vdash(s, 130, 150 - a[1], 150, MUTED); var t = tick(s, 130, 150, tk);
    if (hat) { sub(t, hat); sub(lab(s, 240, 166, tk, { anchor: 'end', size: 13, hats: [0] }), hat); }   // the parameter on the tick, its estimator on the axis
  }
  function lines20(s, P, sd, seed) { var r = rng(seed), i, a, b; for (i = 0; i < 20; i++) { b = B1 + sd * 0.16 * noise(r); a = B0 + (B1 - b) * 5 + sd * 0.5 * noise(r); var lo = Math.max(0.3, (0.1 - a) / b), hi = Math.min(10, (9.9 - a) / b); ln(s, P.X(lo), P.Y(a + b * lo), P.X(hi), P.Y(a + b * hi), PURPLE, 0.8); } ln(s, P.X(0.3), P.Y(prf(0.3)), P.X(10), P.Y(prf(10)), OLIVE, 2.2); }

  var G2 = {
    'statistical-vs-causal-inference': function (s) {
      var a = [0.007, 0.022, 0.005, 0.001, 0.042, 0.019, 0.007, 0.03, 0.0, 0.017, 0.044, 0.05, 0.107, 0.101, 0.168, 0.232, 0.261, 0.416, 0.587, 0.93, 1.0], b = [0.0, 0.002, 0.013, 0.01, 0.011, 0.008, 0.025, 0.012, 0.037, 0.051, 0.049, 0.073, 0.116, 0.09, 0.193, 0.224, 0.348, 0.435, 0.558, 0.976, 1.0], X = function (i) { return 34 + 10.2 * i; }, Y = function (v) { return 138 - 104 * v; }, path = function (v) { return v.map(function (y, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1); }).join(' '); };
      ln(s, 30, 24, 30, 142); ln(s, 30, 142, 244, 142); [[0, '2002'], [10, '2012'], [20, '2022']].forEach(function (t) { ln(s, X(t[0]), 142, X(t[0]), 146); lab(s, X(t[0]), 156, t[1], { mono: true, size: 9, anchor: 'middle', fill: MUTED }); });
      s.appendChild(sv('path', { d: path(a), fill: 'none', stroke: OLIVE, 'stroke-width': 2.2, 'stroke-dasharray': '4 2' })); s.appendChild(sv('path', { d: path(b), fill: 'none', stroke: PURPLE, 'stroke-width': 2.2 }));
      word(s, 36, 34, 'babies named Stevie (US)', { fill: OLIVE, size: 10 }); word(s, 36, 47, "Amazon's stock price", { fill: PURPLE, size: 10 }); lab(s, 36, 68, 'r = 0.996', { size: 14 });
      word(s, 130, 176, 'Data: US Social Security Administration; LSEG. After tylervigen.com/spurious/correlation/5883', { anchor: 'middle', size: 5.6 });
    },
    'cross-sectional-data': function (s) { table(s, 42, 30, ['person', 'year', 'wage', 'educ'], [['A', 2026, 21, 12], ['B', 2026, 34, 16], ['C', 2026, 18, 11], ['D', 2026, 27, 14], ['E', 2026, 40, 18]], { box: 2 }); word(s, 130, 152, 'one row = one observation', { anchor: 'middle', fill: PURPLE }); },
    'time-series-data': function (s) { table(s, 42, 30, ['person', 'year', 'wage', 'educ'], [['A', 2022, 21, 12], ['A', 2023, 22, 12], ['A', 2024, 24, 12], ['A', 2025, 25, 13], ['A', 2026, 27, 14]], { hl: [1] }); },
    'panel-data': function (s) { table(s, 42, 22, ['person', 'year', 'wage', 'educ'], [['A', 2024, 24, 12], ['A', 2025, 25, 13], ['A', 2026, 27, 14], ['B', 2024, 31, 16], ['B', 2025, 33, 16], ['B', 2026, 34, 16]], { hl: [0, 1] }); },
    'categorical-variables': function (s) { table(s, 50, 30, ['person', 'wage', 'region'], [['A', 21, 'West'], ['B', 34, 'South'], ['C', 18, 'Midwest'], ['D', 27, 'Northeast'], ['E', 40, 'South']], { hl: [2], cw: 54 }); },
    'category-dummies': function (s) { table(s, 8, 36, ['region', 'west', 'south', 'midwest', 'northeast'], REG, { hl: [1, 2, 3], grey: [4], cw: 49 }); word(s, 228, 150, 'left out', { anchor: 'middle' }); },
    'dummy-variable-trap': function (s) { table(s, 4, 36, ['west', 'south', 'midwest', 'northeast', 'sum', 'constant'], REG.map(function (r) { return r.slice(1).concat(1, 1); }), { hl: [4, 5], cw: 42, fs: 7.5 }); },
    'sample-mean': function (s) {
      word(s, 20, 26, 'population', {}); lab(s, 82, 26, '2  3  5  6  7  8  9  10', { mono: true, size: 9.5 });
      MEANS.forEach(function (m, i) { var y = 62 + 28 * i; word(s, 20, y, 'sample ' + (i + 1)); lab(s, 82, y, m[0], { mono: true, size: 9.5, fill: MUTED }); arrow(s, 142, y - 3, 166, y - 3); lab(s, 174, y, '\u0233 = ' + m[1], { fill: PURPLE, size: 13 }); });
    },
    'estimator-vs-estimate': function (s) {
      word(s, 130, 26, 'estimator: a rule', { anchor: 'middle', fill: OLIVE, size: 10 }); lab(s, 130, 52, '\u0233 = (y\u2081 + y\u2082 + y\u2083) / 3', { anchor: 'middle', size: 15, fill: OLIVE });
      arrow(s, 130, 66, 130, 92); word(s, 130, 112, 'estimates: the numbers it gives in four samples', { anchor: 'middle', fill: PURPLE });
      MEANS.forEach(function (m, i) { lab(s, 46 + 56 * i, 146, m[1], { anchor: 'middle', size: 20, fill: PURPLE, upright: true }); });
    },
    'random-variable': function (s) {
      hax(s, 150, 22, 120); [0.25, 0.6, 1, 0.5, 0.2].forEach(function (h, i) { s.appendChild(sv('rect', { x: 30 + 18 * i, y: 150 - 90 * h, width: 10, height: 90 * h, fill: MUTED })); lab(s, 35 + 18 * i, 161, i + 1, { mono: true, size: 8, anchor: 'middle', fill: MUTED }); });
      word(s, 71, 178, 'discrete', { anchor: 'middle' }); hax(s, 150, 150, 248); bellH(s, 199, 14, 90, 150, OLIVE, 2.5); word(s, 199, 178, 'continuous', { anchor: 'middle' });
      lab(s, 22, 52, 'f(x)', { size: 10 }); lab(s, 124, 153, 'x', { size: 10 }); lab(s, 150, 52, 'f(x)', { size: 10 }); lab(s, 252, 153, 'x', { size: 10 });
    },
    'probability-distribution': function (s) { shade(s, -0.4, 1.1, 130, 34, 100, 150); bellH(s, 130, 34, 100, 150); hax(s, 150); tick(s, 130 - 0.4 * 34, 150, 'a'); tick(s, 130 + 1.1 * 34, 150, 'b'); lab(s, 176, 62, 'P(a < X \u2264 b)', { fill: PURPLE }); lab(s, 176, 77, '= F(b) \u2212 F(a)', { fill: PURPLE }); lab(s, 22, 26, 'f(x)'); lab(s, 244, 164, 'x', { anchor: 'end' }); },
    'expected-value': function (s) {
      var f = [0.35, 0.3, 0.2, 0.1, 0.05], X = function (v) { return 30 + 40 * v; }, m = 0; hax(s, 150);
      f.forEach(function (p, i) { m += p * (i + 1); s.appendChild(sv('rect', { x: X(i + 1) - 9, y: 150 - 300 * p, width: 18, height: 300 * p, fill: MUTED })); lab(s, X(i + 1), 163, i + 1, { mono: true, size: 9, anchor: 'middle', fill: MUTED }); });
      vdash(s, X(m), 30, 150); s.appendChild(sv('path', { d: 'M' + X(m) + ' 168 l-5 9 l10 0 Z', fill: PURPLE })); sub(lab(s, X(m) + 6, 40, 'E(y) = \u03bc', { fill: PURPLE, size: 13 }), 'y'); lab(s, 22, 26, 'f(y)');
    },
    'population-variance': function (s) { twoBells(s, [14, 112, OLIVE], [36, 44, PURPLE], '\u03bc'); lab(s, 150, 60, 'small \u03c3\u00b2', { fill: OLIVE }); lab(s, 184, 124, 'large \u03c3\u00b2', { fill: PURPLE }); },
    'normal-distribution': function (s) {
      var cx = 130, sd = 30, base = 118; shade(s, -3, 3, cx, sd, 84, base, '#F3E8F4'); shade(s, -2, 2, cx, sd, 84, base, '#E6D0E8'); shade(s, -1, 1, cx, sd, 84, base, LILAC); bellH(s, cx, sd, 84, base); hax(s, base); vdash(s, cx, 22, base, MUTED); lab(s, cx + 6, 26, '\u03bc');
      [['68%', 1], ['95%', 2], ['99.7%', 3]].forEach(function (b, i) { var y = 134 + 16 * i; ln(s, cx - sd * b[1], y, cx + sd * b[1], y, PURPLE, 1.5); ln(s, cx - sd * b[1], y - 3, cx - sd * b[1], y + 3, PURPLE, 1.5); ln(s, cx + sd * b[1], y - 3, cx + sd * b[1], y + 3, PURPLE, 1.5); lab(s, cx + sd * b[1] + 5, y + 3, b[0], { mono: true, size: 9, fill: PURPLE }); lab(s, cx - sd * b[1] - 5, y + 3, '\u00b1' + b[1] + '\u03c3', { size: 10, anchor: 'end', fill: MUTED }); });
    },
    'standardized-random-variable': function (s) {
      var cx = 136, sd = 36; bellH(s, cx, sd, 92, 122); hax(s, 122, 30, 242); hax(s, 158, 30, 242); lab(s, 8, 126, 'Y', { size: 13 }); lab(s, 8, 162, 'Z', { size: 13, fill: PURPLE });
      ['\u03bc\u22122\u03c3', '\u03bc\u2212\u03c3', '\u03bc', '\u03bc+\u03c3', '\u03bc+2\u03c3'].forEach(function (t, i) { tick(s, cx + sd * (i - 2), 122, t, { size: 10 }); tick(s, cx + sd * (i - 2), 158, String(i - 2).replace('-', '\u2212'), { size: 10, fill: PURPLE, upright: true }); });
    },
    'sampling-distribution': function (s) {
      var i, z; for (i = -5; i <= 5; i++) { z = i * 0.55; s.appendChild(sv('rect', { x: 130 + 18 * i - 8, y: 150 - 100 * phi(z), width: 16, height: 100 * phi(z), fill: CREAM, stroke: MUTED, 'stroke-width': 1 })); }
      hax(s, 150); vdash(s, 130, 30, 150); tick(s, 130, 150, '\u03bc', { fill: PURPLE }); lab(s, 244, 164, '\u0233', { anchor: 'end', size: 13 });
    },
    'unbiasedness': function (s) { target(s, 70, 85, 44, shots(4, 0, 0, 0.3)); target(s, 190, 85, 44, shots(9, 0.42, -0.36, 0.3)); word(s, 70, 152, 'unbiased', { anchor: 'middle', size: 10 }); word(s, 190, 152, 'biased', { anchor: 'middle', size: 10 }); dot(s, 62, 172, 2, OLIVE); lab(s, 68, 176, '\u03b8', { size: 11 }); dot(s, 104, 172, 2.6, PURPLE); lab(s, 110, 176, '\u03b8', { size: 11, fill: PURPLE, hats: [0] }); word(s, 120, 176, 'from one sample', { fill: PURPLE }); },
    'bias-efficiency-tradeoff': function (s) {
      target(s, 46, 78, 34, shots(4, 0.5, -0.4, 0.14)); target(s, 130, 78, 34, shots(6, 0, 0, 0.24)); target(s, 214, 78, 34, shots(8, 0, 0, 0.14));
      [['relevant variable', 'omitted'], ['relevant variable', 'included'], ['included,', 'larger sample']].forEach(function (t, i) { word(s, 46 + 84 * i, 134, t[0], { anchor: 'middle' }); word(s, 46 + 84 * i, 146, t[1], { anchor: 'middle' }); });
    },
    'consistency': function (s) {
      bellH(s, 130, 35, 44, 80); hax(s, 80); word(s, 236, 44, 'small n', { anchor: 'end', size: 10 }); bellH(s, 130, 13, 62, 160, PURPLE, 2.5); hax(s, 160); word(s, 236, 122, 'large n', { anchor: 'end', size: 10, fill: PURPLE });
      vdash(s, 130, 22, 160, MUTED); tick(s, 130, 160, '\u03b8'); lab(s, 240, 95, '\u03b8', { anchor: 'end', size: 13, hats: [0] }); lab(s, 240, 175, '\u03b8', { anchor: 'end', size: 13, hats: [0] });
    },
    'law-of-large-numbers': function (s) {
      bellH(s, 130, 36, 30, 150, MUTED, 1.5); bellH(s, 130, 18, 60, 150, OLIVE); bellH(s, 130, 9, 120, 150, PURPLE, 2.5); hax(s, 150); tick(s, 130, 150, '\u03bc');   // sd falls with the square root of n: n = 1, 4, 16 lab(s, 244, 164, '\u0233', { anchor: 'end', size: 13 });
      lab(s, 143, 44, 'n = 16', { fill: PURPLE }); lab(s, 158, 100, 'n = 4', { fill: OLIVE }); lab(s, 190, 132, 'n = 1', { fill: MUTED });
    },
    'covariance': function (s) {
      var p = pts(24, 11, prf, 1.2), mx = 0, my = 0; axes(s); p.forEach(function (q) { mx += q[0] / p.length; my += q[1] / p.length; }); scat(s, p, GX, GY, 3);
      ln(s, GX(mx), 12, GX(mx), 165, PURPLE, 1.2, '4 3'); ln(s, 30, GY(my), 250, GY(my), PURPLE, 1.2, '4 3'); word(s, GX(mx), 180, 'mean of x', { anchor: 'middle', fill: PURPLE }); word(s, 248, GY(my) - 4, 'mean of y', { anchor: 'end', fill: PURPLE });
      [[220, 30, '+'], [50, 152, '+'], [50, 30, '\u2212'], [220, 152, '\u2212']].forEach(function (q) { lab(s, q[0], q[1], q[2], { upright: true, size: 20, fill: PURPLE, anchor: 'middle' }); });
    },
    'correlation': function (s) {
      var sets = [pts(22, 3, function (x) { return 0.6 + 0.85 * x; }, 1.05), pts(22, 5, function (x) { return 9.2 - 0.8 * x; }, 1.5), flat(22, 5), arch(22, 2)];
      sets.forEach(function (p, i) { var x0 = 24 + 128 * (i % 2), y0 = 88 + 92 * (i > 1), X = function (v) { return x0 + 8.4 * v; }, Y = function (v) { return y0 - 6 * v; }; ln(s, x0, y0 - 62, x0, y0); ln(s, x0, y0, x0 + 86, y0); lab(s, x0 + 90, y0 + 3, 'x', { size: 9 }); lab(s, x0 - 5, y0 - 54, 'y', { size: 9, anchor: 'end' }); scat(s, p, X, Y, 2); lab(s, x0 + 43, y0 - 66, rho(p), { size: 11, fill: PURPLE, anchor: 'middle' }); });
    },
    'independence': function (s) {
      var a = flat(26, 5), b = arch(26, 2), P = pane(s, 0), Q = pane(s, 1); scat(s, a, P.X, P.Y); scat(s, b, Q.X, Q.Y);
      lab(s, 71, 16, rho(a), { size: 11, fill: PURPLE, anchor: 'middle' }); lab(s, 199, 16, rho(b), { size: 11, fill: PURPLE, anchor: 'middle' }); word(s, 71, 176, 'independent', { anchor: 'middle', size: 10 }); word(s, 199, 176, 'not independent', { anchor: 'middle', size: 10 });
    },
    'law-of-iterated-expectations': function (s) {
      axes(s); var r = rng(7); COLS.forEach(function (x) { var e = [], m = 0, i; for (i = 0; i < 9; i++) { e[i] = 1.1 * noise(r); m += e[i] / 9; } e.forEach(function (v) { dot(s, GX(x), GY(prf(x) + v - m), 2.6, MUTED, 0.4); }); });   // each column is centred on its conditional mean
      pline(s, prf, PURPLE, 2); COLS.forEach(function (x) { dot(s, GX(x), GY(prf(x)), 3.2, PURPLE); }); ln(s, GX(5), 12, GX(5), 165, MUTED, 1.2, '4 3'); ln(s, 30, GY(prf(5)), 250, GY(prf(5)), MUTED, 1.2, '4 3'); dot(s, GX(5), GY(prf(5)), 5, PURPLE);
      lab(s, GX(5), 181, 'E(x)', { anchor: 'middle' }); lab(s, 34, GY(prf(5)) - 6, 'E(y)'); lab(s, 34, GY(prf(0.2)) + 17, 'E(y | x)', { fill: PURPLE });
    },
    'first-order-conditions': function (s) {
      var f = function (z) { return 0.18 + 0.2 * z * z; }; ln(s, 30, 10, 30, 165); ln(s, 30, 165, 250, 165); curve(s, f, -2, 2, 140, 48, 165, 130, OLIVE, null, 2.5);
      ln(s, 96, 165 - 130 * 0.18, 184, 165 - 130 * 0.18, PURPLE, 1.5, '4 3'); dot(s, 140, 165 - 130 * 0.18, 5, PURPLE); vdash(s, 140, 165 - 130 * 0.18, 165, MUTED); lab(s, 140, 128, 'slope = 0', { anchor: 'middle', fill: PURPLE });
      word(s, 36, 20, 'residual sum of squares'); tick(s, 140, 165, '\u03b2\u2081', { hats: [0] }); lab(s, 248, 181, 'b\u2081', { anchor: 'end', size: 13 });
    },
    'units-of-measurement': function (s) {
      var p = pts(14, 6, prf, 0.9); [['wage in dollars', '3.05'], ['wage in cents', '305']].forEach(function (t, i) { var P = pane(s, i, 'educ', ''); [3, 6].forEach(function (v, k) { ln(s, P.x0 - 3, P.Y(v), P.x0, P.Y(v)); lab(s, P.x0 - 4, P.Y(v) + 2.5, (k + 1) * 10 * (i ? 100 : 1), { mono: true, size: i ? 6 : 7, anchor: 'end', fill: MUTED }); }); scat(s, p, P.X, P.Y); fitln(s, p, P.X, P.Y); word(s, P.x0 + 4, 16, t[0], { fill: i ? PURPLE : OLIVE, size: 10 }); lab(s, P.x0 + 96, 140, 'slope = ' + t[1], { anchor: 'end', size: 11, fill: i ? PURPLE : OLIVE }); });
    },
    'dummy-variable': function (s) {
      var r = rng(3), g = [[], []], m = [0, 0], X = function (d) { return 80 + 110 * d; }, i, d, y; ln(s, 30, 10, 30, 165); ln(s, 30, 165, 250, 165); lab(s, 14, 18, 'y', { size: 13 });
      for (d = 0; d < 2; d++) for (i = 0; i < 11; i++) { y = 3.6 + 2.8 * d + 1.1 * noise(r); g[d].push(y); m[d] += y / 11; dot(s, X(d) + 8 * (r() - 0.5), GY(y), 2.6, MUTED, 0.6); }
      ln(s, X(-0.3), GY(m[0] - 0.3 * (m[1] - m[0])), X(1.3), GY(m[1] + 0.3 * (m[1] - m[0])), OLIVE, 2.5); dot(s, X(0), GY(m[0]), 4.5, PURPLE); dot(s, X(1), GY(m[1]), 4.5, PURPLE);
      ln(s, X(0), GY(m[0]), X(1) + 22, GY(m[0]), MUTED, 1, '3 3'); ln(s, X(1) + 22, GY(m[0]), X(1) + 22, GY(m[1]), PURPLE, 3); lab(s, X(1) + 28, (GY(m[0]) + GY(m[1])) / 2 + 5, '\u03b2\u2081', { fill: PURPLE, size: 16, hats: [0] }); lab(s, X(0) - 12, GY(m[0]) - 8, '\u03b2\u2080', { fill: PURPLE, size: 16, hats: [0], anchor: 'end' });
      tick(s, X(0), 165, 'x = 0'); tick(s, X(1), 165, 'x = 1');
    },
    'reference-group': function (s) {
      [['A', 'B', 3.6, 6.4], ['B', 'A', 6.4, 3.6]].forEach(function (g, k) {
        var P = pane(s, k, '', 'y'), r = rng(3), m = [0, 0], X = [P.X(2.6), P.X(6.6)], d, i, y;
        for (d = 0; d < 2; d++) for (i = 0; i < 8; i++) { y = g[2 + d] + 0.8 * noise(r); m[d] += y / 8; dot(s, X[d] + 5 * (r() - 0.5), P.Y(y), 2.4, MUTED, 0.6); }
        dot(s, X[0], P.Y(m[0]), 4.2, PURPLE); dot(s, X[1], P.Y(m[1]), 4.2, OLIVE); ln(s, X[0], P.Y(m[0]), P.X(9.3), P.Y(m[0]), MUTED, 1, '3 3'); ln(s, P.X(9.3), P.Y(m[0]), P.X(9.3), P.Y(m[1]), PURPLE, 3);
        lab(s, X[0] - 12, P.Y(m[0]) + 6, '\u03b2\u2080', { fill: PURPLE, size: 13, hats: [0], anchor: 'end' });
        [0, 1].forEach(function (d) { ln(s, X[d], 150, X[d], 154); word(s, X[d], 163, g[d] + ': x = ' + d, { anchor: 'middle', size: 8, fill: d ? MUTED : PURPLE }); });
        word(s, P.x0 + 49, 14, 'reference group: ' + g[0], { anchor: 'middle', size: 9.5, fill: PURPLE }); lab(s, P.x0 + 49, 181, '\u03b2\u2081 ' + (k ? '<' : '>') + ' 0', { anchor: 'middle', size: 11, fill: PURPLE, hats: [0] });
      });
    },
    'log-transformations': function (s) {
      var r = rng(8), p = [], q = [], i, x, y, P = pane(s, 0, 'x'), Q = pane(s, 1, 'ln(x)'); for (i = 0; i < 20; i++) { x = 0.4 + 9.2 * r(); y = 4.4 + 2.2 * Math.log(x) + 0.35 * noise(r); p.push([x, y]); q.push([(Math.log(x) + 1) * 3, y]); }
      var f = ols(p); scat(s, p, P.X, P.Y); fitln(s, p, P.X, P.Y, null, null, 0.3, Math.min(10, (9.8 - f.f(0)) / f.b1)); scat(s, q, Q.X, Q.Y); fitln(s, q, Q.X, Q.Y, PURPLE);
    },
    'percent-vs-percentage-point': function (s) {
      var Y = function (v) { return 160 - 9 * v; }; hax(s, 160, 30, 230); [[70, 3.8, '3.8%'], [150, 13, '13%']].forEach(function (b) { s.appendChild(sv('rect', { x: b[0] - 18, y: Y(b[1]), width: 36, height: 160 - Y(b[1]), fill: MUTED })); lab(s, b[0], Y(b[1]) - 5, b[2], { mono: true, size: 10, anchor: 'middle' }); });
      ln(s, 88, Y(3.8), 196, Y(3.8), PURPLE, 1, '3 3'); ln(s, 168, Y(13), 196, Y(13), PURPLE, 1, '3 3'); ln(s, 192, Y(3.8), 192, Y(13), PURPLE, 2.5);
      word(s, 198, 92, '+9.2', { fill: PURPLE, size: 10 }); word(s, 198, 103, 'percentage', { fill: PURPLE }); word(s, 198, 113, 'points', { fill: PURPLE }); word(s, 198, 132, '+242', { fill: OLIVE, size: 10 }); word(s, 198, 143, 'percent', { fill: OLIVE });
    },
    'unbiasedness-of-ols': function (s) { var r = rng(12), i, a, b; axes(s); for (i = 0; i < 5; i++) { b = B1 + 0.13 * noise(r); a = B0 + (B1 - b) * 5 + 0.5 * noise(r); ln(s, GX(0.2), GY(a + b * 0.2), GX(10.3), GY(a + b * 10.3), PURPLE, 1.2); } pline(s, prf, OLIVE, 3); lab(s, GX(10.2), GY(prf(7.5)) + 50, PRF, { fill: OLIVE, anchor: 'end' }); word(s, GX(0.6), GY(prf(1.5)) - 24, 'one sample', { fill: PURPLE }); },
    'assumption-random-sampling': function (s) { var p = pts(70, 21, prf, 1.3).filter(function (q) { return q[1] > 0.4 && q[1] < 10; }); axes(s); scat(s, p, GX, GY, 2.6, MUTED, 0.3); p.filter(function (q, i) { return i % 7 === 0; }).forEach(function (q) { dot(s, GX(q[0]), GY(q[1]), 4, PURPLE); }); word(s, 248, 150, 'population', { anchor: 'end', size: 10 }); word(s, 248, 162, 'sample, n = 10', { anchor: 'end', size: 10, fill: PURPLE }); },
    'assumption-sample-variation': function (s) {
      var r = rng(5), P = pane(s, 0), Q = pane(s, 1), i, p = pts(10, 9, prf, 1); for (i = 0; i < 9; i++) dot(s, P.X(5), P.Y(2 + 6.5 * r()), 2.6, MUTED); scat(s, p, Q.X, Q.Y, 2.6); fitln(s, p, Q.X, Q.Y);
      word(s, 71, 176, 'every x the same: no line', { anchor: 'middle', fill: PURPLE }); word(s, 199, 176, 'x varies', { anchor: 'middle' });
    },
    'assumption-homoskedasticity': function (s) {
      [['homoskedastic', function () { return 0.9; }], ['heteroskedastic', function (x) { return 0.22 + 0.22 * x; }]].forEach(function (t, i) { var P = pane(s, i), p = pts(34, 14 + i, prf, t[1]); scat(s, p, P.X, P.Y, 2.2); ln(s, P.X(0.3), P.Y(prf(0.3)), P.X(10), P.Y(prf(10)), OLIVE, 2); word(s, P.x0 + 49, 176, t[0], { anchor: 'middle', size: 10, fill: i ? PURPLE : MUTED }); });
    },
    'robust-standard-errors': function (s) {
      var P = pane(s, 0), p = pts(34, 15, prf, function (x) { return 0.15 + 0.24 * x; }).filter(function (q) { return q[1] > 0.3 && q[1] < 9.8; }); scat(s, p, P.X, P.Y, 2.2); ln(s, P.X(0.3), P.Y(prf(0.3)), P.X(10), P.Y(prf(10)), OLIVE, 2.2);
      hax(s, 150, 150, 248); vdash(s, 199, 72, 150, MUTED); tick(s, 199, 150, '\u03b2\u2081', { hats: [0] }); interval(s, 72, 199, 20, OLIVE); interval(s, 112, 199, 40, PURPLE);
      word(s, 199, 60, 'usual se', { anchor: 'middle', fill: OLIVE, size: 10 }); word(s, 205, 101, 'robust se', { fill: PURPLE, size: 10 });
    },
    'sampling-variance-of-ols': function (s) { bellH(s, 130, 36, 32, 150, MUTED, 1.5); bellH(s, 130, 21, 56, 150, OLIVE); bellH(s, 130, 10, 116, 150, PURPLE, 2.5); lab(s, 146, 42, 'small Var(\u03b2\u2081)', { fill: PURPLE, size: 11, hats: [10] }); lab(s, 178, 118, 'large Var(\u03b2\u2081)', { fill: MUTED, size: 11, hats: [10] }); hax(s, 150); tick(s, 130, 150, '\u03b2\u2081'); lab(s, 244, 164, '\u03b2\u2081', { anchor: 'end', size: 13, hats: [0] }); },
    'consistency-of-ols': function (s) { var P = pane(s, 0), Q = pane(s, 1); lines20(s, P, 1.35, 4); lines20(s, Q, 0.55, 6); lab(s, 71, 176, 'n = 10', { anchor: 'middle' }); lab(s, 199, 176, 'n = 100', { anchor: 'middle' }); },
    'gauss-markov-theorem': function (s) { twoBells(s, [14, 112, PURPLE], [36, 44, MUTED], '\u03b2', 'j'); lab(s, 150, 56, 'OLS', { fill: PURPLE, upright: true }); word(s, 248, 92, 'another linear', { anchor: 'end' }); word(s, 248, 103, 'unbiased estimator', { anchor: 'end' }); },
    'irrelevant-variables': function (s) { twoBells(s, [15, 110, OLIVE], [34, 49, PURPLE], '\u03b2', 'j'); word(s, 152, 56, 'without it', { fill: OLIVE, size: 10 }); word(s, 248, 86, 'with the irrelevant', { anchor: 'end', fill: PURPLE }); word(s, 248, 97, 'variable', { anchor: 'end', fill: PURPLE }); },
    'central-limit-theorem': function (s) {
      var g = function (z) { return z <= 0 ? 0 : 2.718 * z * Math.exp(-z); }, i; curve(s, g, 0, 6, 24, 15, 150, 80, OLIVE, null, 2.5); hax(s, 150, 20, 118); word(s, 69, 170, 'population', { anchor: 'middle', size: 10 }); lab(s, 118, 162, 'y', { anchor: 'end', size: 11 });
      for (i = -4; i <= 4; i++) s.appendChild(sv('rect', { x: 199 + 10 * i - 4.5, y: 150 - 92 * phi(i * 0.62) * (1 + 0.07 * (i % 2 ? 1 : -1)), width: 9, height: 92 * phi(i * 0.62) * (1 + 0.07 * (i % 2 ? 1 : -1)), fill: CREAM, stroke: MUTED, 'stroke-width': 0.8 }));
      bellH(s, 199, 16.1, 92, 150, PURPLE, 2); hax(s, 150, 148, 250); word(s, 199, 180, 'standardized sample mean', { anchor: 'middle', size: 10 }); tick(s, 199, 150, '0', { upright: true, size: 9 }); lab(s, 250, 163, 'Z', { anchor: 'end', size: 11 }); lab(s, 215, 60, 'N(0,1)', { fill: PURPLE, size: 11 }); arrow(s, 122, 95, 146, 95);
    },
    'sampling-distribution-of-ols': function (s) { shade(s, -2, 2, 130, 30, 100, 150); bellH(s, 130, 30, 100, 150); hax(s, 150); tick(s, 130, 150, '\u03b2\u2081'); tick(s, 70, 150, '\u22122 sd', { size: 10 }); tick(s, 190, 150, '+2 sd', { size: 10 }); word(s, 130, 118, 'about 95%', { anchor: 'middle', fill: PURPLE, size: 11 }); lab(s, 244, 178, '\u03b2\u2081', { anchor: 'end', size: 13, hats: [0] }); },
    'standard-error': function (s) {
      var y = 150 - 100 * phi(1); bellH(s, 130, 34, 100, 150); hax(s, 150); vdash(s, 130, 50, 150, MUTED); arrow(s, 132, y, 163, y, PURPLE); arrow(s, 162, y, 131, y, PURPLE);
      lab(s, 178, y - 36, 'sd(\u03b2\u2081)', { fill: PURPLE, size: 13, hats: [3] }); word(s, 178, y - 23, 'estimated by', {}); lab(s, 178, y - 8, 'se(\u03b2\u2081)', { fill: OLIVE, size: 13, hats: [3] }); tick(s, 130, 150, '\u03b2\u2081'); lab(s, 244, 164, '\u03b2\u2081', { anchor: 'end', size: 13, hats: [0] });
    },
    't-distribution': function (s) { curve(s, tdens(2), -4.1, 4.1, 130, 26, 150, 100 * 0.886, PURPLE, null, 2.5); curve(s, phi, -4.1, 4.1, 130, 26, 150, 100, OLIVE, null, 2); hax(s, 150); tick(s, 130, 150, '0', { upright: true, size: 10 }); word(s, 150, 52, 'standard normal', { fill: OLIVE, size: 10 }); word(s, 22, 112, 't, 2 degrees', { fill: PURPLE }); word(s, 22, 122, 'of freedom', { fill: PURPLE }); },
    'hypothesis-testing': function (s) { var Z = testBase(s, 1.96); tick(s, Z(-1.96), 150, '\u2212c'); tick(s, Z(1.96), 150, 'c'); tick(s, Z(0), 150, '0', { upright: true, size: 10 }); lab(s, Z(-2.5), 128, '\u03b1/2', { anchor: 'middle', fill: PURPLE }); lab(s, Z(2.5) + 6, 128, '\u03b1/2', { anchor: 'middle', fill: PURPLE }); dot(s, Z(2.45), 150, 4.5, PURPLE); word(s, Z(2.45), 181, 'observed t', { anchor: 'middle', fill: PURPLE, size: 10 }); },
    'null-hypothesis': function (s) { var Z = testBase(s); tick(s, Z(0), 150, '0', { upright: true, size: 10 }); word(s, Z(0.95), 46, 'distribution of t', { fill: PURPLE, size: 10 }); word(s, Z(0.95), 58, 'if H\u2080 is true', { fill: PURPLE, size: 10 }); },
    'alternative-hypothesis': function (s) {
      var y = 104, t; ln(s, 26, y, 122, y, PURPLE, 4); ln(s, 138, y, 234, y, PURPLE, 4); arrow(s, 30, y, 20, y, PURPLE); arrow(s, 230, y, 240, y, PURPLE);
      s.appendChild(sv('circle', { cx: 130, cy: y, r: 5.5, fill: '#fff', stroke: OLIVE, 'stroke-width': 2 })); lab(s, 130, y + 22, 'a', { anchor: 'middle', size: 12 }); sub(lab(s, 246, y + 22, '\u03b2', { anchor: 'end', size: 13 }), 'j');
      t = lab(s, 130, y - 44, 'H\u2080: \u03b2', { anchor: 'middle', size: 13, fill: OLIVE }); sub(t, 'j'); more(t, ' = a'); ln(s, 130, y - 38, 130, y - 9, OLIVE, 1, '3 3');
      [72, 188].forEach(function (x) { t = lab(s, x, y - 14, 'H\u2081: \u03b2', { anchor: 'middle', size: 13, fill: PURPLE }); sub(t, 'j'); more(t, ' \u2260 a'); });
    },
    't-statistic': function (s) { var Z = testBase(s); tick(s, Z(0), 150, '0', { upright: true, size: 10 }); arrow(s, Z(0) + 2, 172, Z(2.1) - 1, 172, PURPLE); dot(s, Z(2.1), 150, 4.5, PURPLE); word(s, Z(2.1) + 2, 126, 'observed t', { fill: PURPLE, size: 10 }); word(s, Z(1.05), 184, 'standard errors from zero', { anchor: 'middle', fill: PURPLE }); },
    'critical-value': function (s) { var Z = testBase(s, 1.96); tick(s, Z(-1.96), 150, '\u2212c'); tick(s, Z(1.96), 150, 'c'); lab(s, Z(-2.5), 128, '\u03b1/2', { anchor: 'middle', fill: PURPLE }); lab(s, Z(2.5) + 6, 128, '\u03b1/2', { anchor: 'middle', fill: PURPLE }); [['\u03b1 = 10%', '1.65'], ['\u03b1 = 5%', '1.96'], ['\u03b1 = 1%', '2.58']].forEach(function (r, i) { lab(s, 164, 28 + 12 * i, r[0], { mono: true, size: 8.5, fill: MUTED }); lab(s, 208, 28 + 12 * i, 'c = ' + r[1], { mono: true, size: 8.5, fill: PURPLE }); }); },
    'rejection-rule': function (s) {
      var Z = testBase(s); ln(s, 20, 150, Z(-1.96), 150, PURPLE, 4); ln(s, Z(1.96), 150, 240, 150, PURPLE, 4); tick(s, Z(-1.96), 150, '\u2212c'); tick(s, Z(1.96), 150, 'c');
      word(s, 44, 180, 'reject', { anchor: 'middle', fill: PURPLE, size: 10 }); word(s, 216, 180, 'reject', { anchor: 'middle', fill: PURPLE, size: 10 }); word(s, 130, 180, 'do not reject', { anchor: 'middle', size: 10 }); dot(s, Z(0.8), 141, 4, OLIVE); lab(s, Z(0.8) + 7, 145, 't', { size: 12, fill: OLIVE }); dot(s, Z(2.5), 140, 4, PURPLE); lab(s, Z(2.5) + 7, 137, 't', { size: 12, fill: PURPLE });
    },
    'p-value': function (s) { var Z = testBase(s, 1.5); tick(s, Z(-1.5), 150, '\u2212|t|'); tick(s, Z(1.5), 150, '|t|'); lab(s, Z(-2.25), 122, 'p/2', { anchor: 'middle', fill: PURPLE }); lab(s, Z(2.25), 122, 'p/2', { anchor: 'middle', fill: PURPLE }); },
    'confidence-interval': function (s) {
      var ALERT = '#471100', t; hax(s, 162); vdash(s, 130, 16, 162, MUTED); sub(tick(s, 130, 162, '\u03b2', { size: 12 }), 'j');
      [[-14, 40], [22, 46], [-30, 38], [6, 42], [66, 44], [-20, 40]].forEach(function (v, i) { interval(s, 30 + 23 * i, 130 + v[0], v[1], Math.abs(v[0]) > v[1] ? ALERT : PURPLE); });   // six samples; the fifth misses
      t = lab(s, 166, 22, '\u03b2', { fill: PURPLE, size: 11, hats: [0, 10] }); sub(t, 'j'); more(t, ' \u00b1 c\u00b7se(\u03b2'); sub(t, 'j'); more(t, ')');
    },
    'statistical-vs-economic-significance': function (s) {
      var ci = function (y, m, h, c) { ln(s, m - h, y, m + h, y, c, 2.5); ln(s, m - h, y - 5, m - h, y + 5, c, 2.5); ln(s, m + h, y - 5, m + h, y + 5, c, 2.5); dot(s, m, y, 4.5, c); };
      hax(s, 150, 20, 250); ln(s, 62, 24, 62, 150, MUTED, 1.2, '4 3'); tick(s, 62, 150, '0', { upright: true, size: 10 }); ci(62, 78, 9, PURPLE); ci(112, 154, 96, OLIVE);
      word(s, 96, 58, 'small effect,', { fill: PURPLE }); word(s, 96, 69, 'statistically significant', { fill: PURPLE }); word(s, 154, 128, 'large effect, not statistically significant', { anchor: 'middle', fill: OLIVE }); lab(s, 248, 164, '\u03b2', { anchor: 'end', size: 13, hats: [0] });
    },
    'testing-equality-of-two-coefficients': function (s) { bellH(s, 130, 32, 100, 150); hax(s, 150); vdash(s, 130, 46, 150, MUTED); tick(s, 130, 150, '0', { upright: true, size: 10 }); dot(s, 130 + 32 * 1.4, 150, 4.5, PURPLE); lab(s, 244, 180, '\u03b2\u2081 \u2212 \u03b2\u2082', { anchor: 'end', size: 13, hats: [0, 5] }); word(s, 130 + 32 * 1.4, 170, 'estimate', { anchor: 'middle', fill: PURPLE }); },
    'assumption-linear-in-parameters': function (s) {
      var P = pane(s, 0), Q = pane(s, 1), ALERT = '#471100';
      function path(X, Y, f, a, b, stroke) { var d = '', i, x; for (i = 0; i <= 50; i++) { x = a + (b - a) * i / 50; d += (i ? ' L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } s.appendChild(sv('path', { d: d, fill: 'none', stroke: stroke, 'stroke-width': 2.4 })); }
      path(P.X, P.Y, function (x) { return 1 + 0.55 * x; }, 0.3, 10, OLIVE); path(P.X, P.Y, function (x) { return 3.2 + 2.6 * Math.log(x); }, 0.35, 10, PURPLE);
      lab(s, P.X(4.6), P.Y(2.2), '\u03b2\u2080 + \u03b2\u2081x', { size: 10, fill: OLIVE }); lab(s, P.X(2.3), P.Y(8.9), '\u03b2\u2080 + \u03b2\u2081ln(x)', { size: 10, fill: PURPLE });
      path(Q.X, Q.Y, function (x) { return 1 / (0.11 + 0.09 * x); }, 0.3, 10, ALERT); lab(s, Q.X(3.4), Q.Y(5.6), '1/(\u03b2\u2080 + \u03b2\u2081x)', { size: 10, fill: ALERT });
      word(s, P.x0 + 49, 178, 'linear in parameters', { anchor: 'middle', size: 9.5, fill: PURPLE }); word(s, Q.x0 + 49, 178, 'not linear in parameters', { anchor: 'middle', size: 9.5, fill: ALERT });
    },
    'method-of-moments': function (s) {
      var cx = 84, sd = 24, h = 92, base = 150, ym = base - h * Math.exp(-0.5);
      bellH(s, cx, sd, h, base, MUTED, 2.2); hax(s, base, 14, 154); vdash(s, cx, base - h, base, PURPLE); tick(s, cx, base, '\u03bc', { fill: PURPLE, size: 12 });
      arrow(s, cx + 2, ym, cx + sd - 1, ym, OLIVE); arrow(s, cx + sd - 2, ym, cx + 1, ym, OLIVE); lab(s, cx + sd / 2, ym - 5, '\u03c3', { fill: OLIVE, size: 12, anchor: 'middle' }); lab(s, 150, 164, 'y', { size: 11, anchor: 'end' });
      word(s, 166, 30, 'population', { size: 9 }); word(s, 250, 30, 'sample', { size: 9, anchor: 'end' });
      [['first moment', 'E(y) = \u03bc', '\u0233', PURPLE, 44], ['second moment', 'Var(y) = \u03c3\u00b2', 's\u00b2', OLIVE, 92]].forEach(function (v) {
        word(s, 166, v[4], v[0], { size: 9, fill: v[3] }); lab(s, 166, v[4] + 16, v[1], { size: 11, fill: v[3] }); arrow(s, 224, v[4] + 12, 236, v[4] + 12, v[3]); lab(s, 250, v[4] + 16, v[2], { size: 13, fill: v[3], anchor: 'end' });
      });
    },
    'mean-independence': function (s) {
      [['independent', '', 0], ['mean independent,', 'not independent', 1], ['not mean', 'independent', 2]].forEach(function (v, k) {
        var x0 = 16 + 83 * k, r = rng(4 + k), X = function (t) { return x0 + 6.6 * t; }, Y = function (u) { return 92 - 12 * u; }, m = function (t) { return v[2] === 2 ? 0.55 * (t - 5) : 0; }, b, i, x, e, pts, avg;
        ln(s, x0, 34, x0, 150); ln(s, x0, 150, x0 + 70, 150); lab(s, x0 + 70, 161, 'x', { size: 10, anchor: 'end' }); lab(s, x0 + 4, 42, 'u', { size: 10 });
        for (b = 0; b < 5; b++) {                                   // five slices of x, each centred on its mean so the line visibly runs through the middle of the points
          pts = []; avg = 0;
          for (i = 0; i < 9; i++) { x = 0.6 + 1.84 * (b + r()); e = (v[2] === 1 ? 0.04 + 0.3 * x : 0.8) * noise(r); pts.push([x, e]); avg += e / 9; }
          pts.forEach(function (q) { var u = m(q[0]) + q[1] - avg; if (Y(u) > 38 && Y(u) < 146) dot(s, X(q[0]), Y(u), 2, MUTED, 0.7); });
        }
        ln(s, X(0.3), Y(m(0.3)), X(10.2), Y(m(10.2)), PURPLE, 2.6);
        word(s, x0 + 35, 173, v[0], { anchor: 'middle', size: 9, fill: v[2] === 2 ? '#471100' : PURPLE }); if (v[1]) word(s, x0 + 35, 184, v[1], { anchor: 'middle', size: 9, fill: v[2] === 2 ? '#471100' : PURPLE });
      });
      ln(s, 60, 15, 78, 15, PURPLE, 2.6); word(s, 84, 18, 'mean of u at each value of x', { fill: PURPLE, size: 10 });
    },
    'sample-variance': function (s) {
      var cx = 130, sx = 21, base = 150, h = 120;
      [[0, 1, OLIVE, 2.2], [0, 0.2, PURPLE, 2.6]].forEach(function (v) {
        var sd = Math.sqrt(v[1]); curve(s, function (z) { return Math.exp(-(z - v[0]) * (z - v[0]) / (2 * v[1])) / Math.sqrt(2 * Math.PI * v[1]); }, Math.max(-5, v[0] - 4.5 * sd), Math.min(5, v[0] + 4.5 * sd), cx, sx, base, h, v[2], null, v[3]);
      });
      hax(s, base, 20, 240); [-4, -2, 0, 2, 4].forEach(function (t) { tick(s, cx + sx * t, base, (t < 0 ? '\u2212' : '') + Math.abs(t), { upright: true, size: 8 }); }); lab(s, 246, 166, 'y', { size: 12, anchor: 'end' });
      [[0, '0.2', PURPLE], [0, '1.0', OLIVE]].forEach(function (v, i) {
        var y = 28 + 15 * i, t = '\u03bc = ' + v[0] + ', \u03c3\u00b2 = ' + v[1];
        ln(s, 158, y - 3, 172, y - 3, v[2], 2.6); lab(s, 177, y, t, { size: 10, hats: [0, t.indexOf('\u03c3')] });
      });
    },
    'joint-distribution': function (s) {
      s.appendChild(sv('rect', { x: 34, y: 40 + 17 * 3, width: 192, height: 17, fill: LILAC, 'fill-opacity': 0.75 }));
      table(s, 34, 40, ['', 'y = 0', 'y = 1', 'f(x)'], [['x = 0', '0.30', '0.10', '0.40'], ['x = 1', '0.20', '0.40', '0.60'], ['f(y)', '0.50', '0.50', '1']], { hl: [3], cw: 48 });
      lab(s, 130, 28, 'f(x, y)', { anchor: 'middle', size: 13 }); word(s, 130, 132, 'marginal distributions', { anchor: 'middle', fill: PURPLE, size: 10 });
    },
    'experimental-data': function (s) {
      var r = rng(11), X = [84, 176], m = [0, 0], g, i, y, base = [4.2, 6.6];
      ln(s, 40, 22, 40, 150); ln(s, 40, 150, 236, 150); lab(s, 35, 30, 'y', { size: 11, anchor: 'end' });
      for (g = 0; g < 2; g++) for (i = 0; i < 10; i++) { y = base[g] + 1.1 * noise(r); m[g] += y / 10; dot(s, X[g] + 22 * (r() - 0.5), 150 - 13 * y, 3, i % 2 ? OLIVE : '#CF9FD1', 0.85); }
      [0, 1].forEach(function (g) { ln(s, X[g] - 20, 150 - 13 * m[g], X[g] + 20, 150 - 13 * m[g], PURPLE, 2.5); ln(s, X[g], 150, X[g], 154); word(s, X[g], 164, g ? 'treatment group' : 'control group', { anchor: 'middle' }); });
      ln(s, X[0] + 20, 150 - 13 * m[0], 222, 150 - 13 * m[0], MUTED, 1, '3 3'); ln(s, X[1] + 20, 150 - 13 * m[1], 222, 150 - 13 * m[1], MUTED, 1, '3 3'); ln(s, 222, 150 - 13 * m[0], 222, 150 - 13 * m[1], PURPLE, 3);
      word(s, 218, 150 - 13 * (m[0] + m[1]) / 2 + 3, 'effect', { anchor: 'end', fill: PURPLE, size: 10 }); word(s, 130, 16, 'assigned at random', { anchor: 'middle', size: 10 });
    },
    'significance-level': function (s) {
      [[70, 1.645, '\u03b1 = 10%'], [190, 2.576, '\u03b1 = 1%']].forEach(function (v) {
        var cx = v[0], c = v[1], sd = 17, h = 86, base = 140;
        shade(s, -3.2, -c, cx, sd, h, base); shade(s, c, 3.2, cx, sd, h, base); bellH(s, cx, sd, h, base); hax(s, base, cx - 58, cx + 58);
        tick(s, cx - sd * c, base, '\u2212c', { size: 10 }); tick(s, cx + sd * c, base, 'c', { size: 10 }); lab(s, cx, 34, v[2], { anchor: 'middle', fill: PURPLE, size: 12 });
      });
      word(s, 130, 178, 'shaded area = \u03b1', { anchor: 'middle', fill: PURPLE, size: 10 });
    },
    'statistical-significance': function (s) {
      [0, 2].forEach(function (i) { s.appendChild(sv('rect', { x: 20, y: 44 + 17 * (i + 1), width: 220, height: 17, fill: LILAC, 'fill-opacity': 0.75 })); });
      table(s, 20, 44, ['', 'coef.', 'se', 't', 'p'], [['x\u2081', '0.84', '0.21', '4.00', '0.000'], ['x\u2082', '0.10', '0.12', '0.83', '0.407'], ['x\u2083', '\u22120.45', '0.20', '\u22122.25', '0.025']], { cw: 44 });
      s.appendChild(sv('rect', { x: 46, y: 133, width: 10, height: 10, fill: LILAC, 'fill-opacity': 0.75 })); word(s, 62, 142, 'p < 0.05: significant at the 5% level', { fill: PURPLE, size: 9.5 });
    },
    'error-variance': function (s) {
      [[0.45, 'small \u03c3\u00b2', 5], [1.7, 'large \u03c3\u00b2', 9]].forEach(function (v, i) {
        var P = pane(s, i), p = pts(30, v[2], prf, v[0]).filter(function (q) { return q[1] > 0.3 && q[1] < 9.8; });
        scat(s, p, P.X, P.Y, 2.3); ln(s, P.X(0.3), P.Y(prf(0.3)), P.X(10), P.Y(prf(10)), OLIVE, 2.2); lab(s, P.x0 + 8, 30, v[1], { fill: PURPLE, size: 12 });
      });
    },
    'degrees-of-freedom': function (s) {
      var n = 12, k1 = 3, w = 16, x0 = 24, y = 78, i, xa = x0 + k1 * (w + 2) - 2, xb = x0 + n * (w + 2) - 2;
      for (i = 0; i < n; i++) s.appendChild(sv('rect', { x: x0 + i * (w + 2), y: y, width: w, height: w, rx: 2, fill: i < k1 ? PURPLE : '#fff', stroke: i < k1 ? PURPLE : OLIVE, 'stroke-width': 1.5 }));
      ln(s, x0, y - 10, xb, y - 10, MUTED, 1); ln(s, x0, y - 14, x0, y - 6, MUTED, 1); ln(s, xb, y - 14, xb, y - 6, MUTED, 1); lab(s, (x0 + xb) / 2, y - 18, 'n', { anchor: 'middle', size: 13 }); word(s, (x0 + xb) / 2 + 10, y - 18, 'observations', { size: 10 });
      ln(s, x0, y + w + 10, xa, y + w + 10, PURPLE, 1.5); lab(s, (x0 + xa) / 2, y + w + 26, 'k + 1', { anchor: 'middle', size: 12, fill: PURPLE }); word(s, (x0 + xa) / 2, y + w + 40, 'parameters', { anchor: 'middle', fill: PURPLE });
      ln(s, xa + 4, y + w + 10, xb, y + w + 10, OLIVE, 1.5); lab(s, (xa + 4 + xb) / 2, y + w + 26, 'n \u2212 k \u2212 1', { anchor: 'middle', size: 12 }); word(s, (xa + 4 + xb) / 2, y + w + 40, 'degrees of freedom', { anchor: 'middle' });
    },
    'restricted-and-unrestricted-models': function (s) {
      var base = 150, hu = 66, hr = 100;
      ln(s, 40, 22, 40, base); ln(s, 40, base, 236, base); word(s, 46, 24, 'residual sum of squares', { size: 9.5 });
      s.appendChild(sv('rect', { x: 70, y: base - hu, width: 44, height: hu, fill: OLIVE, 'fill-opacity': 0.85 })); s.appendChild(sv('rect', { x: 152, y: base - hr, width: 44, height: hr, fill: MUTED, 'fill-opacity': 0.85 }));
      ln(s, 114, base - hu, 216, base - hu, MUTED, 1, '3 3'); ln(s, 196, base - hr, 216, base - hr, MUTED, 1, '3 3'); ln(s, 216, base - hu, 216, base - hr, PURPLE, 3); word(s, 222, base - (hu + hr) / 2 + 3, 'increase', { fill: PURPLE, size: 9.5 });
      word(s, 92, 163, 'unrestricted', { anchor: 'middle' }); word(s, 174, 163, 'restricted', { anchor: 'middle' });
    },
    'joint-hypotheses': function (s) {
      var cx = 142, cy = 100, t;
      s.appendChild(sv('rect', { x: 30, y: 30, width: 176, height: 140, fill: LILAC, 'fill-opacity': 0.45 }));
      ln(s, 30, cy, 206, cy); ln(s, cx, 30, cx, 170); lab(s, 210, cy + 4, '\u03b2\u2083', { size: 13 }); lab(s, cx, 24, '\u03b2\u2084', { size: 13, anchor: 'middle' });
      s.appendChild(sv('circle', { cx: cx, cy: cy, r: 5.5, fill: '#fff', stroke: OLIVE, 'stroke-width': 2.5 }));
      lab(s, cx - 10, cy + 22, 'H\u2080: \u03b2\u2083 = 0, \u03b2\u2084 = 0', { size: 11, fill: OLIVE, anchor: 'end' }); lab(s, 38, 52, 'H\u2081: H\u2080 is not true', { size: 11, fill: PURPLE });
    },
    'f-test': function (s) {
      var f = function (z) { return z <= 0 ? 0 : 1.9 * Math.pow(z, 1.2) * Math.exp(-1.5 * z); }; curve(s, f, 2.6, 5.4, 30, 40, 150, 150, null, LILAC); curve(s, f, 0, 5.4, 30, 40, 150, 150, OLIVE, null, 2.5); ln(s, 30, 20, 30, 150); ln(s, 30, 150, 250, 150);
      tick(s, 30 + 40 * 2.6, 150, 'c'); tick(s, 30, 150, '0', { upright: true, size: 10 }); lab(s, 248, 164, 'F', { anchor: 'end', size: 13 }); word(s, 190, 124, 'reject', { anchor: 'middle', fill: PURPLE, size: 10 });
    },
    'multiple-linear-regression-model': function (s) {
      var o = [58, 150], P = function (a, b, y) { return [o[0] + 12 * a + 6 * b, o[1] - 6 * b - 7.5 * y]; }, pl = function (a, b) { return 3 + 0.35 * a + 0.3 * b; }, c = [[0.5, 0.5], [9.5, 0.5], [9.5, 9.5], [0.5, 9.5]].map(function (q) { return P(q[0], q[1], pl(q[0], q[1])); }), r = rng(4), i, a, b, e, t, u;
      ln(s, o[0], o[1], o[0], 14); ln(s, o[0], o[1], P(11, 0, 0)[0], P(11, 0, 0)[1]); ln(s, o[0], o[1], P(0, 11, 0)[0], P(0, 11, 0)[1]); lab(s, o[0] - 12, 22, 'y', { size: 13 }); lab(s, P(11, 0, 0)[0] - 4, o[1] + 15, 'x\u2081', { size: 13 }); lab(s, 90, 140, 'x\u2082', { size: 13 }); lab(s, 66, 26, 'y = \u03b2\u2080 + \u03b2\u2081x\u2081 + \u03b2\u2082x\u2082', { size: 10, fill: PURPLE, hats: [0, 4, 9, 16] });
      s.appendChild(sv('path', { d: 'M' + c.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z', fill: LILAC, 'fill-opacity': 0.6, stroke: PURPLE, 'stroke-width': 1.2 }));
      for (i = 0; i < 9; i++) { a = 1.5 + 7 * r(); b = 1.5 + 7 * r(); e = (i % 2 ? 1 : -1) * (0.9 + 1.3 * r()); t = P(a, b, pl(a, b)); u = P(a, b, pl(a, b) + e); ln(s, t[0], t[1], u[0], u[1], MUTED, 1, e < 0 ? '2 2' : null); dot(s, u[0], u[1], 3, e < 0 ? MUTED : OLIVE, e < 0 ? 0.55 : null); }
    },
    'ceteris-paribus-interpretation': function (s) {
      axes(s, 'x\u2081'); [[4.2, 'x\u2082 low'], [6.6, 'x\u2082 middle'], [9, 'x\u2082 high']].forEach(function (t) { var f = function (x) { return t[0] - 0.42 * x; }; ln(s, GX(0.4), GY(f(0.4)), GX(8), GY(f(8)), OLIVE, 2.2); lab(s, GX(8) + 5, GY(f(8)) + 4, t[1], { size: 10, fill: MUTED }); });
      ln(s, GX(3), GY(6.6 - 0.42 * 3), GX(6), GY(6.6 - 0.42 * 3), MUTED, 1.2, '3 3'); lab(s, GX(4.5), GY(6.6 - 0.42 * 3) - 4, '+1', { upright: true, size: 10, anchor: 'middle', fill: MUTED }); ln(s, GX(6), GY(6.6 - 0.42 * 3), GX(6), GY(6.6 - 0.42 * 6), PURPLE, 3); lab(s, GX(6) + 6, GY(6.6 - 0.42 * 4.2), '\u03b2\u2081', { fill: PURPLE, size: 16 });
    },
    'frisch-waugh-theorem': function (s) {
      var P = pane(s, 0, 'x\u2082', 'x\u2081'), p = pts(13, 10, function (x) { return 1.5 + 0.65 * x; }, 1.1), f = ols(p), Q = pane(s, 1, 'r\u2081', 'y'), q = p.map(function (v, i) { var e = v[1] - f.f(v[0]); return [5 + 1.7 * e, 5 + 1.5 * e + 0.8 * Math.sin(i * 2.1)]; });
      p.forEach(function (v) { ln(s, P.X(v[0]), P.Y(v[1]), P.X(v[0]), P.Y(f.f(v[0])), PURPLE, 1.5); }); fitln(s, p, P.X, P.Y); scat(s, p, P.X, P.Y, 2.6, OLIVE); lab(s, 71, 176, 'residuals r\u2081', { anchor: 'middle', fill: PURPLE, size: 11, hats: [10] });
      ln(s, Q.X(5), 24, Q.X(5), 150, MUTED, 1, '3 3'); tick(s, Q.X(5), 150, '0', { upright: true, size: 9 }); scat(s, q, Q.X, Q.Y, 2.6, OLIVE); fitln(s, q, Q.X, Q.Y, PURPLE, 2.2, 1.5, 8.5); lab(s, 199, 176, 'slope = \u03b2\u2081', { anchor: 'middle', fill: PURPLE, size: 11, hats: [8] }); Q.x0 && Array.prototype.forEach.call(s.querySelectorAll('text'), function (t) { if (t.textContent === 'r\u2081') t.setAttribute('data-hats', '0'); });
    },
    'assumption-no-perfect-collinearity': function (s) {
      var P = pane(s, 0, 'x\u2081', 'x\u2082'), Q = pane(s, 1, 'x\u2081', 'x\u2082'), i; for (i = 0; i < 10; i++) dot(s, P.X(1 + 0.85 * i), P.Y(1.6 + 0.7 * i), 2.6, PURPLE); scat(s, pts(22, 6, function (x) { return 1.3 + 0.7 * x; }, 1.1), Q.X, Q.Y, 2.6);
      word(s, 71, 176, 'exactly on a line: ruled out', { anchor: 'middle', fill: PURPLE }); word(s, 199, 176, 'correlated: allowed', { anchor: 'middle' });
    },
    'omitted-variable-bias': function (s) {
      var r = rng(2), all = [], k, i, x, y; axes(s, 'x\u2081'); for (k = 0; k < 3; k++) { ln(s, GX(0.6 + 2.2 * k), GY(1.6 + 2.2 * k + 0.3 * (0.6 + 2.2 * k)), GX(5 + 2.2 * k), GY(1.6 + 2.2 * k + 0.3 * (5 + 2.2 * k)), OLIVE, 1.6); for (i = 0; i < 7; i++) { x = 1.4 + 2.2 * k + 2.6 * r(); y = 1.6 + 2.2 * k + 0.3 * x + 0.25 * noise(r); all.push([x, y]); dot(s, GX(x), GY(y), 2.4, MUTED, 0.7); } }
      fitln(s, all, GX, GY, PURPLE, 2.5, 1.2, 8.8); word(s, 36, 22, 'slope when x\u2082 is left out', { fill: PURPLE, size: 10 }); word(s, 248, 150, 'true slope, at each level of x\u2082', { anchor: 'end', fill: OLIVE, size: 10 });
    },
    'over-controlling': function (s) {
      var box = function (x, t, c) { s.appendChild(sv('rect', { x: x, y: 70, width: 68, height: 40, rx: 6, fill: c ? LILAC : '#FFFFFF', 'fill-opacity': c ? 0.6 : 1, stroke: c ? PURPLE : OLIVE, 'stroke-width': 1.5 })); word(s, x + 34, 87, t[0], { anchor: 'middle', fill: INK }); word(s, x + 34, 99, t[1], { anchor: 'middle', fill: INK }); };
      box(8, ['days to', 'lockdown']); box(96, ['share', 'leaving home'], 1); box(184, ['Covid', 'cases']); arrow(s, 78, 90, 94, 90, OLIVE); arrow(s, 166, 90, 182, 90, OLIVE); lab(s, 42, 62, 'x\u2081', { anchor: 'middle' }); lab(s, 130, 62, 'x\u2082', { anchor: 'middle', fill: PURPLE }); lab(s, 218, 62, 'y', { anchor: 'middle' }); word(s, 130, 128, 'do not control for this', { anchor: 'middle', fill: PURPLE, size: 10 });
    },
    'fixed-effects': function (s) {
      var r = rng(6), k, i, x; axes(s); for (k = 0; k < 3; k++) { ln(s, GX(0.6 + 2 * k), GY(1.2 + 2.4 * k + 0.35 * (0.6 + 2 * k)), GX(5.4 + 2 * k), GY(1.2 + 2.4 * k + 0.35 * (5.4 + 2 * k)), [OLIVE, PURPLE, MUTED][k], 2.2); for (i = 0; i < 5; i++) { x = 1.2 + 2 * k + 3.4 * r(); dot(s, GX(x), GY(1.2 + 2.4 * k + 0.35 * x + 0.28 * noise(r)), 2.6, [OLIVE, PURPLE, MUTED][k]); } }
      word(s, 248, 150, 'one intercept per group,', { anchor: 'end', size: 10 }); word(s, 248, 162, 'one common slope', { anchor: 'end', size: 10 });
    },
    'interaction-term': function (s) { var a = function (x) { return 1.6 + 0.3 * x; }, b = function (x) { return 2 + 0.72 * x; }; axes(s, 'x\u2081'); pline(s, a, OLIVE, 2.5); pline(s, b, PURPLE, 2.5); lab(s, 246, GY(a(10)) + 18, 'x\u2082 = 0', { anchor: 'end', fill: OLIVE }); lab(s, 200, GY(b(8)) - 12, 'x\u2082 = 1', { anchor: 'end', fill: PURPLE }); },
    'quadratic-term': function (s) {
      var q = function (x) { return 2 + 1.9 * x - 0.16 * x * x; }, p = pts(26, 9, q, 0.55), xs = 1.9 / 0.32; ln(s, 30, 10, 30, 165); ln(s, 30, 165, 250, 165); lab(s, 240, 182, 'x', { size: 13 }); lab(s, 14, 18, 'y', { size: 13 }); scat(s, p, GX, function (v) { return 165 - 15 * v; }, 2.6);
      curve(s, function (z) { return q(z); }, 0.3, 10.2, 30, 21, 165, 15, PURPLE, null, 2.5); vdash(s, GX(xs), 165 - 15 * q(xs), 165, MUTED); dot(s, GX(xs), 165 - 15 * q(xs), 4.5, PURPLE); tick(s, GX(xs), 165, 'x*');
    }
  };
  Object.keys(G2).forEach(function (id) { GRAPHS[id] = function (g) { var s = g0((g && g.alt) || ''); G2[id](s); return s; }; });

  /* ---------- concept page ---------- */
  function concept(data, id) {
    var c = data.byId[id];
    if (!c) { app.appendChild(el('p', { text: 'Concept not found.' })); return; }
    app.innerHTML = '';
    var h = el('h1', { text: c.name });
    if (c.symbol) { var s = el('span', { class: 'ef-sym', text: ' $' + c.symbol + '$' }); h.appendChild(s); }
    app.appendChild(h);
    var w = c.wooldridge;
    app.appendChild(el('div', { class: 'ef-meta' }, [
      el('span', { class: 'ef-chip', text: 'Week ' + c.week }),
      el('span', { class: 'ef-chip', text: 'Wooldridge ' + chapterLabel(w).toLowerCase() + ', section ' + w.section + ', p. ' + w.page }),
      el('span', { class: 'ef-chip', text: cap(c.centrality) }),
      c.draft ? el('span', { class: 'ef-chip draft', text: 'Draft definition' }) : null
    ]));

    // In words: the definition is revealed only after an attempt
    var ta = el('textarea', { 'aria-label': 'Your definition of ' + c.name, placeholder: 'Define it in your own words' });
    var hidden = el('div', { class: 'ef-hidden', text: 'Hidden until an attempt is submitted', role: 'status' });
    var btn = el('button', { class: 'ef-btn', type: 'button', text: 'Reveal the definition' });
    var words = el('section', { class: 'ef-card' }, [el('div', { class: 'ef-label', text: 'In words' }), el('h2', { text: 'Define \u201c' + c.name + '\u201d in your own words.' }), ta, btn, hidden]);
    btn.addEventListener('click', function () {
      if (!ta.value.trim()) {
        hidden.className = 'ef-hidden alert';
        hidden.textContent = 'Write an attempt first. Anything counts, but the box cannot be empty.';
        ta.focus();
        return;
      }
      var def = el('div', { class: 'ef-def', text: c.definition });
      math(def);
      hidden.replaceWith(def);
      btn.remove();
      ta.readOnly = true;
    });

    var fbox = el('div', { class: 'ef-formula' }), extra = c.page || {};
    if (extra.formula_card && extra.formula_card.kind === 'variable') fbox.appendChild(variableCard(extra.formula_card));
    else if (extra.formula_card && extra.formula_card.kind === 'latex') fbox.appendChild(tex(extra.formula_card.latex, true));
    else if (c.formula.length) c.formula.forEach(function (l) { fbox.appendChild(tex(l, true)); });
    else fbox.appendChild(el('p', { class: 'ef-note', text: 'This concept has no formula.' }));
    var formula = el('section', { class: 'ef-card' }, [el('div', { class: 'ef-label', text: 'As a formula' }), fbox]);
    if (c.formula_note) { var n = el('p', { class: 'ef-note', text: c.formula_note }); math(n); formula.appendChild(n); }

    var graph = el('section', { class: 'ef-card' }, [el('div', { class: 'ef-label', text: 'On the graph' })]);
    var gd = extra.graph || c.graph, gsvg = null;
    if (gd) gsvg = gd.type === 'axis-highlight' ? axisGraph(gd) : gd.type === 'error-gap' ? errorGapGraph() : GRAPHS[gd.type] ? GRAPHS[gd.type](gd) : null;
    if (gsvg) {
      gsvg.setAttribute('class', 'ef-graph'); graph.appendChild(gsvg);
      if (gd.caption) graph.appendChild(el('p', { class: 'ef-note', text: gd.caption }));
    } else graph.appendChild(el('p', { class: 'ef-note', text: 'Graph to come.' }));
    app.appendChild(el('div', { class: 'ef-cards' }, [words, formula, graph]));
    if (gsvg) hats(gsvg);

    if (c.in_context) {
      var ic = el('section', { class: 'ef-section' }, [el('div', { class: 'ef-label', text: 'In context' })]);
      c.in_context.split(/\n+/).forEach(function (par) { var p = el('p', { text: par }); math(p); ic.appendChild(p); });
      app.appendChild(ic);
    }

    var sec = el('section', { class: 'ef-section' }, [el('h2', { text: 'Where we use it' })]);
    var g = groups(data, id), any = false;
    TYPES.forEach(function (t) {
      if (!g[t[0]].length) return;
      any = true;
      sec.appendChild(el('div', { class: 'ef-group' }, [el('div', { class: 'ef-label', text: t[1] }), chips(data, g[t[0]])]));
    });
    var u = usedIn(data, id);
    if (u.length) { any = true; sec.appendChild(el('div', { class: 'ef-group' }, [el('div', { class: 'ef-label', text: 'Used in' }), chips(data, u)])); }
    if (!any) sec.appendChild(el('p', { class: 'ef-note', text: 'No linked concepts yet.' }));
    if (c.false_positive) {
      var fp = el('div', { class: 'ef-fp' }, [el('div', { class: 'ef-label', text: 'False positive' }), el('div', { text: c.false_positive })]);
      math(fp); sec.appendChild(fp);
    }
    app.appendChild(sec);
    math(h);
  }

  /* ---------- browse ---------- */
  function home(data) {
    app.innerHTML = '';
    app.appendChild(el('h1', { text: 'Browse' }));
    var search = el('input', { class: 'ef-search', type: 'search', placeholder: 'Search by name or symbol', 'aria-label': 'Search concepts' });
    var mode = 'week';
    var modes = [['week', 'By week'], ['chapter', 'By Wooldridge chapter'], ['centrality', 'By centrality']];
    var tools = el('div', { class: 'ef-tools' }, [search]);
    var buttons = modes.map(function (m) {
      var b = el('button', { class: 'ef-chip' + (m[0] === mode ? ' on' : ''), type: 'button', text: m[1] });
      b.addEventListener('click', function () { mode = m[0]; buttons.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); draw(); });
      tools.appendChild(b); return b;
    });
    var list = el('div', { class: 'ef-list' });
    app.appendChild(tools); app.appendChild(list);
    function key(c) {
      if (mode === 'week') return 'Week ' + c.week;
      if (mode === 'chapter') return chapterLabel(c.wooldridge);
      return cap(c.centrality);
    }
    function order(k) {
      if (mode === 'week') return +k.slice(5);
      if (mode === 'chapter') return /^Chapter/.test(k) ? +k.slice(8) : 100 + k.charCodeAt(9);
      return ['Fundamental', 'Core', 'Niche'].indexOf(k);
    }
    function draw() {
      var q = search.value.trim().toLowerCase(), by = {};
      data.concepts.forEach(function (c) {
        var hay = (c.name + ' ' + (c.symbol || '') + ' ' + c.synonyms.join(' ')).toLowerCase();
        if (q && hay.indexOf(q) < 0) return;
        (by[key(c)] = by[key(c)] || []).push(c);
      });
      list.innerHTML = '';
      var keys = Object.keys(by).sort(function (a, b) { return order(a) - order(b); });
      if (!keys.length) list.appendChild(el('p', { class: 'ef-note', text: 'No concept matches that search.' }));
      keys.forEach(function (k) {
        var ul = el('ul');
        by[k].sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (c) {
          ul.appendChild(el('li', {}, [el('a', { href: url(c.id), text: c.name })]));
        });
        list.appendChild(el('section', {}, [el('div', { class: 'ef-label', text: k }), ul]));
      });
    }
    search.addEventListener('input', draw);
    draw();
  }

  /* ---------- map ---------- */
  function map(data) {
    var NS = 'http://www.w3.org/2000/svg', M = data.map, W = M.width, H = M.height;
    function s(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
    app.innerHTML = '';
    app.appendChild(el('h1', { text: 'Metrics map' }));
    app.appendChild(el('p', { class: 'ef-note', text: 'Click a concept to see what it is linked to. Scroll or use the buttons to zoom, drag to move.' }));
    var weeks = {}, types = {}, selected = null;
    var wrow = el('div', { class: 'ef-tools' }, [el('span', { class: 'ef-label', text: 'Week' })]);
    var wAll = el('button', { class: 'ef-chip on', type: 'button', text: 'All' }); wrow.appendChild(wAll);
    var wBtns = [];
    for (var i = 1; i <= 10; i++) (function (wk) {
      var b = el('button', { class: 'ef-chip', type: 'button', text: String(wk) });
      b.addEventListener('click', function () { if (weeks[wk]) delete weeks[wk]; else weeks[wk] = 1; paint(); });
      wBtns.push([wk, b]); wrow.appendChild(b);
    })(i);
    wAll.addEventListener('click', function () { weeks = {}; paint(); });
    wrow.appendChild(el('span', { class: 'ef-label', text: 'Link', style: 'margin-left:16px' }));
    var tAll = el('button', { class: 'ef-chip on', type: 'button', text: 'All' }); wrow.appendChild(tAll);
    var tBtns = TYPES.map(function (t) {
      var b = el('button', { class: 'ef-chip', type: 'button', text: t[2] });
      b.addEventListener('click', function () { if (types[t[0]]) delete types[t[0]]; else types[t[0]] = 1; paint(); });
      wrow.appendChild(b); return [t[0], b];
    });
    tAll.addEventListener('click', function () { types = {}; paint(); });
    app.appendChild(wrow);

    var box = el('div', { class: 'ef-mapbox' });
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Network of econometrics concepts' });
    var view = s('g', {}); svg.appendChild(view); box.appendChild(svg); app.appendChild(box);
    var edges = [], nodes = {};
    data.concepts.forEach(function (c) {
      c.links.forEach(function (l) {
        var a = M.nodes[c.id], b = M.nodes[l.to]; if (!a || !b) return;
        var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
        var ln = s('line', { x1: a.x + dx / L * a.r, y1: a.y + dy / L * a.r, x2: b.x - dx / L * b.r, y2: b.y - dy / L * b.r, class: 'ef-edge t-' + l.type });
        view.appendChild(ln); edges.push({ a: c.id, b: l.to, type: l.type, el: ln });
      });
    });
    Object.keys(M.nodes).forEach(function (id) {
      var n = M.nodes[id], g = s('g', { class: 'ef-node', tabindex: '0', role: 'button', 'aria-label': data.byId[id].name });
      g.appendChild(s('circle', { cx: n.x, cy: n.y, r: n.r }));
      var t = s('text', { 'text-anchor': 'middle', 'font-size': '10' });
      var y0 = n.y - (n.lines.length - 1) * 6 + 3.5;
      n.lines.forEach(function (line, k) { var ts = s('tspan', { x: n.x, y: y0 + k * 12 }); ts.textContent = line; t.appendChild(ts); });
      g.appendChild(t); view.appendChild(g); nodes[id] = g;
      g.addEventListener('click', function (e) { e.stopPropagation(); if (!moved) select(id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(id); } });
    });
    var panel = el('aside', { class: 'ef-panel', hidden: '' }); box.appendChild(panel);
    var zoom = el('div', { class: 'ef-zoom' }, [el('button', { type: 'button', text: '+', 'aria-label': 'Zoom in' }), el('button', { type: 'button', text: '\u2212', 'aria-label': 'Zoom out' }), el('button', { type: 'button', text: 'Fit' })]);
    box.appendChild(zoom);

    function select(id) {
      selected = id; paint();
      panel.innerHTML = '';
      if (!id) { panel.hidden = true; return; }
      panel.hidden = false;
      var x = el('button', { class: 'x', type: 'button', 'aria-label': 'Close', text: '\u00d7' });
      x.addEventListener('click', function () { select(null); });
      panel.appendChild(x);
      panel.appendChild(el('div', { class: 'ef-label', text: 'Selected' }));
      panel.appendChild(el('h2', { text: data.byId[id].name }));
      var g = groups(data, id), any = false;
      TYPES.forEach(function (t) {
        if (!g[t[0]].length) return; any = true;
        var names = el('div');
        g[t[0]].forEach(function (i, k) {
          if (k) names.appendChild(document.createTextNode(' \u00b7 '));
          var a = el('a', { href: '#', text: data.byId[i].name });
          a.addEventListener('click', function (e) { e.preventDefault(); if (M.nodes[i]) select(i); });
          names.appendChild(a);
        });
        panel.appendChild(el('div', { class: 'ef-group' }, [el('div', { class: 'ef-label', text: t[1] }), names]));
      });
      if (!any) panel.appendChild(el('p', { class: 'ef-note', text: 'Other concepts use this one; see its page.' }));
      panel.appendChild(el('a', { class: 'ef-btn', href: url(id), text: 'Open the concept page' }));
    }
    function paint() {
      var anyW = Object.keys(weeks).length, anyT = Object.keys(types).length, nb = {};
      wAll.classList.toggle('on', !anyW); tAll.classList.toggle('on', !anyT);
      wBtns.forEach(function (p) { p[1].classList.toggle('on', !!weeks[p[0]]); });
      tBtns.forEach(function (p) { p[1].classList.toggle('on', !!types[p[0]]); });
      edges.forEach(function (e) {
        var off = anyT && !types[e.type], hot = !off && selected && (e.a === selected || e.b === selected);
        e.el.setAttribute('class', 'ef-edge t-' + e.type + (off ? ' off' : '') + (hot ? ' hot' : ''));
        if (hot) { nb[e.a] = 1; nb[e.b] = 1; view.insertBefore(e.el, firstNode); }
      });
      Object.keys(nodes).forEach(function (id) {
        var dim = anyW && !weeks[data.byId[id].week];
        nodes[id].setAttribute('class', 'ef-node' + (id === selected ? ' sel' : nb[id] ? ' nb' : '') + (dim ? ' dim' : ''));
      });
    }
    var firstNode = view.querySelector('.ef-node');

    // zoom and pan inside the box
    var k = 1, tx = 0, ty = 0, drag = null, moved = false;
    function apply() { view.setAttribute('transform', 'translate(' + tx + ',' + ty + ') scale(' + k + ')'); }
    function pt(e) { var r = svg.getBoundingClientRect(), sc = Math.max(W / r.width, H / r.height); return { x: (e.clientX - r.left - (r.width - W / sc) / 2) * sc, y: (e.clientY - r.top - (r.height - H / sc) / 2) * sc, sc: sc }; }
    function zoomAt(x, y, f) { var nk = Math.min(5, Math.max(0.6, k * f)); tx = x - (x - tx) * nk / k; ty = y - (y - ty) * nk / k; k = nk; apply(); }
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = pt(e); zoomAt(p.x, p.y, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    svg.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; moved = false; });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return; var sc = pt(e).sc, dx = (e.clientX - drag.x) * sc, dy = (e.clientY - drag.y) * sc;
      if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; svg.classList.add('drag'); }
      if (moved) { tx = drag.tx + dx; ty = drag.ty + dy; apply(); }
    });
    window.addEventListener('pointerup', function () { drag = null; svg.classList.remove('drag'); setTimeout(function () { moved = false; }, 0); });
    svg.addEventListener('click', function () { if (!moved) select(null); });
    var zb = zoom.querySelectorAll('button');
    zb[0].addEventListener('click', function () { zoomAt(W / 2, H / 2, 1.3); });
    zb[1].addEventListener('click', function () { zoomAt(W / 2, H / 2, 1 / 1.3); });
    zb[2].addEventListener('click', function () { k = 1; tx = 0; ty = 0; apply(); });

    var legend = el('div', { class: 'ef-legend' }, [
      el('span', {}, [el('i', { class: 'ef-dot', style: 'background:#FFC8B8;border-color:#471100' }), document.createTextNode('Selected')]),
      el('span', {}, [el('i', { class: 'ef-dot', style: 'background:#FFE6DD;border-color:#471100' }), document.createTextNode('Linked to it')]),
      el('span', {}, [el('i', { class: 'ef-dot' }), document.createTextNode('Other concepts')])
    ]);
    TYPES.forEach(function (t) {
      var sv = s('svg', { width: 34, height: 8 }); sv.appendChild(s('line', { x1: 0, y1: 4, x2: 34, y2: 4, class: 'ef-edge hot t-' + t[0] }));
      legend.appendChild(el('span', {}, [sv, document.createTextNode(t[2])]));
    });
    app.appendChild(legend);
    var loose = data.concepts.filter(function (c) { return !M.nodes[c.id]; });
    if (loose.length) {
      app.appendChild(el('div', { class: 'ef-group' }, [el('div', { class: 'ef-label', text: 'Concepts with no links' }), chips(data, loose.map(function (c) { return c.id; }))]));
    }
    paint();
  }

  /* ---------- home ---------- */
  /* ---------- quiz: one fixed set of questions per week, read from quiz.json (made by build_quiz.py) ---------- */
  function shortName(c) { return c.name.replace(/^Assumption: /, ''); }
  function nameForms(c) {
    var n = shortName(c), out = [n], m = /^(.*?)\s*\((.*)\)$/.exec(n);
    if (m) out.push(m[1], m[2]);
    return out;
  }
  function blanked(c) {                                    // the definition with the concept's own name hidden; math is left alone
    var names = nameForms(c).filter(function (n) { return n.length > 5; }).map(function (n) { return n.replace(/([a-z]{3})s$/, '$1'); }).sort(function (a, b) { return b.length - a.length; });
    return c.definition.split(/(\$[^$]*\$)/).map(function (part) {
      if (part.charAt(0) === '$') return part;
      names.forEach(function (n) { part = part.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(es|s)?', 'gi'), '\u2581\u2581\u2581\u2581\u2581'); });
      return part;
    }).join('');
  }
  function plain(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, ''); }
  function distance(a, b) {
    var row = [], i, j, prev, t; for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) { prev = row[0]; row[0] = i; for (j = 1; j <= b.length; j++) { t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); prev = t; } }
    return row[b.length];
  }
  function typedRight(c, typed) {                           // the name or a synonym, allowing for a small typing slip
    var t = plain(typed); if (!t) return false;
    return nameForms(c).concat(c.synonyms || []).some(function (n) { n = plain(n); return n === t || (n.length >= 6 && distance(n, t) <= (n.length >= 12 ? 2 : 1)); });
  }
  var QLABEL = { blank: 'fill in the blank', name: 'multiple choice', formula: 'multiple choice', tf: 'true or false', explain: 'explain it yourself' };
  function quiz(data) {
    var by = data.byId || {}; data.concepts.forEach(function (c) { by[c.id] = c; });
    function q(s) { return '\u201c' + s + '\u201d'; }
    function setup(sets) {
      app.innerHTML = ''; app.appendChild(el('h1', { text: 'Quiz' }));
      app.appendChild(el('p', { class: 'ef-note', text: 'One quiz for each week of the course, ' + sets.questions_per_week + ' questions each: fill in the blank, multiple choice, true or false, and explaining a concept in your own words. Nothing is saved or sent anywhere.' }));
      var grid = el('div', { class: 'ef-weeks' });
      Object.keys(sets.weeks).sort(function (a, b) { return a - b; }).forEach(function (w) {
        var b = el('button', { class: 'ef-week', type: 'button' }, [el('span', { class: 'ef-label', text: 'Week' }), el('strong', { text: w }), el('span', { class: 'ef-note', text: sets.weeks[w].length + ' questions' })]);
        b.onclick = function () { run(sets, w, sets.weeks[w]); }; grid.appendChild(b);
      });
      app.appendChild(grid);
    }
    function run(sets, w, qs) {
      var i = 0, marks = [];
      function next() { i++; if (i < qs.length) show(); else done(); window.scrollTo(0, 0); }
      function show() {
        var qu = qs[i], c = by[qu.c], card = el('section', { class: 'ef-card ef-quiz' }), fb = el('div', { class: 'ef-fb' });
        app.innerHTML = ''; app.appendChild(el('h1', { text: 'Week ' + w + ' quiz' }));
        card.appendChild(el('div', { class: 'ef-label', text: 'Question ' + (i + 1) + ' of ' + qs.length + ' \u00b7 ' + QLABEL[qu.t] }));
        function finish(mark, text, more) {
          marks[i] = mark; fb.innerHTML = '';
          if (text) fb.appendChild(el('p', { class: 'ef-verdict ' + (mark === 1 ? 'right' : 'wrong'), text: text }));
          (more || []).forEach(function (n) { fb.appendChild(n); });
          var nb = el('button', { class: 'ef-btn', type: 'button', text: i + 1 < qs.length ? 'Next question' : 'See the results' }); nb.onclick = next;
          fb.appendChild(el('div', { class: 'ef-tools' }, [el('a', { class: 'ef-chip', href: url(c.id), target: '_blank', rel: 'noopener', text: 'Open the page for ' + c.name }), nb]));
        }
        function defBox(o) { var d = el('p', { class: 'ef-def', text: blanked(o) }); math(d); return d; }
        function fmlBox(o) { return el('div', { class: 'ef-def ef-qf' }, o.formula.map(function (f) { return el('div', {}, [tex(f, true)]); })); }
        if (qu.t === 'explain') {
          card.appendChild(el('h2', { text: 'Explain ' + q(c.name) + ' in your own words.' }));
          var ta = el('textarea', { 'aria-label': 'Your explanation' }), btn = el('button', { class: 'ef-btn', type: 'button', text: 'Compare with the definition' }), box = el('div', { class: 'ef-hidden', text: 'Hidden until an attempt is submitted' });
          btn.onclick = function () {
            if (!ta.value.trim()) { box.className = 'ef-hidden alert'; box.textContent = 'Write an attempt first. It does not have to be right.'; return; }
            box.className = 'ef-def'; box.textContent = c.definition; math(box); btn.disabled = true; ta.readOnly = true;
            fb.appendChild(el('p', { class: 'ef-note', text: 'How close were you?' }));
            fb.appendChild(el('div', { class: 'ef-tools' }, [['I had it', 1], ['Partly', 0.5], ['I missed it', 0]].map(function (m) { var b = el('button', { class: 'ef-chip', type: 'button', text: m[0] }); b.onclick = function () { finish(m[1], null); }; return b; })));
          };
          card.appendChild(ta); card.appendChild(btn); card.appendChild(box);
        } else if (qu.t === 'blank') {
          var text = blanked(c), has = text.indexOf('\u2581') >= 0;
          card.appendChild(el('h2', { text: has ? 'Fill in the blank: which concept is this?' : 'Fill in the blank: which concept is defined here?' }));
          var d = el('p', { class: 'ef-def', text: has ? text : '\u2581\u2581\u2581\u2581\u2581 : ' + text }); math(d); card.appendChild(d);
          var inp = el('input', { type: 'text', class: 'ef-search ef-answer', 'aria-label': 'Your answer', autocomplete: 'off' }), chk = el('button', { class: 'ef-btn', type: 'button', text: 'Check' }), warn = el('p', { class: 'ef-note' });
          var go = function () {
            if (chk.disabled) return;
            if (!inp.value.trim()) { warn.textContent = 'Type an answer first.'; return; }
            warn.textContent = ''; chk.disabled = true; inp.readOnly = true;
            if (typedRight(c, inp.value)) finish(1, 'Correct: ' + c.name + '.');
            else { var ov = el('button', { class: 'ef-chip', type: 'button', text: 'I wrote the same thing another way: count it' }); ov.onclick = function () { marks[i] = 1; ov.disabled = true; ov.textContent = 'Counted as right'; }; finish(0, 'The answer is ' + c.name + '.', [el('div', { class: 'ef-tools' }, [ov])]); }
          };
          chk.onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
          card.appendChild(el('div', { class: 'ef-tools' }, [inp, chk])); card.appendChild(warn);
        } else if (qu.t === 'tf') {
          var x = by[qu.x], y = by[qu.y], shown = by[qu.d], st, extra = null, why = [];
          if (qu.k === 'in') { st = q(x.name) + ' appears in the formula for ' + q(y.name) + '.'; why = [fmlBox(y)]; }
          else if (qu.k === 'est') st = q(x.name) + ' is the sample estimate of ' + q(y.name) + '.';
          else if (qu.k === 'spec') st = q(x.name) + ' is a special case of ' + q(y.name) + '.';
          else if (qu.k === 'req') st = q(y.name) + ' requires the assumption ' + q(shortName(x)) + '.';
          else if (qu.k === 'def') { st = 'This is the definition of ' + q(c.name) + '.'; extra = defBox(shown); if (!qu.a) why = [el('p', { class: 'ef-note', text: 'It is the definition of ' + shown.name + '.' })]; }
          else { st = 'This is the formula for ' + q(c.name) + '.'; extra = el('div', { class: 'ef-def ef-qf' }, [tex(shown.formula[0], true)]); if (!qu.a) why = [el('p', { class: 'ef-note', text: 'It is the formula for ' + shown.name + '.' })]; }
          card.appendChild(el('h2', { text: 'True or false?' })); card.appendChild(el('p', { class: 'ef-statement', text: st })); if (extra) card.appendChild(extra);
          var two = el('div', { class: 'ef-opts ef-two' });
          [true, false].forEach(function (v) {
            var b = el('button', { class: 'ef-opt', type: 'button', text: v ? 'True' : 'False' });
            b.onclick = function () {
              Array.prototype.forEach.call(two.children, function (o) { o.disabled = true; }); b.className = 'ef-opt ' + (v === qu.a ? 'right' : 'wrong');
              finish(v === qu.a ? 1 : 0, v === qu.a ? 'Correct.' : 'Not this one. The statement is ' + (qu.a ? 'true' : 'false') + '.', why);
            };
            two.appendChild(b);
          });
          card.appendChild(two);
        } else {
          var isF = qu.t === 'formula', opts = el('div', { class: 'ef-opts' });
          if (isF) card.appendChild(el('h2', { text: 'Which formula goes with ' + q(c.name) + '?' }));
          else { card.appendChild(el('h2', { text: 'Which concept is this?' })); card.appendChild(defBox(c)); }
          qu.o.forEach(function (id) {
            var o = by[id], b = el('button', { class: 'ef-opt', type: 'button' }, [isF ? tex(o.formula[0], false) : el('span', { text: o.name })]);
            b.onclick = function () {
              Array.prototype.forEach.call(opts.children, function (n) { n.disabled = true; if (n.dataset.id === c.id) n.className = 'ef-opt right'; }); if (id !== c.id) b.className = 'ef-opt wrong';
              finish(id === c.id ? 1 : 0, id === c.id ? 'Correct.' : (isF ? 'Not this one. The formula for ' + c.name + ' is marked.' : 'Not this one. It is ' + c.name + '.'));
            };
            b.dataset.id = id; opts.appendChild(b);
          });
          card.appendChild(opts);
        }
        card.appendChild(fb); app.appendChild(card);
        var first = card.querySelector('input, textarea'); if (first) first.focus();
      }
      function done() {
        var total = marks.reduce(function (a, b) { return a + b; }, 0), missed = qs.filter(function (x, k) { return marks[k] < 1; });
        app.innerHTML = ''; app.appendChild(el('h1', { text: 'Week ' + w + ' quiz: results' }));
        var card = el('section', { class: 'ef-card ef-quiz' }, [el('h2', { text: (Math.round(total * 10) / 10) + ' out of ' + qs.length }), el('p', { class: 'ef-note', text: 'Explanations count as you rated them (\u201cpartly\u201d is half).' })]);
        var ul = el('ul', { class: 'ef-results' }); qs.forEach(function (x, k) { ul.appendChild(el('li', {}, [el('span', { class: 'ef-mark ' + (marks[k] === 1 ? 'right' : 'wrong'), text: marks[k] === 1 ? 'Right' : marks[k] === 0.5 ? 'Partly' : 'Missed' }), el('a', { href: url(x.c), text: by[x.c].name }), el('span', { class: 'ef-note', text: ' \u00b7 ' + QLABEL[x.t] })])); });
        card.appendChild(ul);
        var again = el('button', { class: 'ef-btn', type: 'button', text: 'All quizzes' }); again.onclick = function () { setup(sets); };
        var tools = el('div', { class: 'ef-tools' }, [again]);
        if (missed.length) { var retry = el('button', { class: 'ef-chip', type: 'button', text: 'Retry the ' + missed.length + ' I did not get' }); retry.onclick = function () { run(sets, w, missed); }; tools.appendChild(retry); }
        card.appendChild(tools); app.appendChild(card);
      }
      show();
    }
    fetch(body.dataset.json.replace(/concepts\.json/, 'quiz.json')).then(function (r) { return r.json(); }).then(setup).catch(function () { app.innerHTML = ''; app.appendChild(el('p', { class: 'ef-note', text: 'The quiz could not be loaded.' })); });
  }

  function landing(data) {
    app.innerHTML = '';
    var eg = data.byId['slope-parameter'] ? 'slope-parameter' : data.concepts[0].id;
    var cards = [
      ['Browse', 'Find a concept', ['By week of the syllabus', 'By Wooldridge chapter', 'By centrality to course learning: fundamental, core, niche', 'Search by name or symbol'], BASE + 'browse/', 'Browse the concepts'],
      ['Concept page', 'One concept, three views', ['Definition in words', 'Formula', 'Graphical interpretation', 'Where do we apply this concept?', 'Try (and fail) as the key method for learning'], url(eg), 'See an example: ' + data.byId[eg].name.toLowerCase()],
      ['Metrics map', 'How concepts connect', ['Full graph of each concept with visual links', 'Filtered map by link or week', 'Exercise: try to place the links yourself, then compare to the actual map'], BASE + 'map/', 'Open the map'],
      ['Quiz', 'Retrieval practice', ['One quiz for each week, 15 questions', 'Fill in the blank', 'True or false, multiple choice', 'Type your explanation, then compare'], BASE + 'quiz/', 'Start a quiz']
    ];
    app.appendChild(el('div', { class: 'ef-home' }, cards.map(function (c) {
      var ul = el('ul', {}, c[2].map(function (t) { return el('li', { text: t }); }));
      var foot = c[3] ? el('a', { class: 'ef-btn', href: c[3], text: c[4] }) : el('span', { class: 'ef-note', text: c[4] });
      return el('section', { class: 'ef-card' }, [el('h2', { text: c[0] }), el('div', { class: 'ef-label', text: c[1] }), ul, foot]);
    })));
  }

  function start(data) {
    data.byId = {};
    data.concepts.forEach(function (c) { data.byId[c.id] = c; });
    if (KIND === 'landing') landing(data);
    else if (KIND === 'home') home(data);
    else if (KIND === 'map') map(data);
    else if (KIND === 'quiz') quiz(data);
    else concept(data, body.dataset.concept);
  }
  function boot() {
    fetch(body.dataset.json).then(function (r) { return r.json(); }).then(start).catch(function () {
      app.appendChild(el('p', { text: 'The concept data could not be loaded.' }));
    });
  }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
