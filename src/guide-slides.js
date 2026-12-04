/* The style guide as a deck in its own style: every slide follows the rules it states.
   The full text is STYLE-GUIDE.md. Build it with: python3 tools/build.py src/guide.html
   The swatches read their colours from theme.css, so this deck follows your palette. */
'use strict';
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* a miniature slide: frame, title bar, bullet lines; returns its group for more drawing */
function mini(parent, x, y, w, h, bullets, textW) {
  const t = grp(parent, 'a', x, y), u = w / 520;
  t.setAttribute('data-box', '');                 // tools/lint.py: nothing inside may leave the frame, in any state
  svg('rect', { class: 'wf', x: 0, y: 0, width: w, height: h }, t);
  svg('rect', { class: 'wf-t', x: 34 * u, y: 28 * u, width: 200 * u, height: 26 * u }, t);
  for (let i = 0; i < bullets; i++) {
    svg('circle', { class: 'wf-d', cx: 40 * u, cy: (92 + i * 30) * u, r: 4.5 * u }, t);
    svg('rect', { class: 'wf-l', x: 54 * u, y: (86 + i * 30) * u, width: (textW || 400) * u * [1, 0.82, 0.92, 0.7][i % 4], height: 12 * u }, t);
  }
  return t;
}
const arrowRight = (g, x1, y, x2) => { svg('path', { class: 'edge', d: `M${x1},${y} H${x2 - 10}` }, g); svg('path', { class: 'head', d: `M${x2},${y} l-18,-8 l5,8 l-5,8 Z` }, g); };
const chip = (g, x, y, w, h, v) => { const c = cssVar(v); return svg('rect', { class: 'chip' + (c.toLowerCase() > '#e' ? ' lined' : ''), x, y, width: w, height: h, fill: c }, g); };

/* 1 — cover */
Deck.slide({
  cls: 'cover compact',
  title: 'Slide<br>Style<br>Guide',
  body: `<div>For talks in mathematics and theoretical computer science: white slides, one main colour, one figure per slide, very few words</div>
         <div class="meta">Full text in STYLE-GUIDE.md</div>`,
  fig(ctx) {
    const g = ctx.g, t = mini(g, 1000, 240, 520, 292, 3, 330);
    svg('rect', { class: 'ribbon', x: 54, y: 196, width: 200, height: 34, rx: 10 }, t);
    const b = svg('rect', { class: 'ribbon good a', x: 0, y: 238, width: 200, height: 34, rx: 10 }, t);
    return () => { move(b, 286, 0); ctx.later(700, () => move(b, 164, 0)); };      // starts inside the frame, 34 from its right edge
  },
});

/* 2 — principles */
Deck.slide({
  title: 'Principles', builds: 4,
  body: `<ul>
    <li data-b="0"><b>One idea</b> per slide, one thought per key press</li>
    <li data-b="1"><b>Picture first:</b> with the text covered, the figure of each build still tells its bullet</li>
    <li data-b="2"><b>Few words:</b> at most four bullets, never over two lines, nothing extra</li>
    <li data-b="3"><b>Colour has a meaning:</b> <span class="good">main colour</span> for ours and good, <em>accent</em> for false or worse</li></ul>`,
  fig(ctx) {
    const g = ctx.g, w = 400, h = 225, y = 548;
    [0, 1, 2].forEach(k => {
      const x = 130 + k * 470, t = mini(g, x, y, w, h, k + 1, 300);
      for (let i = 0; i <= k; i++) svg('rect', { class: 'ribbon ' + (i === 2 ? 'good' : ''), x: 42 + i * 60, y: 118 + i * 30 + (2 - k) * 14, width: 150, height: 22, rx: 8, 'stroke-width': 3 }, t);
      if (k < 2) arrowRight(g, x + w + 12, y + h / 2, x + 470 - 12);
    });
    txt(g, 130, y + h + 44, 'each key press adds one bullet and its part of the figure', 'small');
  },
});

/* 3 — colours, read from theme.css */
Deck.slide({
  cls: 'cols', title: 'Colours', builds: 4,
  body: `<ul>
    <li data-b="0"><b>Main colour</b> for titles and for what is <span class="good">ours or good</span></li>
    <li data-b="1"><b>Accent</b> only for <em>false, lost or worse</em></li>
    <li data-b="2">Key terms in <b>bold black</b>, not in colour</li>
    <li data-b="3">Same object, same colour on every slide, and never colour alone</li></ul>`,
  fig(ctx) {
    const g = ctx.g, x = 912, rows = [
      [['--main'], 'Main', 'titles, highlights, lines of ours'], [['--main-dark'], 'Main, dark', 'coloured text under 24 px'],
      [['--main-bright'], 'Main, bright', 'bars and fills'], [['--main-tint', '--main-wash'], 'Tint and wash', 'highlights, theorem box'],
      [['--accent'], 'Accent', 'false, lost, worse'], [['--accent-tint', '--accent-wash'], 'Accent tint and wash', 'highlights of accent objects'],
      [['--ink'], 'Ink', 'text, lines, key terms'], [['--slate'], 'Slate', 'large dark shapes'], [['--ink-2', '--ink-3'], 'Greys', 'captions, footer']];
    rows.forEach(([vars, name, note], i) => {
      const y = 172 + i * 70, n = vars.length, cw = 96 / n;
      vars.forEach((v, j) => chip(g, x + j * (cw + (n > 1 ? 3 : 0)), y, cw - (n > 1 ? 3 : 0), 50, v));
      txt(g, x + 120, y + 21, name, 'lab-b'); txt(g, x + 120, y + 48, vars.map(cssVar).join(', ') + '   ' + note, 'small');
    });
  },
});

