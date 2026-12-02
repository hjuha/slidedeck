/* Drawing helpers for figures: SVG shorthand, small mathematics, rows of cells, graphs,
   labels, and the text pieces of a proof slide.

   A figure is drawn once into ctx.g (1600 x 900 units) and returns update(b), which puts
   every element into the state of build b. CSS transitions on elements of class "a" do
   the tweening, so builds can be visited in any order.

   Drawing order matters (see STYLE-GUIDE.md): what is created later lies on top. Create
   groups for the layers first (highlights, shapes and lines, labels, moving marks) and
   draw into them. */
'use strict';
const NS = 'http://www.w3.org/2000/svg';

function svg(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  }
  if (parent) parent.appendChild(e);
  return e;
}
const show = (e, on = true) => (e.classList.toggle('off', !on), e);                  // fade in or out
const cls = (e, c, on = true) => (e.classList.toggle(c, on), e);
const move = (e, x, y, s) => (e.style.transform = `translate(${x}px,${y}px)` + (s == null ? '' : ` scale(${s})`), e);
const grp = (parent, c, x, y) => { const g = svg('g', { class: c || 'a' }, parent); if (x != null) move(g, x, y || 0); return g; };
// text classes: lab (28 light), lab-b (28 bold), small (23, grey), num (70 heavy); colours: t-good, t-bad, t-2, t-w
const txt = (parent, x, y, text, c, attrs) => svg('text', Object.assign({ x, y, class: c || 'lab', text }, attrs), parent);

