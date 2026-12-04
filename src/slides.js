/* Your slides: one Deck.slide(...) per slide, in order. This starter has one slide of
   each kind, and every text says what belongs in its place. Rules: STYLE-GUIDE.md.

   Deck.slide({
     title,            // Title Case topic, at most four words
     cls,              // '' full width | 'cols' text left, figure right | 'cols proof' | 'cover' | 'section'; add 'fade' to keep coming text invisible
     builds,           // number of key presses on this slide (default 1). It may be larger than the number of bullets:
                       // a step that needs its own picture gets a key press that changes only the figure
     body, extra,      // HTML; an element with data-b="k" is greyed out until build k (with data-hidden: invisible until then)
                       // every bullet gets a key press of its own: data-b="0", "1", "2", ...
     fig(ctx) { ...draw into ctx.g...; return b => { ...state of build b... }; },
   })
   In text: <b> key term, <span class="good"> ours or good, <em> false or worse, ${math('n^2 log n')} a formula.
   In figures: mtext(g, x, y, 'n^2 log n') a formula, and very few words.
   The state of build b shows what bullet b says, on a whole example and with what comes out: with the text
   covered, the figure still tells it. One result per bullet. */
'use strict';

/* 1 — cover: big title, authors, one emblem of the result. It is also the share preview. */
Deck.slide({
  cls: 'cover',
  title: 'Title<br>of the<br>Talk',
  body: `<div><span class="nw">First Author (Affiliation),</span> <span class="nw">Second Author (Affiliation)</span></div>
         <div class="meta">Venue or arXiv number</div>
         <div class="meta">Visuals by …</div>`,       // many authors or a long title: cls: 'cover compact' sets these lines smaller
  fig(ctx) {
    const g = ctx.g, edges = grp(g), nodes = grp(g), o = { w: 116, h: 116, circle: true, cls: 'it' };       // layers: arrows below nodes
    const a = node(nodes, 1130, 260, 'a', o), b = node(nodes, 1420, 260, 'b', o), c = node(nodes, 1275, 500, 'c', o);
    edge(edges, a, b, { hs: 2.2 }); edge(edges, b, c, { hs: 2.2 });
    paint(edge(edges, a, c, { hs: 2.2 }), 'k-good');
  },
});

/* 2 — full width: bullets on top, a wide figure below */
Deck.slide({
  title: 'Problem Setting', builds: 3,
  body: `<ul>
    <li data-b="0"><b>Objective:</b> one sentence on what is computed</li>
    <li data-b="1">Smallest example that shows the difficulty</li>
    <li data-b="2">What is known, as <span class="good">one number</span> on the slide</li></ul>`,
  fig(ctx) {
    const g = ctx.g, x0 = 130, y0 = 540, cw = 64;
    const row = ribbon(g, 'EXAMPLE', { cw, h: 76, fs: 42 }); move(row.g, x0, y0);
    const br = bracket(g, x0 + 2 * cw, x0 + 5 * cw, y0 - 34, 'the part that matters', 'k-good');
    const n = txt(g, x0 + 7 * cw + 40, y0 + 64, '3', 'num t-good a'), u = txt(g, x0 + 7 * cw + 92, y0 + 62, 'of 7 cells', 'lab a');
    return b => { row.mark(2, 5, b >= 1); show(br, b >= 1); show(n, b >= 2); show(u, b >= 2); };
  },
});

/* 3 — columns: bullets on the left, a graph on the right */
Deck.slide({
  cls: 'cols', title: 'Main Result', builds: 3,
  body: `<ul>
    <li data-b="0"><b>What was known:</b> the best earlier bound</li>
    <li data-b="1"><span class="good">Our result:</span> the new bound in one line, such as ${math('O(n log n)')}</li>
    <li data-b="2">What it beats, marked as <em>worse</em></li></ul>`,
  fig(ctx) {
    const g = ctx.g, edges = grp(g), nodes = grp(g), top = grp(g), o = { w: 84, h: 58 };         // layers: arrows, nodes, moving dot
    const s = node(nodes, 980, 330, 's', o), u = node(nodes, 1230, 220, 'u', o), v = node(nodes, 1230, 440, 'v', o), t = node(nodes, 1480, 330, 't', o);
    const su = edge(edges, s, u, { label: '2', loff: -26 }), ut = edge(edges, u, t, { label: '2', loff: -26 });
    const sv = edge(edges, s, v, { label: '1', loff: 26 }), vt = edge(edges, v, t, { label: '5', loff: 26 });
    const good = txt(g, 1230, 580, 'route over u: 4', 'lab-b t-good a', { 'text-anchor': 'middle' }), bad = txt(g, 1230, 624, 'route over v: 6', 'lab-b t-bad a', { 'text-anchor': 'middle' });
    const dot = walker(ctx, top);
    return b => {
      [su, ut].forEach(e => paint(e, b >= 1 ? 'k-good' : null)); [sv, vt].forEach(e => paint(e, b >= 2 ? 'k-bad' : null));
      show(good, b >= 1); show(bad, b >= 2); show(dot.dot, b === 1);
      if (b === 1) dot.run(true, [su, ut], 700, () => {}, 300);
    };
  },
});

/* 4 — proof slide: it opens on the theorem alone, then one step per key press, with a figure that carries the argument */
Deck.slide({
  cls: 'cols proof', title: 'Proof Idea', builds: 4,
  body: thm('Statement of the theorem in one sentence', 'reminder of what a symbol means') + PO + `<ul>
    <li data-b="1">First step, shown in the figure</li>
    <li data-b="2">Second step, with its part of the figure</li>
    <li data-b="3">Last step ends at the statement</li></ul>`,
  fig(ctx) {
    const g = ctx.g, x0 = 930, y0 = 280, cw = 54, rh = 84;
    const st = stair(grp(g, 'a', x0, y0), ['ALGORIT', 'GORITHM'], { cw, rh, h: 64, fs: 38 });
    const whole = ribbon(g, 'ALGORITHM', { cw, h: 64, fs: 38, cls: 'good' }); move(whole.g, x0, y0 + 2 * rh + 30);
    const n = txt(g, x0, y0 + 3 * rh + 76, '9 letters instead of 14', 'lab-b t-good a');
    return afterTheorem(ctx, b => { if (b === 0) st.stacked(); else st.set([5]); show(whole.g, b >= 2); show(n, b >= 2); });      // the figure comes with the first step
  },
});

/* 5 — conclusions: results, open questions as questions, then "Thank you!" alone on the last key press */
Deck.slide({
  title: 'Conclusions', builds: 4,
  body: `<ul>
    <li data-b="0">Main result in one line</li>
    <li data-b="1">Second result in one line</li>
    <li data-b="2">Open question as a question?</li></ul>
    <div class="thanks" data-b="3">Thank you!</div>`,
  fig(ctx) {
    const g = ctx.g, x0 = 130, u = 62;
    bar(g, x0, 560, 5 * u, '5n', 'k-good'); txt(g, x0 + 5 * u + 18, 586, 'ours', 'small');
    bar(g, x0, 608, 12 * u, '12n', 'k-slate'); txt(g, x0 + 12 * u + 18, 634, 'before', 'small');
  },
});
