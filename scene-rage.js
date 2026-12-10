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
  const offsets = [[-.55,-1.55,-.55],[1.25,-1.3,.65],[1.65,.25,.7],[.45,1.55,.65],[-1.1,1.4,-.65],[-1.65,-.35,-.7]];
  const paths = seams.map((line, i) => {
    const next = seams[(i + 1) % seams.length];
    const edges = [[0,1], ...line, corners[i], ...next.slice().reverse()];
    return 'M' + edges.map(point => point.join(' ')).join('L') + 'Z';
  });
  const masks = paths.map((path, i) => '<clipPath id="rg-ceramic-' + i + '"><path d="' + path + '"/></clipPath>').join('');
  const shards = offsets.map(([x, y, rotation], i) =>
    '<g class="rg-piece" style="--rg-dx:' + x + 'px;--rg-dy:' + y + 'px;--rg-tilt:' + rotation + 'deg"><g clip-path="url(#rg-ceramic-' + i + ')"><use href="#rg-glaze"/><path class="rg-cut" clip-path="url(#rg-face-mask)" d="' + paths[i] + '"/></g></g>'
  ).join('');
  const band = Array.from({ length: 12 }, (_, i) =>
    '<path transform="rotate(' + (i * 30) + ')" d="M-1.8-25.5q1.7-2.2 3.6 0" fill="none" stroke="#bd7450" stroke-width=".85"/>'
  ).join('');
  const crack = seams.map(line => 'M0 1L' + line.map(p => p.join(' ')).join('L')).join('');

  const glaze = `<g stroke="none">
          <circle r="33" fill="#fff3d8" stroke="#85432f" stroke-width="1.75"/>
          <circle r="29.6" fill="none" stroke="#a75232" stroke-width="1.2"/>
          <circle r="22.8" fill="none" stroke="#cf9670" stroke-width=".7"/>
          ${band}
          <g fill="#b6603d"><path d="M-2 8Q-9 3-13-4q9 0 11 9-2-12 2-17 4 6 1 14 4-9 12-11-1 10-11 15Z"/><path d="M-1 9q4-2 8-2-2 5-7 5Z"/></g>
          <path d="M-3 13Q0 7 1-3m-3 8-6-5" fill="none" stroke="#99543a" stroke-width="1.3"/>
        </g>`;
  const poster = `<svg class="rg-poster" viewBox="0 0 360 225" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="179" cy="181" rx="119" ry="8" fill="#edc5a6"/>
    <g fill="none" stroke="#b07857" stroke-width="1.3" stroke-linecap="round">
      <path d="M36 183q31 1 43-1m148 3q51 2 88-2m-57 7 12-.5"/>
      <path d="m107 65-8-5m10 15-11-1m141-31 6-7m0 17 10-3" stroke="#c98963"/>
    </g>
    <g stroke="#855136" stroke-width="2.2" stroke-linejoin="round">
      <path fill="#cd9265" d="m160 145-3 35 8 1 9-34m29-2 9 36h8l-4-36"/>
      <path fill="#e0a675" d="M149 143q31-3 76 0l1 6q-40 2-78-1z"/>
    </g>
    <g transform="translate(187 99) rotate(9) scale(1.65 1.94)">${glaze}</g>
    <g stroke="#855136" stroke-width="2.4" stroke-linecap="round">
      <path fill="#e1ad84" d="m155 158 3-20q1-3 4 0l-1 20zm49 1-1-19q1-2 4-1l4 18z"/>
    </g>
    <g transform="translate(52 169) rotate(-12)" stroke="#8c533a" stroke-width="2.2" stroke-linejoin="round">
      <path fill="#d99b70" d="M0 0q-2 3 0 5l70-1 1-7z"/>
      <path d="m8 2 38-2" fill="none" stroke="#ac724f" stroke-width="1"/>
      <path fill="#d18e60" d="m65-15 17-2 3 4v27l-4 2-17-1-3-5 1-20z"/>
      <path d="m66-12-1 22m12-23 1 25" stroke="#eebe90" stroke-width="2.4"/>
    </g>
  </svg>`;

  let instance = 0;
  const svg = `<svg class="rg-film" viewBox="0 0 360 350" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <g id="rg-glaze">${glaze}</g>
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
          <path d="M119 202q13-2 19 3l-6 33 12 26-11 6-20-29q-2-3-1-8Z" fill="#986255"/>
          <path d="m131 264 12-3 4 4q1 4 10 5 4 1 4 5l-24 1-6-5Z" fill="#6e4735"/>
        </g>
        <g class="rg-front-leg">
          <path d="m103 199 25 2-10 39-12 27-13-3 9-31Z" fill="#ab745e"/>
          <path d="m93 262 15 2-2 6q7 0 11 4l-1 3-27-1 1-6Z" fill="#76503c"/>
          <path d="m105 218 8 3m-16 32 8 3" class="rg-seam"/>
        </g>
        <g class="rg-torso">
          <path d="M102 151q9-8 23-10l11 7 8 13-9 45q-20 10-39 0l2-24-7-12Z" fill="#f9e9ce"/>
          <path d="m105 147 6-2 5 20 10-2 1-20 7 4-1 20 3 11-5 23-30 2 1-26Z" fill="#efd5b8"/>
          <path d="m111 174 16-1-1 10q-7 4-13 0Z" fill="#a75e62"/>
          <path d="m102 202 28-1m-7-4 3-11" class="rg-seam"/>
          <path d="m95 157-10 23 9 19 5-4-4-17 8-14" fill="#dba583"/>
          <path d="m90 194 6-4 6 8-1 6-5 3-5-4Z" fill="#914953"/>
          <g class="rg-head"><g transform="translate(121 144) scale(1.1) translate(-121 -144)">
            <path d="M106 153q-5 4-9-1-6 2-7-4-6 0-5-6-6-3-3-8-4-3-1-8-4-4 0-9-3-5 2-8-2-6 4-9-1-6 5-8 0-5 7-6 3-7 9-4 4-6 10-2 6-4 11 0 7-1 9 5 6 1 6 7 5 3 2 9 4 5 0 10l-3 26q1 7-5 9 0 5-6 5-4 5-10 2-5 3-8-2Z" fill="#302724" stroke="#41302b" stroke-width="1.8"/>
            <path d="m113 136 1 12q8 6 16 0l-3-17" fill="#cb9474"/>
            <path d="M106 118q-3-18 15-21 16-3 22 13l-1 12 4 6-4 2q-2 11-11 12-12-1-18-11l-3-4q-4 0-5-4-1-4 1-5Z" fill="#dba583" stroke-width="1.75"/>
            <path d="M104 128q-3-3-3-9-7-3-4-9-3-6 3-9-1-6 6-8 2-6 8-3 6-6 12-2 9-2 12 5 7 0 8 6 5 4 1 8-1 4-5 3 2-3-1-5 0 5-4 6-3 1-4-2 3-3 0-5-1 6-6 7-4 1-4-2 3-1 2-5-1 6-6 8-4 1-3 6 3 5-1 8-1 1-3 0 2-4 0-6-4 0-5-3-2 5 2 7 1 4-2 6Z" fill="#302724" stroke="#382b27" stroke-width="1.4"/>
            <g fill="none" stroke="#6a4f43" stroke-width="1.2">
              <path d="M88 108q-2-5 3-7m0 16q-5-1-3-5m3 14q-5-2-3-6m5 16q-4-4-1-7m4 16q-4-3-1-6m5-11q-4-2-2-7m2-21q-1-5 4-5m12-4q2-4 7-2m0 10q4 2 6-2m4 6q4 1 5-3"/>
            </g>
            <path d="m105 119 12-5" stroke="#6e4142" stroke-width="2.7"/>
            <path d="M116 114q7-3 15-1l2 1 2-2 8-1v7q-2 5-7 4l-3-4-3 5q-7 3-12-1Z" fill="#fff4db" fill-opacity=".42" stroke="#875a4d" stroke-width="1.45"/>
            <g fill="none" stroke="#46302a" stroke-linecap="round">
              <path d="M120 116q4-4 9-1m6-1q3-2 6-1" stroke-width="1.5"/>
              <path d="m124 119 2-1m10-1 2-1" stroke-width="1.4"/>
            </g>
            <path d="M130 133q5 3 10-2-2 6-6 6-2 0-4-4Z" fill="#a65d59" stroke="#89534b" stroke-width=".8"/>
            <path d="m132 133 5-.4" stroke="#fff1dc" stroke-width="1.2"/>
          </g></g>
          <g transform="translate(131 151)"><g class="rg-upper">
            <path d="M-6-5q7-6 14-4l29 3 5 5-6 10L6 9Q-6 8-6-5Z" fill="#f7e6ca"/>
            <path d="m26-6-2 15" class="rg-seam"/>
            <g transform="translate(41 0)"><g class="rg-fore">
              <path d="M-3-5q5-3 11-1l24 1 1 9-24 2q-10 1-12-4Z" fill="#dba583"/>
              <path d="m26-6 12-1 6 3 2 6-3 4-10-1-7-2Z" fill="#aa5a63"/>
              <g transform="translate(39 0)"><g class="rg-counter"><g transform="translate(19 -9)"><g class="rg-held"><use href="#rg-glaze" transform="scale(.74 1)"/></g></g></g></g>
              <path d="m36-3 7 1m-7 3 5 1" class="rg-seam"/>
            </g></g>
          </g></g>
        </g>
      </g>
      <g class="rg-speed" fill="none" stroke="#bb6842" stroke-width="2.3"><path d="m89 80 24 18m122-28-11 18m69 10-24 8m-207 86 30-5m192 47-19-12"/></g>
      <g class="rg-flying"><use href="#rg-glaze"/></g>
      <g transform="translate(180 160) scale(5.1)">
        <path class="rg-cracks" clip-path="url(#rg-face-mask)" fill="none" stroke="#753e32" stroke-width=".85" d="${crack}"/>
        <g class="rg-broken">${shards}</g>
      </g>
    </svg>`;
  window.dateScenes = window.dateScenes || {};
  window.dateScenes.rage = {
    duration: 3200,
    cutCue: "rg-part",
    poster,
    get svg() {
      const prefix = "rg" + (++instance) + "-";
      return svg.replace(/(id="|href="#|url\(#)rg-/g, (_, marker) => marker + prefix);
    }
  };
})();
