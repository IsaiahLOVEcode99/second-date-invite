(() => {
  "use strict";

  // Each skate is attached to its leg, so the blade travels with the stride.
  function skate(x, y, angle = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <path class="ss-boot" d="M-6-9h10l2 7c2 2 7 2 9 4 2 3 0 5-3 5H-8l-1-4 2-6Z"/>
      <path class="ss-stitch" d="m2-5 5 1m-4 2 5 1M-6 7v3m15-3v3"/>
      <path class="ss-blade" d="M-11 10q8 1 23 0 5 0 7-4"/>
    </g>`;
  }

  const art = `
    <svg class="skate-scene" viewBox="0 0 360 350" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <g class="ss-rink">
        <path class="ss-glass" d="M-4 131Q156 98 364 112v20Q171 119-4 153Z"/>
        <path class="ss-glass-line" d="M-4 128q167-32 369-19M-4 153q153-31 369-19M18 126v22m42-29v22m73-31v21m101-26v22m82-20v20"/>
        <path class="ss-ice-line" d="M-9 194q45-14 93-19m138-22q64-3 151-2M-8 293c40 16 68 17 106 15m151-35q42-10 116-10"/>
        <path class="ss-light" d="m28 170 39-5m221-18 33-1M6 276l29 4m268-38 35-3"/>
      </g>

      <g class="ss-duo">
        <g class="ss-tracks">
          <path d="M-132 255c58-23 69 18 127 40 35 13 84 7 113-21"/>
          <path d="M-100 261c54-15 68 27 107 34 16 4 37 5 50 2"/>
          <path d="M-34 244c57 25 100 48 150 39 37-6 59-15 91-31"/>
        </g>

        <g class="ss-bob">
          <!-- Trailing skater in a cream coat and berry scarf. -->
          <g class="ss-step ss-push" style="transform-origin:105px 197px">
            <path class="ss-far-leg" d="m100 187 17 7c-9 18-16 28-26 36l-27 17-7-10 22-19Z"/>
            ${skate(61, 243, -16)}
          </g>
          <g class="ss-step ss-glide-leg" style="transform-origin:116px 196px">
            <path class="ss-pants" d="m107 191 17-1 14 28c2 4 2 6 0 11l-15 34-11-3 10-34-21-24Z"/>
            ${skate(118, 262, 2)}
          </g>
          <g class="ss-free-arm" style="transform-origin:117px 152px">
            <path class="ss-mitten" d="m75 177-6 3-4 4q-1 3 4 2l4-2q1 4 4 1l5-6Z"/>
            <path class="ss-ivory" d="M118 147q8 5 2 15l-23 12-18 8-5-10 18-10Z"/>
          </g>
          <path class="ss-ivory" d="M115 143q9-7 18 0 3 6 1 16l-7 38q-14 9-30-1l8-36Z"/>
          <path class="ss-stitch" d="m124 154-10 39m-10-16 8 2-5 5m-9 9q13 7 28 1"/>
          <path class="ss-skin" d="m119 134 11 2-1 11-12-1Z"/>
          <path class="ss-skin" d="M114 121q1-13 13-13 13-1 14 13l-1 4 3 5-4 2q-1 8-9 8-13-1-16-19Z"/>
          <path class="ss-hair" d="M114 129q-8-5-7-15 2-9 9-12 11-6 20 0 6 4 5 11-5 3-11 1-3 7-11 10l1 8-5 3Z"/>
          <path class="ss-hair" d="M112 119c-3 0-6 1-8 6-2 7-9 10-16 7 2 8 13 11 21 4 3-3 5-9 6-14Z"/>
          <path class="ss-headband" d="M116 112q5-13 15-11"/>
          <ellipse class="ss-earmuff" cx="116" cy="121" rx="5.2" ry="7"/>
          <circle class="ss-dot" cx="136" cy="123" r="1.2"/>
          <path class="ss-stitch" d="M136 133q2 1 3-1"/>
          <g class="ss-scarf-tail" style="transform-origin:116px 143px">
            <path class="ss-berry" d="M118 139c-11 5-20-1-29-7 1 7 3 14 9 17l-4 3c10 4 17-2 24-6Z"/>
          </g>
          <path class="ss-berry" d="m117 137 15 2 1 7-17-2Z"/>
          <path class="ss-ivory" d="M127 148q6-4 10 2l13 15 15-1 2 8-21 3q-3 0-5-3l-15-15"/>
          <path class="ss-mitten" d="m164 165 7-2 6 2q1 3-2 6l-9 2Z"/>

          <!-- Leading skater glances back toward their joined hands. -->
          <g class="ss-step ss-push ss-offset" style="transform-origin:208px 184px">
            <path class="ss-far-leg" d="m203 177 15 9-16 30-29 26-9-7 24-29Z"/>
            ${skate(169, 238, -18)}
          </g>
          <g class="ss-step ss-glide-leg ss-offset" style="transform-origin:219px 182px">
            <path class="ss-pants" d="m210 176 18 3 11 34q1 4-1 9l-15 32-12-3 10-34-16-27Z"/>
            ${skate(218, 252, 1)}
          </g>
          <g class="ss-free-arm ss-offset" style="transform-origin:223px 138px">
            <path class="ss-ivory" d="M224 132q6-4 10 3l12 13 21-6 3 8-25 10q-3 1-6-2l-16-16Z"/>
            <path class="ss-mitten" d="m267 142 6-5q3-2 3 1l-2 3 6-2q4 1-1 5l-9 6Z"/>
          </g>
          <path class="ss-jacket" d="m205 130 14-3q12 2 13 12l-2 44q-10 7-29 2l-4-5 2-37Z"/>
          <path class="ss-stitch" d="m213 135 3 46m6-29 5-2m-25 24 6 1-3 5M201 180q16 6 29-1"/>
          <path class="ss-skin" d="m207 119 12 1 1 11q-5 4-12 0Z"/>
          <path class="ss-skin" d="M198 103q1-13 13-13 13 1 14 13l-4 11q-2 11-12 10-8 0-10-10l-4-2 3-5Z"/>
          <path class="ss-hair" d="M201 97q5-9 15-7 9 1 11 10 0 9-6 14l-3-11q-3-5-8-4l-10 3Z"/>
          <path class="ss-hat" d="M197 98q-1-15 9-19 11-4 18 8l3 12-8 3q-8-4-22 1Z"/>
          <path class="ss-ivory" d="M195 97q13-4 31-1l2 7q-18-4-32 2Z"/>
          <path class="ss-stitch" d="m202 98 1 4m5-5 1 4m6-4v4m6-3v4M199 115q2 2 5 1"/>
          <circle class="ss-dot" cx="201" cy="108" r="1.2"/>
          <path class="ss-ivory" d="M207 133q7 0 4 9l-15 18q-2 3-5 4l-15 6-4-8 14-8Z"/>
          <path class="ss-mitten" d="m174 161 3 8-6 3-6-2q-3-3 1-5l3-1q-3-3 0-4Z"/>
        </g>
      </g>
      <path class="ss-sweep" d="M-3 368c70-22 139-60 202-117 64-59 104-66 170-82v380H-3Z"/>
    </svg>`;

  window.dateScenes = window.dateScenes || {};
  window.dateScenes.skate = { duration: 3100, svg: art };
})();
