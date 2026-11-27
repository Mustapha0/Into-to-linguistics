// Evaluates each chapter page's BEATS with a recording stub of K and prints structured JSON.
const fs = require('fs'), path = require('path');
const root = process.argv[2];
const out = {};
for (const d of fs.readdirSync(root).filter(x => /^ch\d\d$/.test(x)).sort()) {
  const html = fs.readFileSync(path.join(root, d, 'index.html'), 'utf8');
  const m = [...html.matchAll(/<script>\n'use strict';([\s\S]*?)<\/script>/g)].pop();
  let code = m[1].replace(/K\.boot\(BEATS\);/, '');
  const rec = k => (...a) => ({ kind: k, args: a });
  const K = { intro: rec('intro'), points: rec('points'), compare: rec('compare'), tree: rec('tree'), chain: rec('chain'),
              quiz: rec('quiz'), summary: rec('summary'), finish: rec('finish'),
              N: (l, k, o) => ({ l, k }), W: (l, w) => ({ l, w }), TR: (l, w) => ({ l, w }) };
  const COL = new Proxy({}, { get: () => '#000' });
  const fn = new Function('K', 'COL', code + '\nreturn { CHAPTER, BEATS };');
  const { CHAPTER, BEATS } = fn(K, COL);
  out[d] = { chapter: CHAPTER, beats: BEATS.map(b => ({ kind: b.kind, id: b.kind === 'finish' ? 'finish' : b.args[0], args: (b.kind === 'finish' ? b.args : b.args.slice(1)).map(x => x && x.kind ? undefined : x) })) };
}
console.log(JSON.stringify(out, null, 1));
