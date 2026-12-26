/* The players' characters, drawn as SVG. Each "look" number is a body, a colour and a face. */
(function (root) {
  'use strict';

  const INK = '#2b1230';
  const COLOURS = ['#ff6b5e', '#2bb7a9', '#8a97ff', '#a9e8a4', '#ff9cc2', '#ff8a2b', '#b48cf0', '#7fd0f5'];
  // [outline, height of the eyes]
  const BODIES = [
    ['M12 112V58a38 38 0 0 1 76 0v54z', 58],
    ['M22 112V36a28 28 0 0 1 56 0v76z', 40],
    ['M7 112V54a18 18 0 0 1 18-18h50a18 18 0 0 1 18 18v58z', 62],
    ['M5 112C20 92 28 18 50 18s30 74 45 94z', 58],
    ['M10 112V48a20 20 0 0 1 40 0a20 20 0 0 1 40 0v64z', 60],
    ['M15 112C4 72 22 26 56 26c34 0 36 46 30 86z', 56],
  ];
  const MOUTHS = [
    'M42 0q8 8 16 0', 'M44 2h12', 'M43 0q7 10 14 0z', 'M44 4q6-6 12 0', 'M42 1q4 5 8 0q4 5 8 0', 'M46 1a4 4 0 1 0 8 0a4 4 0 1 0-8 0z',
  ];

  const eyes = (kind, y, look) => [39, 61].map((x) => {
    if (kind === 0) return `<circle cx="${x}" cy="${y}" r="8.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x + look}" cy="${y}" r="3.8" fill="${INK}"/>`;
    if (kind === 1) return `<ellipse cx="${x + look / 2}" cy="${y}" rx="4" ry="5.5" fill="${INK}"/>`;
    return `<circle cx="${x}" cy="${y}" r="8.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x + look}" cy="${y + 2}" r="3.8" fill="${INK}"/><path d="M${x - 9} ${y - 1}a9 9 0 0 1 18 0z" fill="${INK}"/>`;
  }).join('');

  const disguise = (y) => `<g class="disguise">
    <g fill="#fff" fill-opacity=".12" stroke="${INK}" stroke-width="4"><circle cx="37" cy="${y}" r="12"/><circle cx="63" cy="${y}" r="12"/></g>
    <path d="M25 ${y - 2}l-9-4M75 ${y - 2}l9-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path transform="translate(50 ${y + 15})" fill="${INK}" d="M0 0C-4-7-15-7-19 2c-2 5-8 5-12 0 1 14 24 16 31 5 7 11 30 9 31-5-4 5-10 5-12 0C15-7 4-7 0 0z"/></g>`;

  /** options: { disguised: bool, look: -3..3 (where the eyes point) } */
  root.face = function face(id, { disguised = false, look = 0 } = {}) {
    const [body, y] = BODIES[id % BODIES.length];
    const colour = COLOURS[id % COLOURS.length];
    return `<svg class="face${disguised ? ' disguised' : ''}" viewBox="0 0 100 112" aria-hidden="true" focusable="false">
      <path d="${body}" fill="${colour}"/>${eyes((id * 2 + Math.floor(id / 3)) % 3, y, look)}
      <path class="mouth" transform="translate(0 ${y + 17})" d="${MOUTHS[(id * 5 + 1) % MOUTHS.length]}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${disguise(y)}</svg>`;
  };
})(globalThis);
