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
    if (extra.graph) {
      var gsvg = extra.graph.type === 'axis-highlight' ? axisGraph(extra.graph) : extra.graph.type === 'error-gap' ? errorGapGraph() : null;
      if (gsvg) { gsvg.setAttribute('class', 'ef-graph'); graph.appendChild(gsvg); }
      if (extra.graph.caption) graph.appendChild(el('p', { class: 'ef-note', text: extra.graph.caption }));
    } else graph.appendChild(el('p', { class: 'ef-note', text: 'Graph to come.' }));
    app.appendChild(el('div', { class: 'ef-cards' }, [words, formula, graph]));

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
  function landing(data) {
    app.innerHTML = '';
    var eg = data.byId['slope-parameter'] ? 'slope-parameter' : data.concepts[0].id;
    var cards = [
      ['Browse', 'Find a concept', ['By week of the syllabus', 'By Wooldridge chapter', 'By centrality to course learning: fundamental, core, niche', 'Search by name or symbol'], BASE + 'browse/', 'Browse the concepts'],
      ['Concept page', 'One concept, three views', ['Definition in words', 'Formula', 'Graphical interpretation', 'Where do we apply this concept?', 'Try (and fail) as the key method for learning'], url(eg), 'See an example: ' + data.byId[eg].name.toLowerCase()],
      ['Metrics map', 'How concepts connect', ['Full graph of each concept with visual links', 'Filtered map by link or week', 'Exercise: try to place the links yourself, then compare to the actual map'], BASE + 'map/', 'Open the map'],
      ['Quiz', 'Retrieval practice', ['Fill in the formula', 'Fill in the definition', 'Type your explanation', 'Review one chapter or one week in the course'], null, 'Coming soon']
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
    else concept(data, body.dataset.concept);
  }
  function boot() {
    fetch(body.dataset.json).then(function (r) { return r.json(); }).then(start).catch(function () {
      app.appendChild(el('p', { text: 'The concept data could not be loaded.' }));
    });
  }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
