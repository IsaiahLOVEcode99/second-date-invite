(() => {
  "use strict";

  // Each jagged seam is shared by its two neighbors. The glazed pattern lines up
  // on the intact dish and stays attached to the individual ceramic pieces.
  const seams = [
    [[-6,-9],[-6,-15],[-13,-22],[-15,-39]],
    [[5,-8],[12,-10],[13,-18],[32,-37]],
    [[11,5],[17,2],[27,9],[43,7]],
    [[2,11],[8,17],[9,25],[18,42]],
    [[-7,10],[-7,17],[-16,22],[-31,40]],
    [[-8,-1],[-15,-4],[-23,1],[-43,-6]]
  ];
  const corners = [[4,-50],[48,-20],[46,38],[-4,52],[-47,28],[-42,-38]];
  const throws = [[-9,-10,-42],[11,-9,32],[21,-3,65],[12,7,54],[-13,8,-46],[-20,-2,-68]];
  const paths = seams.map((line, i) => {
    const next = seams[(i + 1) % seams.length];
    const edges = [[0,1], ...line, corners[i], ...next.slice().reverse()];
    return 'M' + edges.map(point => point.join(' ')).join('L') + 'Z';
  });
  const masks = paths.map((path, i) => '<clipPath id="rg-ceramic-' + i + '"><path d="' + path + '"/></clipPath>').join('');
  const shards = throws.map(([x, y, rotation], i) =>
    '<g class="rg-piece" style="--rg-x:' + x + 'px;--rg-lift:' + y + 'px;--rg-fall:' + (66 + i * 4) + 'px;--rg-spin:' + rotation + 'deg"><g clip-path="url(#rg-ceramic-' + i + ')"><use href="#rg-glaze"/><path class="rg-cut" d="' + paths[i] + '"/></g></g>'
  ).join('');
  const band = Array.from({ length: 12 }, (_, i) =>
    '<path transform="rotate(' + (i * 30) + ')" d="M-1.8-25.5q1.7-2.2 3.6 0" fill="none" stroke="#bd7450" stroke-width=".85"/>'
  ).join('');
  const crack = seams.map(line => 'M0 1L' + line.map(p => p.join(' ')).join('L')).join('');

  let instance = 0;
  const svg = `<svg class="rg-film" viewBox="0 0 360 350" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <g id="rg-glaze" stroke="none">
          <circle r="33" fill="#fff3d8" stroke="#85432f" stroke-width="1.75"/>
          <circle r="29.6" fill="none" stroke="#a75232" stroke-width="1.2"/>
          <circle r="22.8" fill="none" stroke="#cf9670" stroke-width=".7"/>
          ${band}
          <g fill="#b6603d"><path d="M-2 8Q-9 3-13-4q9 0 11 9-2-12 2-17 4 6 1 14 4-9 12-11-1 10-11 15Z"/><path d="M-1 9q4-2 8-2-2 5-7 5Z"/></g>
          <path d="M-3 13Q0 7 1-3m-3 8-6-5" fill="none" stroke="#99543a" stroke-width="1.3"/>
        </g>
        <clipPath id="rg-face-mask"><circle r="32.8"/></clipPath>
        ${masks}
      </defs>
      <ellipse cx="173" cy="274" rx="135" ry="9" fill="#edc5a6"/>
      <path d="M24 276q78 2 120 0m98-1q30 1 68-1m-234 5 16 1m178-1 12-.5" class="rg-floor"/>
      <g class="rg-stand">
        <path d="m202 204-3 62h5l5-62m21 0 6 62h5l-4-63" fill="#d59063"/>
        <path d="M191 201q25-2 51 0v6q-21 2-51 0Z" fill="#eeb487"/>
        <path d="m207 201 4-11m14 11 1-9" fill="none"/>
      </g>
      <g transform="translate(217 174) rotate(8) scale(.74 1)"><use class="rg-on-stand" href="#rg-glaze"/></g>
      <g class="rg-actor">
        <g class="rg-back-leg">
          <path d="M119 202q13-2 19 3l-6 33 12 26-11 6-20-29q-2-3-1-8Z" fill="#aa684c"/>
          <path d="m131 264 12-3 4 4q1 4 10 5 4 1 4 5l-24 1-6-5Z" fill="#6e4735"/>
        </g>
        <g class="rg-front-leg">
          <path d="m103 199 25 2-10 39-12 27-13-3 9-31Z" fill="#bf7955"/>
          <path d="m93 262 15 2-2 6q7 0 11 4l-1 3-27-1 1-6Z" fill="#76503c"/>
          <path d="m105 218 8 3m-16 32 8 3" class="rg-seam"/>
        </g>
        <g class="rg-torso">
          <path d="M102 151q9-8 23-10l11 7 8 13-9 45q-20 10-39 0l2-24-7-12Z" fill="#e29466"/>
          <path d="m105 147 6-2 5 20 10-2 1-20 7 4-1 20 3 11-5 23-30 2 1-26Z" fill="#cf8862"/>
          <path d="m111 174 16-1-1 10q-7 4-13 0Z" fill="#e8a77e"/>
          <path d="m102 202 28-1m-7-4 3-11" class="rg-seam"/>
          <path d="m95 157-10 23 9 19 5-4-4-17 8-14" fill="#e5a47e"/>
          <path d="m90 194 6-4 6 8-1 6-5 3-5-4Z" fill="#985434"/>
          <g class="rg-head">
            <path d="m113 137 2 11q6 5 14 0l-3-16" fill="#b96f51"/>
            <path d="M106 118q-3-18 15-21 16-3 22 13l-1 11 5 7-5 3q-2 12-11 12-13-2-18-11Z" fill="#d99069"/>
            <path d="M107 125q-6-1-7-12-7-1-8-8-1-9 7-13 8-4 14 5 11-7 22-1 6 4 6 11-5 2-12-4-2 8-14 10l-3 10Z" fill="#704635"/>
            <path d="m104 116 16-3m0 1 22-2 1 7q-4 4-8 3l-3-3-3 4-7-1Z" fill="#f8d5a9"/>
            <path d="m138 132-5 1" class="rg-seam"/>
          </g>
          <g transform="translate(131 151)"><g class="rg-upper">
            <path d="M-6-5q7-6 14-4l29 3 5 5-6 10L6 9Q-6 8-6-5Z" fill="#e4976a"/>
            <path d="m26-6-2 15" class="rg-seam"/>
            <g transform="translate(41 0)"><g class="rg-fore">
              <path d="M-3-5q5-3 11-1l24 1 1 9-24 2q-10 1-12-4Z" fill="#df9874"/>
              <path d="m26-6 12-1 6 3 2 6-3 4-10-1-7-2Z" fill="#b66a45"/>
              <g transform="translate(39 0)"><g class="rg-counter"><g transform="translate(19 -9)"><g class="rg-held"><use href="#rg-glaze" transform="scale(.74 1)"/></g></g></g></g>
              <path d="m36-3 7 1m-7 3 5 1" class="rg-seam"/>
            </g></g>
          </g></g>
        </g>
      </g>
      <g class="rg-speed" fill="none" stroke="#bb6842" stroke-width="2.3"><path d="m89 80 24 18m122-28-11 18m69 10-24 8m-207 86 30-5m192 47-19-12"/></g>
      <g class="rg-flying"><use href="#rg-glaze"/></g>
      <g transform="translate(180 160) scale(4.45)">
        <path class="rg-cracks" clip-path="url(#rg-face-mask)" fill="none" stroke="#90553d" stroke-width=".75" d="${crack}"/>
        <g class="rg-broken">${shards}</g>
      </g>
    </svg>`;
  window.dateScenes = window.dateScenes || {};
  window.dateScenes.rage = {
    duration: 3200,
    get svg() {
      const prefix = "rg" + (++instance) + "-";
      return svg.replace(/(id="|href="#|url\(#)rg-/g, (_, marker) => marker + prefix);
    }
  };
})();
