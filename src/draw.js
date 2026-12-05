/* Drawing helpers for figures: SVG shorthand, mathematics set as in LaTeX, rows of cells,
   graphs, labels, and the text pieces of a proof slide.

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

/* ---- mathematics, set as in LaTeX: math('O(n^2 log n)') in bullets, mtext(g, x, y, 'p_i ≤ 2^{k+1}') in figures ----
   Type Unicode symbols or the TeX names in TEX below. Letters are italic variables. The words in OPS are upright
   operators (log, max), the words in UPRIGHT are upright names (OPT). "Text in quotes" stays in the typeface of
   the slides. _ and ^ take one symbol or a {group}, also nested. \mathrm{e} is an upright letter and \mathcal{F}
   a calligraphic one (in a JavaScript string the backslash is written twice). O-notation gets a plain O.
   Spaces in a formula are ignored: the space between two symbols follows the rules of TeX, thin around operators,
   medium around + and ∩, thick around = and ∈, none in exponents. Only a space next to quoted text is kept:
   '2^n "steps"' and '2^n" steps"' both give a space before the word. A formula has one weight and is never slanted
   by the text around it, so the class bold of a label makes only its quoted text bold. There are no fractions
   or roots: write a/b. The font is the family DeckMath of fonts.css. Its size against the text is --math-scale
   in theme.css. */
const OPS = new Set(['log', 'ln', 'lg', 'max', 'min', 'exp', 'poly', 'polylog', 'gcd', 'mod', 'Pr', 'dist', 'deg']);
const UPRIGHT = new Set(['OPT']);                        // add your own: UPRIGHT.add('ALG')
const WORDS = new Set(['and', 'or', 'if', 'for', 'all']);     // small words between two formulas are text
const TEX = { Delta: 'Δ', Omega: 'Ω', Gamma: 'Γ', Theta: 'Θ', Sigma: 'Σ', Pi: 'Π', Phi: 'Φ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'ϕ', omega: 'ω',
  ell: 'ℓ', cap: '∩', cup: '∪', land: '∧', lor: '∨', neg: '¬', implies: '⟹', iff: '⟺', sum: '∑', in: '∈', notin: '∉', emptyset: '∅', le: '≤', leq: '≤', ge: '≥', geq: '≥', approx: '≈', ne: '≠', neq: '≠', cdot: '·', times: '×', dots: '…', ldots: '…', setminus: '∖', subseteq: '⊆', to: '→', leadsto: '⇝', rightsquigarrow: '⇝', prec: '≺', succ: '≻', E: '𝔼', langle: '⟨', rangle: '⟩', triangleleft: '◁', varrho: 'ϱ', Rightarrow: '⇒', infty: '∞', prime: '′', log: 'log', max: 'max', min: 'min' };
// italic correction of cmmi10, in em: the space a slanted letter needs before what follows it
const ITALIC = { B: .05, C: .072, D: .028, E: .058, F: .139, H: .081, I: .078, J: .096, K: .072, M: .109, N: .109, O: .028, P: .139, S: .058, T: .139, U: .109, V: .222, W: .139, X: .078, Y: .222, Z: .072,
  f: .108, g: .036, j: .057, k: .031, l: .02, q: .036, r: .028, v: .036, w: .027, y: .036, z: .044, 'η': .036, 'δ': .038, 'σ': .036, 'τ': .113, 'π': .036 };