/* 4 — type */
Deck.slide({
  cls: 'cols', title: 'Type', builds: 4,
  body: `<ul>
    <li data-b="0">Heavy titles, light and wide text, formulas in the font of LaTeX</li>
    <li data-b="1">Sizes for a slide 1600 px wide, so body text is 2.5 % of the width</li>
    <li data-b="2">Nothing under 23 px</li>
    <li data-b="3">Variables italic, names such as OPT upright, a plain ${math('O')} in ${math('O(n log n)')}</li></ul>`,
  extra: `<div class="spec">
    <div><span class="s-title">Title</span><small>78 px heavy</small></div>
    <div><span class="s-body">Body text, <b>key term</b></span><small>40 px light, bold</small></div>
    <div><span class="s-body"><span class="good">ours, good</span>, <em>false, worse</em></span><small>bold, bold italic</small></div>
    <div><span class="s-num">3/2</span><small>big number, 70 px heavy</small></div>
    <div><span class="s-lab">Figure label, ${math('f(n) ≤ c · n^2')}</span><small>28 px, formula as in LaTeX</small></div>
    <div><span class="s-cap">caption in a figure</span><small>23 px, the smallest</small></div></div>`,
});

/* 5 — slide anatomy */
Deck.slide({
  cls: 'cols', title: 'Slide Anatomy', builds: 4,
  body: `<ul>
    <li data-b="0"><b>Full width:</b> bullets on top, wide figure below</li>
    <li data-b="1"><b>Columns:</b> bullets in the left half, figure in the right half</li>
    <li data-b="2">Margins of 90 px, title at the top left, only the slide number in the footer</li>
    <li data-b="3"><b>Cover:</b> big title, authors, one emblem, and it doubles as the share preview</li></ul>`,
  fig(ctx) {
    const g = ctx.g, x = 940, w = 520, h = 292;
    txt(g, x, 186, 'full width', 'small');
    const a = mini(g, x, 198, w, h, 2, 420);
    svg('rect', { class: 'wf-f', x: 34, y: 150, width: 452, height: 112 }, a); txt(a, 260, 214, 'figure', 'small', { 'text-anchor': 'middle' });
    txt(g, x, 532, 'columns', 'small');
    const b = mini(g, x, 544, w, h, 4, 190);
    svg('rect', { class: 'wf-f', x: 270, y: 76, width: 216, height: 186 }, b); txt(b, 378, 177, 'figure', 'small', { 'text-anchor': 'middle' });
  },
});

/* 6 — writing */
Deck.slide({
  title: 'Writing', builds: 4,
  body: `<ul>
    <li data-b="0"><b>Titles:</b> topic in Title Case, at most four words</li>
    <li data-b="1"><b>Label: statement</b>, telegraphic, articles dropped where meaning survives</li>
    <li data-b="2">One result per bullet, no semicolons, nothing important tucked in at the end of a line</li>
    <li data-b="3">Questions as questions, and “Thank you!” alone as the last key press</li></ul>`,
  fig(ctx) {
    const g = ctx.g, pairs = [
      ['The algorithm is simple; it also works well in practice.', 'Simple algorithm, works well in practice'],
      ['We prove that our algorithm runs in linear time.', 'Linear-time algorithm']];
    pairs.forEach(([bad, good], i) => {
      const y = 572 + i * 132;
      txt(g, 130, y, 'instead of', 'small'); const t = txt(g, 300, y, bad, 'lab t-2');
      const line = svg('line', { class: 'strike', x1: 294, y1: y - 9, x2: 294, y2: y - 9 }, g);
      const fitLine = () => line.setAttribute('x2', 306 + t.getComputedTextLength());
      fitLine(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLine);
      txt(g, 130, y + 50, 'write', 'small'); txt(g, 300, y + 50, good, 'lab');
    });
  },
});

