'use strict';
/* kit.js: shared drawing helpers for the chapters of this book. Loaded after engine.js.
   A chapter is a list of beats built with K.intro, K.points, K.compare, K.tree, K.quiz, K.summary, K.finish,
   then K.boot(BEATS). Every beat is silent: its marks (when each statement appears) are registered here.

   Trees:  K.N('TP', [children], {id})      phrase or intermediate node
           K.W('T', 'may', {id})            head or word: category over word
           K.TR('T', 'can', id)             trace / deleted copy, drawn dim
   Steps:  { t: 'caption', hl: [ids to highlight], arr: [arrow ids to draw] }
   Arrows: { id, from, to, kind: 'move' | 'head' | 'abar' }                                                     */
const K = (() => {
  const REG = {};
  const X0 = 130, X1 = SW - 130;
  const txt = (p, str, x, y, t0, { size = 34, fill = COL.chalk, anchor = 'start', weight = 500 } = {}) => {
    const e = T(p, str, { x, y, size, fill, anchor, weight, o: 0 });
    show(e, t0);
    return e;
  };
  const ln = (p, x1, y1, x2, y2, t0, { stroke = COL.dim, w = 3 } = {}) => {
    const e = mk('path', { d: `M${x1} ${y1}L${x2} ${y2}`, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', o: 0 }, p);
    draw(e, t0, .5);
    return e;
  };
  const wrap = (str, size, maxW) => {
    const out_ = [];
    let cur = '';
    for (const w of String(str).split(' ')) {
      const t = cur ? cur + ' ' + w : w;
      if (cur && textW(t, size) * 1.1 > maxW) { out_.push(cur); cur = w; } else cur = t;
    }
    if (cur) out_.push(cur);
    return out_;
  };
  const KIND = { move: COL.task, head: COL.good, abar: COL.whole, agree: COL.int };

  /* ---------- intro ---------- */
  function intro(id, kicker, title, sub) {
    REG[id] = { marks: { sub: 2.5 }, dur: 6 };
    return [id, 'Introduction', (m, D) => {
      const g = G(scene, { o: 0, y: 24 });
      T(g, kicker, { x: SW / 2, y: SH * 0.26, size: 28, fill: COL.dim, anchor: 'middle' });
      T(g, title, { x: SW / 2, y: SH * 0.37, size: 62, weight: 700, anchor: 'middle' });
      tw(g, { o: 1, y: 0 }, .2, 1.1, out);
      const r = G(scene, { o: 0 });
      wrap(sub, 34, 1250).forEach((l, i) => T(r, l, { x: SW / 2, y: SH * 0.48 + i * 46, size: 34, fill: COL.dim, anchor: 'middle' }));
      show(r, m('sub'));
      tw(g, { o: 0, y: -24 }, D - .9, .8);
      hide(r, D - .9, .8);
    }, { dur: 6 }];
  }

  /* ---------- points: statements that appear one by one ---------- */
  function points(id, title, head, items) {
    const marks = {};
    items.forEach((_, i) => { marks['p' + i] = 1.4 + i * 2.3; });
    const dur = 2.6 + items.length * 2.3 + 1;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 118, .2, { size: 44, fill: COL.task, anchor: 'middle', weight: 700 });
      const size = items.length > 4 ? 31 : 35;
      let y = 205;
      items.forEach((it, i) => {
        const s = typeof it === 'string' ? it : it.t, ex = typeof it === 'string' ? null : it.e;
        const lines = wrap(s, size, X1 - X0 - 60);
        const g = G(p, { o: 0, x: -20 });
        mk('circle', { cx: X0, cy: y - size * .3, r: 11, fill: COL.task }, g);
        lines.forEach((l, j) => T(g, l, { x: X0 + 34, y: y + j * size * 1.3, size, weight: 500 }));
        let h_ = lines.length * size * 1.3;
        if (ex) { T(g, ex, { x: X0 + 34, y: y + h_, size: size - 3, fill: COL.good, weight: 600 }); h_ += size * 1.25; }
        tw(g, { o: 1, x: 0 }, m('p' + i), .6, out);
        y += h_ + 24;
      });
    }, { dur }];
  }

  /* ---------- compare: two or three columns ---------- */
  function compare(id, title, head, cols) {
    const marks = {};
    let n = 0;
    cols.forEach((c, i) => { marks['h' + i] = 1.2 + 4.2 * i; c.items.forEach((_, j) => { marks[`r${i}_${j}`] = 2.4 + 4.2 * i + j * 1.4; }); n = Math.max(n, c.items.length); });
    const dur = 3 + cols.length * 4.2 + n * 0.6;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 110, .2, { size: 42, fill: COL.task, anchor: 'middle', weight: 700 });
      const k = cols.length, gap = 40, cw = (X1 - X0 - gap * (k - 1)) / k, size = k > 2 ? 27 : 30;
      cols.forEach((c, i) => {
        const x = X0 + i * (cw + gap);
        txt(p, c.h, x, 205, m('h' + i), { size: 36, fill: c.color || COL.good, weight: 700 });
        ln(p, x, 224, x + cw, 224, m('h' + i), { stroke: c.color || COL.good, w: 3 });
        let y = 275;
        c.items.forEach((it, j) => {
          const lines = wrap(it, size, cw - 30);
          const g = G(p, { o: 0, y: 12 });
          lines.forEach((l, q) => T(g, l, { x, y: y + q * size * 1.3, size }));
          tw(g, { o: 1, y: 0 }, m(`r${i}_${j}`), .5, out);
          y += lines.length * size * 1.3 + 22;
        });
      });
    }, { dur }];
  }

  /* ---------- trees ---------- */
  const N = (l, k, o = {}) => ({ l, k: k || null, ...o });
  const W = (l, w, o = {}) => ({ l, k: null, w, ...o });
  const TR = (l, w, id) => ({ l, k: null, w, tr: 1, id });

  function layoutTree(root, area) {
    const FS = 30, em = s => textW(s, FS) / FS;
    const flat = [], byId = {}, edges = [];
    let cursor = 0, maxD = 0;
    const go = (n, d) => {
      const o = { ...n, d };
      maxD = Math.max(maxD, d);
      if (!n.k) { const w = Math.max(em(n.l), em(n.w || '') * .9) + 1.0; o.x = cursor + w / 2; cursor += w; }
      else { o.k = n.k.map(c => go(c, d + 1)); o.x = (o.k[0].x + o.k[o.k.length - 1].x) / 2; }
      flat.push(o);
      if (n.id) byId[n.id] = o;
      return o;
    };
    const r = go(root, 0);
    (function walk(n) { if (n.k) n.k.forEach(c => { edges.push([n, c]); walk(c); }); })(r);
    const f = Math.min(54, area.w / cursor, area.h / ((maxD + 1) * 2.15 + 1));
    const ys = f * 2.15, ox = area.x + (area.w - cursor * f) / 2;
    flat.forEach(n => { n.px = ox + n.x * f; n.py = area.y + f + n.d * ys; });
    return { flat, byId, edges, f, ys, maxD };
  }

  function tree(id, title, root, steps, arrows = []) {
    const marks = {};
    steps.forEach((_, i) => { marks['s' + i] = 3.4 + i * 3.6; });
    const dur = 4.4 + steps.length * 3.6 + 1;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      const L = layoutTree(root, { x: 90, y: 70, w: SW - 180, h: 540 });
      const f = L.f;
      L.edges.forEach(([a, b]) => ln(p, a.px, a.py + f * .4, b.px, b.py - f * .95, .2 + a.d * .2, { stroke: COL.dim, w: Math.max(2, f / 11) }));
      L.flat.forEach(n => {
        const col = n.tr ? COL.dim : COL.chalk, t0 = .3 + n.d * .2;
        txt(p, n.l, n.px, n.py, t0, { size: f, fill: col, anchor: 'middle', weight: 700 });
        if (n.w) txt(p, n.w, n.px, n.py + f * 1.0, t0 + .05, { size: f * .9, fill: n.tr ? COL.faint : COL.dim, anchor: 'middle', weight: 600 });
      });
      const hlOf = {};
      steps.forEach((s, i) => {
        const t0 = m('s' + i), t1 = i < steps.length - 1 ? m('s' + (i + 1)) : null;
        const cap = G(p, { o: 0 });
        wrap(s.t, 34, SW - 260).forEach((l, j) => T(cap, l, { x: SW / 2, y: 690 + j * 44, size: 34, anchor: 'middle', weight: 600 }));
        show(cap, t0);
        if (t1 != null) hide(cap, t1 - .1, .3);
        (s.hl || []).forEach(nid => {
          const n = L.byId[nid];
          if (!n) throw new Error(`tree ${id}: no node ${nid}`);
          const e1 = txt(p, n.l, n.px, n.py, t0, { size: f, fill: COL.task, anchor: 'middle', weight: 800 });
          const e2 = n.w ? txt(p, n.w, n.px, n.py + f * 1.0, t0, { size: f * .9, fill: COL.task, anchor: 'middle', weight: 700 }) : null;
          if (t1 != null) { hide(e1, t1 - .1, .3); if (e2) hide(e2, t1 - .1, .3); }
        });
        (s.arr || []).forEach(aid => {
          const a = arrows.find(x => x.id === aid);
          if (!a) throw new Error(`tree ${id}: no arrow ${aid}`);
          const A = L.byId[a.from], B = L.byId[a.to];
          if (!A || !B) throw new Error(`tree ${id}: arrow ${aid} node missing`);
          const y1 = A.py + (A.w ? f * 1.35 : f * .45), y2 = B.py + (B.w ? f * 1.35 : f * .45);
          const cx = (A.px + B.px) / 2, cy = Math.max(y1, y2) + f * 1.6 + Math.abs(A.px - B.px) * .12;
          const col = KIND[a.kind || 'move'];
          const e = mk('path', { d: `M${A.px} ${y1}Q${cx} ${cy} ${B.px} ${y2}`, fill: 'none', stroke: col, 'stroke-width': Math.max(3, f / 9), 'stroke-linecap': 'round', o: 0 }, p);
          draw(e, t0 + .3, .9);
          const th = Math.atan2(y2 - cy, B.px - cx), c = Math.cos(th), s_ = Math.sin(th), hl_ = f * .55, hw = f * .26;
          const bx = B.px - hl_ * c, by = y2 - hl_ * s_;
          const head_ = mk('path', { d: `M${B.px} ${y2}L${bx - hw * s_} ${by + hw * c}L${bx + hw * s_} ${by - hw * c}Z`, fill: col, o: 0 }, p);
          show(head_, t0 + 1.1, .2);
        });
      });
    }, { dur }];
  }


  /* ---------- chain: boxes joined by arrows, appearing one by one (landing sites, derivation steps) ---------- */
  function chain(id, title, head, sentence, boxes) {
    const marks = {};
    boxes.forEach((_, i) => { marks['b' + i] = 2.2 + i * 2.4; });
    const dur = 3.4 + boxes.length * 2.4 + 1;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 118, .2, { size: 44, fill: COL.task, anchor: 'middle', weight: 700 });
      txt(p, sentence, SW / 2, 230, .5, { size: 44, anchor: 'middle', weight: 600 });
      const n = boxes.length, gap = 54, bw = (X1 - X0 - gap * (n - 1)) / n, bh = 190, y = 330;
      boxes.forEach((b, i) => {
        const x = X0 + i * (bw + gap), g = G(p, { o: 0, y: 14 });
        mk('rect', { x, y, width: bw, height: bh, rx: 16, fill: 'none', stroke: i === n - 1 ? COL.task : COL.dim, 'stroke-width': 3.5 }, g);
        const size = n > 4 ? 25 : 28;
        wrap(b.l, size, bw - 24).forEach((l, j) => T(g, l, { x: x + bw / 2, y: y + 62 + j * size * 1.25, size, weight: 700, anchor: 'middle', fill: i === n - 1 ? COL.task : COL.chalk }));
        if (b.s) wrap(b.s, size - 4, bw - 24).forEach((l, j) => T(g, l, { x: x + bw / 2, y: y + bh - 40 + j * 26 - (wrap(b.s, size - 4, bw - 24).length - 1) * 13, size: size - 4, anchor: 'middle', fill: COL.dim, weight: 500 }));
        tw(g, { o: 1, y: 0 }, m('b' + i), .6, out);
        if (i > 0) {
          const ax = x - gap + 8, ay = y + bh / 2;
          const a = ln(p, ax, ay, x - 8, ay, m('b' + i), { stroke: COL.whole, w: 4 });
          const h2 = mk('path', { d: `M${x - 4} ${ay}l-16 -11v22z`, fill: COL.whole, o: 0 }, p);
          show(h2, m('b' + i) + .4, .2);
        }
      });
    }, { dur }];
  }

  /* ---------- quiz and practice ---------- */
  // q: { id, q, o: [options], a: index of the right one, yes: why it is right, w: [why each wrong option is wrong, in order] }
  function quizBeat(id, title, qs, practice) {
    const build = q => {
      let k = 0;
      const no = q.o.map((_, i) => (i === q.a ? null : q.w[k++]));
      return { id: q.id, prompt: [q.q], build: choice(q.o.map(o => [o]), q.a, q.yes, no) };
    };
    return [id, title, () => { panel(0); }, { dur: practice ? 10 : 8, ask: done => quiz(practice ? SCREEN : BAND, qs.map(build), done, practice ? 'Chapter practice' : undefined) }];
  }

  /* ---------- summary ---------- */
  function summary(id, items) {
    const marks = {};
    items.forEach((_, i) => { marks['w' + i] = 1 + i * 1.8; });
    const dur = 2 + items.length * 1.8 + 1.5;
    REG[id] = { marks, dur };
    return [id, 'Summary', (m) => {
      const p = panel(0);
      txt(p, 'Summary', SW / 2, 118, .2, { size: 44, fill: COL.task, anchor: 'middle', weight: 700 });
      let y = 215;
      items.forEach((s, i) => {
        const lines = wrap(s, 33, X1 - X0 - 100);
        const g = G(p, { x: -16, y, o: 0 });
        mk('circle', { cx: X0, cy: -12, r: 26, fill: COL.task }, g);
        T(g, String(i + 1), { x: X0, y: -1, size: 30, fill: COL.board, weight: 700, anchor: 'middle' });
        lines.forEach((l, j) => T(g, l, { x: X0 + 56, y: j * 43, size: 33, weight: 600 }));
        tw(g, { o: 1, x: 0 }, m('w' + i), .6);
        y += lines.length * 43 + 40;
      });
    }, { dur }];
  }

  const finish = () => ['finish', 'Finished', () => { panel(0); }, { dur: 6, ask: finishCard }];

  function boot_(BEATS) {
    window.TIMINGS ??= {};
    BEATS.forEach((b, i) => {
      const [id, title, run, extra] = b;
      const reg = REG[id] || {};
      BEATS[i] = { id, title, run, dur: reg.dur ?? 6, ...extra };
      if (!TIMINGS[id]) TIMINGS[id] = { dur: BEATS[i].dur, marks: reg.marks || {}, cues: [], silent: true };
    });
    boot();
  }

  return { intro, points, compare, tree, chain, quiz: quizBeat, summary, finish, boot: boot_, N, W, TR };
})();