const CAL_HOLES = { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211B };      // calligraphic capitals outside their block
const KIND = {}; [['rel', '=<>≤≥≈≠≡≅∼∈∉∋≺≻◁→←↔↦⇝⇒⇐⇔⟹⟸⟺⊆⊇⊂⊃≔'], ['bin', '+−·×±∩∪∖∧∨⊕⊗'], ['op', '∑∏𝔼'], ['open', '([{⟨'], ['close', ')]}⟩'], ['punct', ',;']].forEach(([k, cs]) => [...cs].forEach(c => KIND[c] = k));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
let mathScaleValue = 0;
const mathScale = () => mathScaleValue || (mathScaleValue = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--math-scale')) || 1.1);
// an italic variable: the font keeps them at the code points of mathematical italic
const mathItalic = c => { const p = c.codePointAt(0); return c === 'h' ? 'ℎ' : c === 'ϵ' ? '𝜖' : c === 'ϕ' ? '𝜙' : c === 'ϱ' ? '𝜚' : String.fromCodePoint(p >= 0x3B1 ? 0x1D6FC + p - 0x3B1 : p >= 97 ? 0x1D44E + p - 97 : 0x1D434 + p - 65); };
function mathParse(src) {
  src = src.replace(/\\mathcal\{([A-Z])\}/g, (m, c) => String.fromCodePoint(0x1D49C + c.charCodeAt(0) - 65)).replace(/\\text\{([^}]*)\}/g, '"$1"').replace(/\\mathrm\{([^}]*)\}/g, '\u0001$1\u0001')
    .replace(/\\([A-Za-z]+) ?/g, (m, w) => TEX[w] || m).replace(/\\,/g, ' ').replace(/-/g, '−');
  const cps = [...src]; let j = 0;
  const one = c => {                                     // the atom of a single symbol
    const cp = c.codePointAt(0);
    if (cp >= 0x1D49C && cp <= 0x1D4B5) { const L = String.fromCharCode(65 + cp - 0x1D49C); return { t: CAL_HOLES[L] ? String.fromCodePoint(CAL_HOLES[L]) : c, k: 'ord', ic: L === 'S' ? .075 : 0 }; }
    if (/[A-Za-zα-ωϵϕϱ]/.test(c)) return { t: mathItalic(c), k: 'ord', ic: ITALIC[c] || 0 };
    if (c === ' ') return { t: '', k: 'space', w: 3 };
    return { t: c === '·' ? '⋅' : c, k: KIND[c] || 'ord' };
  };
  const run = stop => {
    const out = []; let depth = 0;                       // depth: set braces opened inside this group
    while (j < cps.length && !(cps[j] === stop && depth === 0)) {
      const c = cps[j];
      if (c === '{') depth++; else if (c === '}' && depth) depth--;
      if (c === ' ') { j++; const last = out[out.length - 1]; if (last && last.text && !last.t.endsWith(' ')) last.t += ' '; }      // a space after quoted text is kept
      else if (c === '\u0001') { let k = j + 1; while (k < cps.length && cps[k] !== '\u0001') k++; out.push({ t: cps.slice(j + 1, k).join(''), k: 'ord' }); j = k + 1; }
      else if (c === '"') { let k = j + 1; while (k < cps.length && cps[k] !== '"') k++; out.push({ t: (j && cps[j - 1] === ' ' && out.length ? ' ' : '') + cps.slice(j + 1, k).join('').replace(/−/g, '-'), text: true, k: 'text' }); j = k + 1; }      // and so is one before it
      else if (c === '_' || c === '^') {
        j++; let kids;
        if (cps[j] === '{') { j++; kids = run('}'); j++; } else kids = [one(cps[j++])];
        out.push({ kids, sub: c === '_' });
      } else if ('′″‴'.includes(c)) { out.push({ kids: [{ t: c, k: 'ord' }], sub: false }); j++; }      // primes are exponents
      else if (/[A-Za-z]/.test(c)) {
        let k = j; while (k < cps.length && /[A-Za-z]/.test(cps[k])) k++;
        const w = cps.slice(j, k).join('');
        if (OPS.has(w)) out.push({ t: w, k: 'op' }); else if (UPRIGHT.has(w)) out.push({ t: w, k: 'ord' }); else if (WORDS.has(w)) out.push({ t: ' ' + w + ' ', text: true, k: 'text' }); else for (const ch of w) out.push(one(ch));
        j = k;
      } else if (/[0-9]/.test(c)) { let k = j; while (k < cps.length && /[0-9.]/.test(cps[k]) && !(cps[k] === '.' && !/[0-9]/.test(cps[k + 1] || ''))) k++; out.push({ t: cps.slice(j, k).join(''), k: 'ord' }); j = k; }
      else { out.push(one(c)); j++; }
    }
    return out;
  };
  return run(null);
}
// space in mu (1/18 em) between two neighbours, after TeX
function mathGap(a, b, script) {
  if (!a || a === 'text' || b === 'text' || a === 'open' || b === 'close' || b === 'punct' || a === 'space' || b === 'space') return 0;
  if (a === 'punct') return script ? 0 : 3;
  if (a === 'op' || b === 'op') return a === 'op' && b === 'open' ? 0 : a === 'rel' || b === 'rel' ? (script ? 0 : 5) : a === 'bin' || b === 'bin' ? (script ? 0 : 4) : 3;
  if (a === 'bin' || b === 'bin') return script ? 0 : 4;
  if ((a === 'rel') !== (b === 'rel')) return script ? 0 : 5;
  return 0;
}
// walks the atoms: leaf(atom, gapInMu, level, italicCorrection) and script(isSub, level, walkKids, stepBack)
function mathWalk(atoms, level, leaf, script) {
  let prev = null;
  atoms.forEach((n, i) => {
    if (n.kids) {
      const before = atoms[i - 1], primes = n.sub && before && before.kids && !before.sub && before.kids.length === 1 && '′″‴'.includes(before.kids[0].t) ? before.kids[0].t : '';
      script(n.sub, level, () => mathWalk(n.kids, level + 1, leaf, script), primes ? { '′': .311, '″': .511, '‴': .711 }[primes] : 0); return;      // last argument: width to step back, in em of the script
    }
    let k = n.k; const next = atoms.slice(i + 1).find(m => !m.kids), after = atoms[i + 1];
    if (k === 'bin' && (!prev || ['bin', 'op', 'rel', 'open', 'punct', 'text'].includes(prev) || !next || ['rel', 'close', 'punct'].includes(next.k))) k = 'ord';      // a sign, not an operation
    leaf(n, k === 'space' ? n.w : mathGap(prev, k, level > 0), level, n.ic && !(after && after.kids && after.sub) ? n.ic : 0); prev = k;
  });
}
// a formula as HTML, for bullets and theorem boxes: math('O ≤ OPT + W')
function math(src) {
  let h = '';
  mathWalk(mathParse(src), 0, (n, gap, level, ic) => {
    const css = (gap ? `margin-left:${(gap / 18).toFixed(3)}em;` : '') + (ic ? `margin-right:${ic}em` : ''), st = css ? ` style="${css}"` : '';
    h += n.text || st ? `<span${n.text ? ' class="tx"' : ''}${st}>${esc(n.t)}</span>` : esc(n.t);
  }, (sub, level, walk, back) => { h += sub ? (back ? `<sub style="margin-left:${-back}em">` : '<sub>') : '<sup>'; walk(); h += sub ? '</sub>' : '</sup>'; });
  return `<span class="tex">${h}</span>`;
}
// a formula as SVG text: mtext(g, x, y, 'n^2 + 1', { fs: 28, cls: 't-good', anchor: 'start' }); the default anchor is the middle
function mtext(parent, x, y, src, o = {}) {
  const fs = o.fs || 28, K = mathScale(), t = svg('text', { x, y, class: 'mt ' + (o.cls || ''), 'font-size': fs, 'text-anchor': o.anchor || 'middle' }, parent);
  let at = 0, pend = 0;                                  // shift of the baseline so far, space owed to the next symbol
  const sizes = [fs], shifts = [0];
  mathWalk(mathParse(src), 0, (n, gap, level, ic) => {
    const size = sizes[level], ms = n.text ? size : size * K, a = { text: n.t, class: n.text ? 'tx' : null, 'font-size': ms.toFixed(1) };
    pend += gap / 18 * size * K;
    if (pend) { a.dx = pend.toFixed(1); pend = 0; }
    if (Math.abs(shifts[level] - at) > 0.01) { a.dy = (shifts[level] - at).toFixed(1); at = shifts[level]; }
    svg('tspan', a, t); pend = ic * ms;
  }, (sub, level, walk, back) => {
    sizes[level + 1] = sizes[level] * 0.7; shifts[level + 1] = shifts[level] + (sub ? 0.17 : -0.4) * sizes[level] * K;
    if (back) pend -= back * sizes[level + 1] * K;
    walk();
  });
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

/* A dot that travels along a list of arrows in one smooth run: along an arrow, through the centre of the vertex
   that this arrow and the next one share, and on along the next arrow, at one speed from start to end. The whole
   run takes msPer per arrow. onEdge(i) fires once the dot is past the middle of arrow i. The dot disappears on
   arrival, so that it never rests on an arrowhead. */
function walker(ctx, parent) {
  const dot = svg('circle', { class: 'token', r: 8 }, parent);
  // a curve from p to q that passes through the centre c of a vertex (a straight line if there is no such vertex), as a leg { len, at(s) }
  const through = (p, c, q) => {
    const N = 24, pts = [], acc = [0], k = c ? [2 * c.x - (p.x + q.x) / 2, 2 * c.y - (p.y + q.y) / 2] : [(p.x + q.x) / 2, (p.y + q.y) / 2];      // control point of the quadratic curve
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; pts.push([u * u * p.x + 2 * u * t * k[0] + t * t * q.x, u * u * p.y + 2 * u * t * k[1] + t * t * q.y]); if (i) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
    return { len: acc[N], at(s) { let i = 1; while (i < N && acc[i] < s) i++; const f = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1); return { x: pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), y: pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1]) }; } };
  };
  return {
    dot,
    run(active, edges, msPer, onEdge = () => {}, d0 = 0) {
      const legs = [];                                   // arrows, with a curve through the shared vertex between two of them
      edges.forEach((e, i) => {
        const len = e.path.getTotalLength(), next = edges[i + 1];
        legs.push({ len, at: s => e.path.getPointAtLength(s), edge: i });
        if (next) legs.push(Object.assign(through(e.path.getPointAtLength(len), e.b && e.b === next.a ? e.b : null, next.path.getPointAtLength(0)), { after: i }));
      });
      const total = legs.reduce((t, l) => t + l.len, 0); let seen = -1;
      ctx.tween(active, edges.length * msPer, t => {
        let s = t * total, k = 0;
        while (k < legs.length - 1 && s > legs[k].len) { s -= legs[k].len; k++; }
        const leg = legs[k], pt = leg.at(Math.min(s, leg.len));
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        const upto = t >= 1 ? edges.length - 1 : leg.edge == null ? leg.after : s > 0.55 * leg.len ? leg.edge : leg.edge - 1;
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
/* A proof slide opens on its theorem alone: the steps are greyed out (give them data-b="1", "2", ...) and the
   figure is still empty. Wrap the update of the figure: return afterTheorem(ctx, b => { ... }), and the figure
   comes with the first step, in the state b = 0. */
const afterTheorem = (ctx, update) => { ctx.g.classList.add('a'); return b => { show(ctx.g, b >= 1); update(Math.max(0, b - 1)); }; };
