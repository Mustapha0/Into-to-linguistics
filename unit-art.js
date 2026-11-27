// Chalk sketches for the unit headers on the contents page, drawn in the unit's colour.
'use strict';
(() => {
  let k = 0;
  const P = (d, cls = '', extra = '') => `<path class="d ${cls}" pathLength="1" style="--k:${k++}" d="${d}" ${extra}/>`;
  const Tx = (x, y, s, size = 24, cls = '', anchor = 'start') => `<text class="t ${cls}" style="--k:${k++}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
  const L = (x1, y1, x2, y2, cls = 'a') => P(`M${x1} ${y1}L${x2} ${y2}`, cls);
  const reset = s => { k = 0; return s; };

  window.UNIT_ART = [
    // 1 A syntax tree sketching itself: TP over T′ over vP–VP with drawn stems and chalk labels.
    reset(
      P('M380 30v-14M380 30 320 78M380 30 440 78', 'a') +
      P('M320 96V78M440 96V78') +
      P('M320 96 280 142M320 96 360 142') +
      P('M440 96V142') +
      L(250, 152, 470, 152, 'faint') +
      Tx(372, 26, 'TP', 26) + Tx(306, 88, "T′", 24) + Tx(426, 88, 'v′', 24) +
      Tx(268, 162, 'VP', 22, 'a') + Tx(428, 162, 'DP', 22, 'a')
    ),
    // 2 Head movement: T hops up to C along a drawn arc.
    reset(
      P('M300 30v-14M300 30 230 80M300 30 370 80', 'a') +
      P('M230 98 190 146M230 98 270 146') +
      P('M370 98V146') +
      P('M268 156Q230 196 190 158', 'a') +
      Tx(292, 26, 'CP', 26) + Tx(214, 90, 'C′', 24) + Tx(356, 90, 'TP', 24) +
      Tx(176, 168, 'C', 22, 'a') + Tx(262, 168, 'T', 22, 'a') + Tx(356, 168, 'V', 22)
    ),
    // 3 A-movement: a subject climbing from spec-VP to spec-TP.
    reset(
      P('M300 28 230 78M300 28 370 78', 'a') +
      P('M370 96 330 142M370 96 410 142') +
      P('M240 96V120', 'faint') +
      P('M410 150Q400 196 240 160 L246 170 M240 160 L252 156', 'a') +
      Tx(286, 24, 'TP', 26) + Tx(214, 90, 'DP', 24, 'a') + Tx(356, 90, 'T′', 24) +
      Tx(316, 158, 'T', 22) + Tx(394, 158, 'VP', 22) + Tx(222, 176, 'tᵢ', 20, 'faint')
    ),
    // 4 Phases: nested boxes, an edge and a wh-word stepping out.
    reset(
      P('M180 40h240v110h-240z', 'faint') +
      P('M230 66h140v60h-140z', 'a') +
      P('M200 100Q240 36 300 56 T 410 40', 'a') +
      Tx(188, 34, 'CP', 22) + Tx(238, 88, 'vP', 22, 'a') + Tx(268, 112, 'VP', 20) +
      Tx(430, 52, 'what', 24, 'a')
    ),
  ];
})();
