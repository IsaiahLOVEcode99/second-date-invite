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

  function emptyBoot(position) {
    return `<g transform="${position}">
      <path class="ss-boot" d="M13 4q15 4 29-1l8 31q3 14 14 22l15 10c8 6 21 4 28 10q5 6-1 12c-10 8-36 7-54 3l-21-5-20 1-5-10q3-18 4-38Z"/>
      <path class="ss-stitch" d="M13 12q15 4 29-2M12 77q12 1 20 0l26 7q33 7 49-3M22 22q-4 28-3 36 1 8 16 12m-2-57q-2 16 1 26"/>
      <path class="ss-stitch" d="m44 20 9 7-7 1 11 5-8 3 12 5-8 3 13 4-9 4 14 3"/>
      <path class="ss-stitch" d="M45 20c-5-3-16-11-14-15 3-6 13 5 14 15 0-8 3-16 6-14 5 2-1 10-6 14l13 2m-14-1-5 9"/>
      <path class="ss-heel-stack" d="m11 80 20 2-2 9-17-1Z"/>
      <path class="ss-boot" d="m15 89-2 10 8 2 5-15m43 8 1 9 8-1-1-9"/>
      <path class="ss-metal" d="M2 95q17 6 44 8 46 4 66-10l-1 6-3 .2.3 2.3-3-.2-.5 2.2c-15 10-41 11-63 8-18-1-32-5-42-9Z"/>
      <path class="ss-edge-glint" d="M10 102q22 6 48 7m6 0 12-1"/>
    </g>`;
  }

  const poster = `<svg class="skate-scene ss-poster" viewBox="0 0 360 225" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <rect width="360" height="225" fill="#e0e8f3"/>
    <path class="ss-glass" d="M-5 69q159-13 370-8v14Q188 69-5 83Z"/>
    <path class="ss-glass-line" d="M-5 69q159-13 370-8M-5 83q177-12 370-8m-314-9v13m269-19v13"/>
    <path class="ss-tracks" d="M25 158c-35 31 12 55 74 45 47-7 73-23 125-22m-187-10c-15 18 14 31 48 26m186-26q26-6 55-5"/>
    ${emptyBoot("translate(76 48) rotate(-10 53 95) scale(.96)")}
    ${emptyBoot("translate(151 53) rotate(4 53 95) scale(1.19)")}
  </svg>`;

  // One skeleton drives both layers. Only the raised boot draws in front of
  // the couple as its heel comes around toward the camera.
  function ayeshaRig(content) {
    return `<g class="ss-orbit ss-orbit-a"><g class="ss-spiral">${content}</g></g>`;
  }
  function rearLeg(content) {
    return `<g class="ss-lift" style="transform-origin:105px 194px">${content}</g>`;
  }

  const art = `
    <svg class="skate-scene" viewBox="0 0 360 350" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <g class="ss-rink">
        <path class="ss-glass" d="M-2000 173Q-540 169-4 131Q156 98 364 112Q680 130 2360 76v20Q680 150 364 132Q171 119-4 153Q-540 190-2000 196Z"/>
        <path class="ss-glass-line" d="M-2000 171Q-540 166-4 128q167-32 369-19Q680 128 2360 74M-2000 196Q-540 190-4 153q153-31 369-19Q680 150 2360 96M18 126v22m42-29v22m73-31v21m101-26v22m82-20v20"/>
        <path class="ss-ice-line" d="M-9 194q45-14 93-19m138-22q64-3 151-2M-8 293c40 16 68 17 106 15m151-35q42-10 116-10"/>
        <path class="ss-light" d="m28 170 39-5m221-18 33-1M6 276l29 4m268-38 35-3"/>
      </g>

      <g class="ss-turn-marks">
        <path pathLength="1" d="M115 267c-42-14-21-31 30-37 45-6 113 2 122 17 12 17-34 30-94 30-27 0-56-3-72-11"/>
        <path pathLength="1" d="M126 271c-35-12-27-21-8-29m109-8c35 7 41 16 28 23"/>
      </g>
      <g class="ss-duo">
        <g class="ss-tracks">
          <path d="M-132 255c58-23 69 18 127 40 35 13 84 7 113-21"/>
          <path d="M-100 261c54-15 68 27 107 34 16 4 37 5 50 2"/>
          <path d="M-34 244c57 25 100 48 150 39 37-6 59-15 91-31"/>
        </g>

        <g class="ss-bob">
          <!-- Ayesha reaches for Isaiah while pushing off with her far foot. -->
          ${ayeshaRig(`<g class="ss-ayesha">
          ${rearLeg(`
            <path class="ss-far-leg" d="m100 187 17 7c-9 18-16 28-26 36l-27 17-7-10 22-19Z"/>
          `)}
          <g class="ss-support" style="transform-origin:114px 194px">
            <path class="ss-pants" d="m107 191 17-1 14 28c2 4 2 6 0 11l-15 34-11-3 10-34-21-24Z"/>
            ${skate(118, 262, 2)}
          </g>
          <g class="ss-spiral-arm" style="transform-origin:117px 152px">
            <path class="ss-mitten" d="m75 177-6 3-4 4q-1 3 4 2l4-2q1 4 4 1l5-6Z"/>
            <path class="ss-ivory" d="M118 147q8 5 2 15l-23 12-18 8-5-10 18-10Z"/>
          </g>
          <path class="ss-hair" d="M114 104q4-6 9-4 5-4 10 0 5-2 7 3 5 1 4 7 4 5 0 9 4 7 0 11 4 6-1 10 1 6-5 7-3 6-9 3-5 3-9-1-6 3-10-2-6 2-9-3-5-1-4-6-4-4 0-9-2-4 2-8-1-5 3-8-1-6 5-8 0-4 7-4Z"/>
          <path class="ss-curl-mark" d="M104 122q-3 4 0 7m-3 7q-1 4 3 5m4-27q-3 2-2 5m33 18q2 4-2 6"/>
          <path class="ss-ivory" d="M115 143q9-7 18 0 3 6 1 16l-7 38q-14 9-30-1l8-36Z"/>
          <path class="ss-stitch" d="m124 154-10 39m-10-16 8 2-5 5m-9 9q13 7 28 1"/>
          <path class="ss-skin" d="m119 134 11 2-1 11-12-1Z"/>
          <path class="ss-skin" d="M114 121q1-13 13-13 13-1 14 13l-1 4 3 5-4 2q-1 8-9 8-13-1-16-19Z"/>
          <path class="ss-hair" d="M111 131c-4-5-2-9-3-14-1-7 3-13 9-15q7-5 14-1 7-1 10 5 4 3 2 9-1 3-4 2-2 2-4 0-4 3-6-1-3 5-6 0-2 9-5 10 3 6-1 9 2 6-4 8-5-3-2-7-3-3 0-5Z"/>
          <path class="ss-curl-mark" d="M118 107q3-4 6-1m4 2q3-2 5 1m-20 18q2-3 1-5m21-16q4 0 4 4"/>
          <path class="ss-brow" d="M132 121q3-2 6-1"/>
          <circle class="ss-dot" cx="136" cy="123.5" r="1.05"/>
          <path class="ss-cheek" d="M132 130l2-.5"/>
          <path class="ss-smile" d="M132 132.5q3 3 6 0"/>
          <g class="ss-scarf-tail" style="transform-origin:116px 143px">
            <path class="ss-berry" d="M118 139c-11 5-20-1-29-7 1 7 3 14 9 17l-4 3c10 4 17-2 24-6Z"/>
          </g>
          <path class="ss-berry" d="m117 137 15 2 1 7-17-2Z"/>
          <path class="ss-ivory" d="M127 148q6-4 10 2l13 15 15-1 2 8-21 3q-3 0-5-3l-15-15"/>
          <path class="ss-mitten" d="m164 165 7-2 6 2q1 3-2 6l-9 2Z"/>

          </g>`)}
          <!-- Heads and front blades share a 63:76 height ratio; the mittens meet at (171,169). -->
          <g class="ss-orbit ss-orbit-i"><g class="ss-counter"><g class="ss-isaiah" transform="translate(-24 -28) scale(1.145)">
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
          <path class="ss-jacket" d="m203 129 8-2 9-1 9 3q9 2 8 11l-7 43q-10 7-29 2l-4-5-1-37q-1-9 7-14Z"/>
          <path class="ss-ivory" d="m206 128 7 2 8-3-5 12Z"/>
          <path class="ss-stitch" d="m213 135 3 46m6-29 5-2m-25 24 6 1-3 5M201 180q16 6 29-1"/>
          <path class="ss-skin" d="m207 119 12 1 1 11q-5 4-12 0Z"/>
          <path class="ss-skin" d="M198 103q1-13 13-13 13 1 14 13l-4 11q-2 11-12 10-8 0-10-10l-4-2 3-5Z"/>
          <path class="ss-fade" d="M197 99q-2-9 4-12 14-7 22 2 6 6 4 15l-5 9-4-1-1-10q-5-4-10-3Z"/>
          <path class="ss-hair" d="M196 96q-3-3 0-6-2-3 1-5-1-4 3-4 1-4 5-3 4-4 7-1 4-2 7 1 5-1 6 4 4 1 3 6 4 3 0 7-1 5-5 4-2 3-5 1-3-3-6-3-8-2-13 2Z"/>
          <path class="ss-curl-mark" d="M199 87q2-3 5-2m5-3q3-2 5 1m5 1q3 0 4 3"/>
          <path class="ss-brow" d="M198 103q2-1 5 0m3 .5q4-2 8-.5"/>
          <path class="ss-specs" d="m195 105 8-1 1 5q-3 2-6 1Zm10-.5 10-.5-1 5q-6 3-8 0Zm-1 2 2-.5m9-1.5 7-2"/>
          <circle class="ss-dot" cx="200.5" cy="106.5" r=".88"/>
          <circle class="ss-dot" cx="209" cy="106.5" r=".88"/>
          <path class="ss-facial-hair" d="M198.8 115.8q2.6-2.7 4.6-1.2l2 .8-2.3 1.1-2-1-2.3 1Z"/>
          <path class="ss-facial-hair" d="M200 119.1q4 3.5 8 .6l2.1-2.4-.2 3.3q-3.5 5.6-8.3 1.3Z"/>
          <path class="ss-ivory" d="M207 133q7 0 4 9l-15 22q-2 3-5 4l-15 6-4-8 14-8Z"/>
          <path class="ss-mitten" d="m174 165 3 8-6 3-6-2q-3-3 1-5l3-1q-3-3 0-4Z"/>
          </g></g></g>
          ${ayeshaRig(rearLeg(`<g transform="translate(61 237) rotate(-13)">
            <g class="ss-heel-lens">${emptyBoot("scale(.245) translate(-27 -12)")}</g>
          </g>`))}
        </g>
      </g>
    </svg>`;

  window.dateScenes = window.dateScenes || {};
  window.dateScenes.skate = { duration: 5800, cutCue: "ss-heel-to-camera", poster, svg: art };
})();