/* 7 — figures */
Deck.slide({
  title: 'Figures', builds: 4,
  body: `<ul>
    <li data-b="0">Flat line drawings: black lines of 4 px, white shapes, rounded corners</li>
    <li data-b="1">Colour only on what the slide is about, labels of a few words next to the thing</li>
    <li data-b="2"><b>Fixed drawing order:</b> highlights, shapes, borders, labels, moving marks on top</li>
    <li data-b="3">Arrows end at their target, labels keep clear of lines, things stay inside their frame</li></ul>`,
  fig(ctx) {
    const g = ctx.g, y = 530;
    stair(grp(g, 'a', 130, y), ['ALGORIT', 'GORITHM'], { cw: 40, rh: 62, h: 48, fs: 29 }).set([5]);
    txt(g, 130, y + 170, 'rows of cells, shared part tinted', 'small');
    const eg = grp(g), ng = grp(g), o = { w: 84, h: 54 };
    const u = node(ng, 720, y + 24, 'u', o), v = node(ng, 940, y + 24, 'v', o), w = node(ng, 830, y + 112, 'w', o);
    edge(eg, u, v, { label: '2', loff: -24 }); paint(edge(eg, v, w, { label: '1', loff: -30 }), 'k-good'); edge(eg, w, u, { label: '4', loff: -30 });
    txt(g, 680, y + 170, 'graphs with arrows that end at a node', 'small');
    const bx0 = 1120, n = 34;
    bracket(g, bx0, bx0 + 12 * n, y, 'bracket with a label', 'k-bad');
    bar(g, bx0, y + 34, 5 * n, '5n', 'k-good'); bar(g, bx0, y + 78, 12 * n, '12n', 'k-bad');
    txt(g, bx0, y + 170, 'bars for sizes, in the colour of the object', 'small');
  },
});

/* 8 — theorems and proofs */
Deck.slide({
  cls: 'cols proof', title: 'Theorems and Proofs', builds: 5,
  body: thm('Statement in one italic sentence', 'small print for symbols that need a reminder') + PO + `<ul>
    <li data-b="1">Slide opens on the theorem alone, then three or four steps, one key press each</li>
    <li data-b="2">Figure carries the argument, bullets name the steps</li>
    <li data-b="3">Running example comes back from earlier slides</li>
    <li data-b="4">Several proof slides per theorem, each with the theorem line</li></ul>`,
  fig(ctx) {
    const g = ctx.g, eg = grp(g), ng = grp(g), o = { w: 300, h: 70 }, x = 1100;
    const a = node(ng, x, 250, 'Intuition', o), b = node(ng, x, 430, 'Theorem', Object.assign({ cls: 'good' }, o)), c = node(ng, x, 610, 'Proof outline', o);
    edge(eg, a, b, { hs: 1.7 }); edge(eg, b, c, { hs: 1.7 });
    [[250, 'one to three slides'], [430, 'one sentence'], [610, 'one to three slides']].forEach(([y, s]) => txt(g, x + 172, y + 8, s, 'small'));
    txt(g, x, 720, 'order of the slides for each result', 'small', { 'text-anchor': 'middle' });
  },
});

/* 9 — builds and motion, shown on a live example */
Deck.slide({
  title: 'Builds and Motion', builds: 4,
  body: `<ul>
    <li data-b="0">Bullets to come are greyed out, one key press brings a bullet and its part of the figure</li>
    <li data-b="1">Motion only for a change of state, under one second</li>
    <li data-b="2">Every build a complete picture, also backwards and with animations off</li>
    <li data-b="3">The figure alone tells each bullet: a whole example, the step, what comes out</li></ul>`,
  fig(ctx) {
    const g = ctx.g, cw = 50, x0 = 130, y0 = 512, yR = y0 + 2 * 76 + 22;
    const st = stair(grp(g, 'a', x0, y0), ['ALGORIT', 'GORITHM'], { cw, rh: 76, h: 60, fs: 36 });
    const res = ribbon(g, 'ALGORITHM', { cw, h: 60, fs: 36, cls: 'good' }); move(res.g, x0, yR);
    const n = txt(g, x0 + 9 * cw + 28, yR + 42, '9 letters instead of 14', 'lab-b t-good a');
    return b => { if (b === 0) st.stacked(); else st.set([5]); show(res.g, b >= 2); show(n, b >= 3); };      // the example, the step, the result, what comes out
  },
});

/* 10 — checklist */
Deck.slide({
  title: 'Checklist', builds: 4,
  body: `<ul>
    <li data-b="0">Every title a topic in Title Case, at most four words?</li>
    <li data-b="1">At most four bullets, one per key press, none over two lines or with a semicolon?</li>
    <li data-b="2">Every colour either ours or false, and every coloured object labelled?</li>
    <li data-b="3">Drawing order and frames checked at zoom, and clicked through with animations on?</li></ul>`,
  fig(ctx) {
    const g = ctx.g, cols = [['--main', 'main'], ['--main-dark', 'dark'], ['--main-bright', 'bright'], ['--main-tint', 'tint'], ['--main-wash', 'wash'], ['--accent', 'accent'], ['--accent-tint', 'tint'], ['--ink', 'ink'], ['--slate', 'slate']];
    cols.forEach(([v, name], i) => { const x = 130 + i * 150; chip(g, x, 600, 132, 84, v); txt(g, x, 718, name, 'lab'); txt(g, x, 748, cssVar(v), 'small'); });
  },
});