/* ---- mathematics: "f(n) ≤ c n^2", "p_i", "x_{i+1}", '"words" n' -> italic variables, upright operators and names ---- */
const UPRIGHT = new Set(['OPT', 'max', 'min', 'log', 'exp', 'poly', 'mod', 'gcd', 'and', 'or', 'if', 'for', 'all']);    // add your own: UPRIGHT.add('ALG')
function mathTokens(src) {
  const out = [];
  (function run(str, lvl) {
    let j = 0;
    while (j < str.length) {
      const c = str[j];
      if (c === '"') { const k = str.indexOf('"', j + 1); out.push({ t: str.slice(j + 1, k), it: false, lvl }); j = k + 1; continue; }
      if (c === '_' || c === '^') {
        let arg; j++;
        if (str[j] === '{') { let d = 1, k = j + 1; while (k < str.length && d) { if (str[k] === '{') d++; else if (str[k] === '}') d--; k++; } arg = str.slice(j + 1, k - 1); j = k; }
        else { arg = str[j]; j++; }
        run(arg, c === '_' ? -1 : 1);
      } else if (/[A-Za-z]/.test(c)) {
        let k = j; while (k < str.length && /[A-Za-z]/.test(str[k])) k++;
        const w = str.slice(j, k); out.push({ t: w, it: !UPRIGHT.has(w), lvl }); j = k;
      } else if (/[α-ωℓ]/.test(c)) { out.push({ t: c, it: true, lvl }); j++; }
      else { let k = j; while (k < str.length && !/[A-Za-z_^α-ωℓ"]/.test(str[k])) k++; out.push({ t: str.slice(j, k).replace(/-/g, '−'), it: false, lvl }); j = k; }
    }
  })(src, 0);
  return out;
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// mathematics as HTML, for bullets: math('O ≤ OPT + W')
function math(src) {
  return mathTokens(src).map(o => { const h = o.it ? `<i>${esc(o.t)}</i>` : esc(o.t); return o.lvl < 0 ? `<sub>${h}</sub>` : o.lvl > 0 ? `<sup>${h}</sup>` : h; }).join('');
}
// mathematics as SVG text: mtext(g, x, y, 'n^2 + 1', { fs: 28, cls: 'bold t-good', anchor: 'start' })
function mtext(parent, x, y, src, o = {}) {
  const fs = o.fs || 28;
  const t = svg('text', { x, y, class: 'mt ' + (o.cls || ''), 'font-size': fs, 'text-anchor': o.anchor || 'middle' }, parent);
  let lvl = 0;
  for (const tk of mathTokens(src)) {
    const a = { text: tk.t };
    if (tk.it) a.class = 'it';
    if (tk.lvl !== lvl) { a.dy = ((lvl - tk.lvl) * 0.3 * fs).toFixed(1); lvl = tk.lvl; }
    if (tk.lvl) a['font-size'] = (fs * 0.72).toFixed(1);
    svg('tspan', a, t);
  }
  return t;
}
// a label that lies on lines: puts a white copy of the whole label underneath it
const halo = t => { const bg = t.cloneNode(true); bg.classList.add('halo-bg'); t.parentNode.insertBefore(bg, t); return t; };

/* ---- a row of cells: a string, an array, a tape ----
   Order inside: outline with its fill, cell highlights clipped to the rounded outline, the
   outline once more on top, letters. A highlight never covers the border.
   o: cw (cell width), h, fs, cls ('good' | 'bad'), rx. Returns { g, bgs, chs, mark(a, b, on) }. */
function ribbon(parent, str, o = {}) {
  const cw = o.cw || 50, h = o.h || 60, fs = o.fs || 36, w = str.length * cw, rx = o.rx == null ? 10 : o.rx;
  const g = svg('g', { class: 'a' }, parent);
  const r = svg('rect', { class: 'ribbon a ' + (o.cls || ''), x: 0, y: 0, width: w, height: h, rx }, g);
  const id = 'ribbon-clip-' + (ribbon.n = (ribbon.n || 0) + 1), bgs = [], chs = [];
  svg('rect', { x: 0, y: 0, width: w, height: h, rx }, svg('clipPath', { id }, g));
  const cells = svg('g', { 'clip-path': `url(#${id})` }, g);
  for (let i = 0; i < str.length; i++) bgs.push(svg('rect', { class: 'cellbg', x: i * cw, y: 0, width: cw + (i + 1 < str.length ? 0.6 : 0), height: h }, cells));
  svg('rect', { class: 'ribbon over a ' + (o.cls || ''), x: 0, y: 0, width: w, height: h, rx }, g);
  for (let i = 0; i < str.length; i++) chs.push(svg('text', { class: 'ch', x: i * cw + cw / 2, y: h / 2 + fs * 0.33, style: `font-size:${fs}px`, text: str[i] }, g));
  return {
    g, r, bgs, chs, len: str.length, cw, h, str,
    mark(a, b, on = true) { for (let i = Math.max(0, a); i < Math.min(b, str.length); i++) cls(bgs[i], 'on', on); },
  };
}

/* ---- rows of cells as a staircase: row j is shifted so that it overlaps row j-1 ----
   set(ovs): ovs[j] is the number of cells shared by rows j and j+1, or null while they are apart. */
function stair(parent, strs, o = {}) {
  const cw = o.cw || 50, rh = o.rh || 76, gap = o.gap == null ? 0.5 : o.gap;
  const g = svg('g', { class: 'a' }, parent);
  const rows = strs.map(s => ribbon(g, s, o));
  const api = {
    g, rows, cw, rh, offs: [],
    set(ovs) {
      let off = 0; const offs = [0];
      rows.forEach(r => r.mark(0, r.len, false));
      for (let j = 0; j + 1 < strs.length; j++) {
        if (ovs[j] == null) off += strs[j].length + gap;
        else { off += strs[j].length - ovs[j]; rows[j].mark(strs[j].length - ovs[j], strs[j].length); rows[j + 1].mark(0, ovs[j]); }
        offs.push(off);
      }
      rows.forEach((r, j) => move(r.g, offs[j] * cw, j * rh));
      api.offs = offs;
      return api;
    },
    stacked() { rows.forEach(r => r.mark(0, r.len, false)); rows.forEach((r, j) => move(r.g, 0, j * rh)); return api; },      // all rows flush left
  };
  return api;
}

/* ---- graphs: nodes and arrows ----
   node o: w, h, round (pill), circle, cls ('it' italic label, 'good', 'bad', 'dot', 'dot full'). */
function node(parent, x, y, label, o = {}) {
  const w = o.w || Math.max(60, label.length * 19 + 34), h = o.h || 54;
  const g = svg('g', { class: 'node a ' + (o.cls || '') }, parent);
  move(g, x, y);
  svg('rect', { class: 'a', x: -w / 2, y: -h / 2, width: w, height: h, rx: o.round || o.circle ? h / 2 : 8 }, g);
  svg('text', { x: 0, y: 5.5, text: label }, g);
  return { g, x, y, w, h, label, circle: !!o.circle };
}
function clip(n, tx, ty, pad) {       // where the ray from n's centre towards (tx, ty) leaves the node
  const dx = tx - n.x, dy = ty - n.y, hw = n.w / 2 + pad, hh = n.h / 2 + pad;
  if (n.circle) { const d = Math.hypot(dx, dy) || 1; return [n.x + dx / d * hw, n.y + dy / d * hw]; }
  const s = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  return [n.x + dx * s, n.y + dy * s];
}
/* An arrow from node a to node b (a === b: a loop). The line stops inside the head, so the tip is a clean point.
   o: bend (curvature, sign picks the side), label, loff (label offset from the line), lt (label position 0..1),
      hs (head scale), dash, side and loopR (loops), cls. Returns { g, path, head, lab, lx, ly }. */
function edge(parent, a, b, o = {}) {
  const g = svg('g', { class: 'edge-g a ' + (o.cls || '') }, parent);
  const s = o.hs || 1.6, back = 7 * s;
  const short = (p, c) => { const dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dx / l * back, p[1] - dy / l * back]; };
  let d, hx, hy, ang, lx, ly;
  if (a === b) {
    const th = (o.side == null ? -90 : o.side) * Math.PI / 180, R = o.loopR || 22;
    const ex = Math.cos(th), ey = Math.sin(th), px = -ey, py = ex;
    const bx = a.x + ex * (Math.abs(ex) * a.w / 2 + Math.abs(ey) * a.h / 2), by = a.y + ey * (Math.abs(ex) * a.w / 2 + Math.abs(ey) * a.h / 2);
    const p1 = [bx - px * 8, by - py * 8], p2 = [bx + px * 8, by + py * 8];
    const c1 = [p1[0] + ex * R * 2.4 - px * R, p1[1] + ey * R * 2.4 - py * R], c2 = [p2[0] + ex * R * 2.4 + px * R, p2[1] + ey * R * 2.4 + py * R];
    d = `M${p1} C${c1} ${c2} ${short(p2, c2)}`; hx = p2[0]; hy = p2[1]; ang = Math.atan2(p2[1] - c2[1], p2[0] - c2[0]);
    lx = bx + ex * (R * 1.8 + 10); ly = by + ey * (R * 1.8 + 10);
  } else {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const bend = o.bend || 0, cx = mx - dy / len * bend, cy = my + dx / len * bend;
    const p1 = clip(a, cx, cy, 2), p2 = clip(b, cx, cy, 4);
    d = `M${p1} Q${cx},${cy} ${short(p2, [cx, cy])}`; hx = p2[0]; hy = p2[1]; ang = Math.atan2(p2[1] - cy, p2[0] - cx);
    const t = o.lt == null ? 0.5 : o.lt, u = 1 - t;
    lx = u * u * p1[0] + 2 * u * t * cx + t * t * p2[0]; ly = u * u * p1[1] + 2 * u * t * cy + t * t * p2[1];
    const off = o.loff == null ? 0 : o.loff; lx += -dy / len * off; ly += dx / len * off;
  }
  const path = svg('path', { class: 'edge a ' + (o.dash ? 'dash' : ''), d }, g);
  const head = svg('path', { class: 'head a', d: `M0,0 L${-11 * s},${-5 * s} L${-8 * s},0 L${-11 * s},${5 * s} Z`, transform: `translate(${hx},${hy}) rotate(${ang * 180 / Math.PI})` }, g);
  let lab = null;
  if (o.label != null) lab = svg('text', { class: 'elab a', x: lx, y: ly + 4.5, text: o.label }, g);
  return { g, path, head, lab, a, b, lx, ly };
}
// colour an arrow: paint(e, 'k-good'), paint(e, 'k-bad faint'), paint(e, null). Also paints e.lg, a label group kept in another layer.
const paint = (e, c) => [e.g, e.lg].forEach(x => { if (!x) return; x.classList.remove('k-good', 'k-bad', 'k-2', 'dim', 'faint'); if (c) x.classList.add(...c.split(' ')); });

/* a dot that travels along a list of arrows; onEdge(i) fires once arrow i has been walked.
   It disappears on arrival, so that it never rests on an arrowhead. */
function walker(ctx, parent) {
  const dot = svg('circle', { class: 'token', r: 8 }, parent);
  return {
    dot,
    run(active, edges, msPer, onEdge = () => {}, d0 = 0) {
      const n = edges.length; let seen = -1;
      ctx.tween(active, n * msPer, t => {
        const f = t * n, i = Math.min(n - 1, Math.floor(f)), u = t >= 1 ? 1 : f - i;
        const path = edges[i].path, pt = path.getPointAtLength(u * path.getTotalLength());
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        const upto = u > 0.55 ? i : i - 1;
        while (seen < upto) onEdge(++seen);
        if (t >= 1) ctx.later(350, () => dot.classList.add('off'));
      }, d0);
    },
  };
}

/* ---- small parts ---- */
// a bracket over the span x1..x2 at height y, with a label above it: bracket(g, 100, 400, 500, 'five cells', 'k-good')
function bracket(parent, x1, x2, y, label, c) {
  const g = svg('g', { class: 'a ' + (c || 'k-ink') }, parent);
  svg('path', { class: 'bracket', d: `M${x1},${y + 14} v-14 H${x2} v14` }, g);
  if (label) txt(g, (x1 + x2) / 2, y - 16, label, 'lab-b ' + (c === 'k-good' ? 't-good' : c === 'k-bad' ? 't-bad' : ''), { 'text-anchor': 'middle' });
  return g;
}
// a horizontal bar with a white label inside: bar(g, 100, 600, 300, '5n', 'k-good')
function bar(parent, x, y, w, label, c, h = 34) {
  const g = svg('g', { class: 'a ' + (c || 'k-slate') }, parent);
  svg('rect', { class: 'bar', x, y, width: w, height: h }, g);
  if (label) mtext(g, x + w / 2, y + h / 2 + 9, label, { fs: 26, cls: 'bold t-w' });
  return g;
}

/* ---- text of a proof slide: a one-line theorem with an optional reminder of symbols, and the label ---- */
const thm = (s, note) => `<div class="thm line" data-b="0"><b>Theorem</b><span>${s}</span>${note ? `<small>${note}</small>` : ''}</div>`;
const PO = '<p class="po" data-b="0">Proof outline:</p>';
