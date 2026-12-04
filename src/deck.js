/* The player. A slide has a title, a body (short bullets; an element with data-b="k"
   is greyed out until build k) and a figure whose update(b) puts it into the state of build b.
   Space, → or a click: next build. ←: back. ↑/↓: whole slides. Home/End. Digits: slide.
   F: full screen. H: show or hide the key hint in the footer. */
'use strict';
const Deck = (() => {
  const SLIDES = [], DW = 1600, DH = 900;
  const el = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let si = -1, bi = 0, update = null, timers = [], rafs = [];

  /* timers of a figure die when the build changes, so builds can be visited in any order */
  function clearTimers() { timers.forEach(clearTimeout); rafs.forEach(cancelAnimationFrame); timers = []; rafs = []; }
  function makeCtx(g) {
    return {
      g, reduce, extra: el('extra'),
      later(ms, fn) { if (reduce) fn(); else timers.push(setTimeout(fn, ms)); },
      // run fn(0..n-1) spaced dt apart (at once when motion is reduced)
      seq(active, n, dt, fn, d0 = 0) { for (let i = 0; i < n; i++) { if (active && !reduce) timers.push(setTimeout(() => fn(i), d0 + i * dt)); else fn(i); } },
      // call fn(t) with t from 0 to 1 over ms milliseconds
      tween(active, ms, fn, d0 = 0) {
        if (!active || reduce) { fn(1); return; }
        fn(0);
        timers.push(setTimeout(() => {
          const t0 = performance.now();
          const tick = now => { const t = Math.max(0, Math.min(1, (now - t0) / ms)); fn(t); if (t < 1) rafs.push(requestAnimationFrame(tick)); };
          rafs.push(requestAnimationFrame(tick));
        }, d0));
      },
    };
  }

  function fit() {
    const k = Math.min(innerWidth / DW, innerHeight / DH);
    el('slide').style.transform = `translate(${-DW * k / 2}px, ${-DH * k / 2}px) scale(${k})`;
  }

  function render(s, b, fresh) {
    const root = el('slide'), fig = el('fig');
    if (fresh) {
      root.className = s.cls || '';
      el('title').innerHTML = s.title; el('body').innerHTML = s.body || ''; el('extra').innerHTML = s.extra || '';
      fig.replaceChildren();
      const g = svg('g', {}, fig);
      update = (s.fig && s.fig(makeCtx(g))) || (() => {});          // a figure without builds need not return anything
      root.classList.add('snap');
    }
    root.querySelectorAll('[data-b]').forEach(e => {
      const from = +e.dataset.b, to = e.dataset.until == null ? Infinity : +e.dataset.until;
      e.classList.toggle('on', b >= from && b <= to);
      e.classList.toggle('gone', b > to);                 // past its last build: invisible, never greyed out
    });
    update(b, fresh);
    if (fresh) { root.getBoundingClientRect(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('snap'))); }
    el('count').textContent = `${si + 1} / ${SLIDES.length}`;
    try { history.replaceState(null, '', '#' + (si + 1) + (b ? '-' + (b + 1) : '')); } catch (e) { /* some browsers on file:// */ }
  }
  function go(s, b) {
    s = Math.max(0, Math.min(SLIDES.length - 1, s));
    const n = SLIDES[s].builds || 1;
    b = b < 0 ? n - 1 : Math.max(0, Math.min(n - 1, b));
    clearTimers();
    const fresh = s !== si;
    si = s; bi = b;
    render(SLIDES[s], b, fresh);
  }
  const next = () => { if (bi + 1 < (SLIDES[si].builds || 1)) go(si, bi + 1); else if (si + 1 < SLIDES.length) go(si + 1, 0); };
  const prev = () => { if (bi > 0) go(si, bi - 1); else if (si > 0) go(si - 1, -1); };

  /* opts.hint: show the key hint in the footer (default false).
     opts.upcoming: 'grey' (default) shows the text of a slide that is still to come greyed out,
     'hidden' keeps it invisible until its key press and lets it fade in.
     In the address: ?hint=1 shows the hint, ?upcoming=hidden or ?upcoming=grey overrides the deck,
     ?thumb=1 hides the whole footer (used for the share preview). */
  function start(opts = {}) {
    const q = new URLSearchParams(location.search), root = document.documentElement;
    if (q.get('thumb')) root.classList.add('thumb');
    root.classList.toggle('hints', q.has('hint') ? q.get('hint') !== '0' : !!opts.hint);
    root.classList.toggle('upcoming-hidden', (q.get('upcoming') || opts.upcoming || 'grey') === 'hidden');
    addEventListener('resize', fit); fit();
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') next();
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') prev();
      else if (k === 'ArrowDown') go(si + 1, 0);
      else if (k === 'ArrowUp') go(bi ? si : si - 1, 0);
      else if (k === 'Home') go(0, 0);
      else if (k === 'End') go(SLIDES.length - 1, -1);
      else if (/^[0-9]$/.test(k)) go(k === '0' ? 9 : +k - 1, 0);
      else if (k === 'h' || k === 'H') root.classList.toggle('hints');
      else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen().catch(() => {}); }
      else return;
      e.preventDefault();
    });
    addEventListener('click', e => { if (e.clientX < innerWidth * 0.18) prev(); else next(); });
    const m = /^#(\d+)(?:-(\d+))?$/.exec(location.hash);
    go(m ? +m[1] - 1 : 0, m && m[2] ? +m[2] - 1 : 0);
  }
  return { slide: def => SLIDES.push(def), start, go, next, prev, SLIDES, state: () => [si, bi] };
})();
