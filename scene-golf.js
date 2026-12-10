(() => {
  "use strict";

  const duration = 4600;
  const svgPoint = ([x, y]) => `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;
  const rotate = degrees => `rotate(${degrees.toFixed(2)}deg)`;
  function turn([x, y], angle) {
    const rad = angle * Math.PI / 180;
    return [x * Math.cos(rad) - y * Math.sin(rad), x * Math.sin(rad) + y * Math.cos(rad)];
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const at = (base, offset, angle) => add(base, turn(offset, angle));

  // Solve elbow and knee positions from the planted hand or foot. The club face,
  // both grips, and ball consequently use the same coordinate system at impact.
  function joint(a, b, upper, lower, bend) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.max(.01, Math.hypot(dx, dy));
    const along = Math.min(upper, Math.max(0, (upper * upper - lower * lower + d * d) / (2 * d)));
    const height = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
    return [a[0] + (dx * along - dy * height) / d, a[1] + (dy * along + dx * height) / d];
  }
  function bone(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return svgPoint(a) + ' ' + rotate(Math.atan2(dy, dx) * 180 / Math.PI) + ` scaleX(${(Math.hypot(dx, dy) / 40).toFixed(4)})`;
  }

  // t, stage entrance, hip, torso lean, near/far ankle, club grip, shaft angle,
  // and optional free-hand targets. A null target is attached to its club grip.
  const poses = [
    [0,-205,[126,208],0,[109,273],[146,271],[181,176],8,[146,197],[105,194]],
    [8,-205,[126,208],0,[109,273],[146,271],[181,176],8,[146,197],[105,194]],
    [13,-148,[125,205],2,[141,267],[106,272],[181,176],8,[113,188],[151,191]],
    [18,-92,[123,209],1,[103,273],[146,268],[181,176],8,[147,193],[110,189]],
    [23,-36,[122,205],2,[142,268],[110,273],[181,176],8,[116,186],[151,191]],
    [27,0,[121,211],8,[106,273],[145,273],[181,176],8,[145,190],[151,194]],
    [31,0,[122,213],11,[106,273],[145,273],[181,176],8,[173,178],[166,185]],
    [34,0,[122,213],12,[106,273],[145,273],[181,176],8,null,null],
    [39,0,[121,214],13,[106,273],[145,273],[181,176],8,null,null],
    [100,0,[121,214],13,[106,273],[145,273],[181,176],8,null,null]
  ];

  const tracks = new Map();
  function frame(name, t, transform) {
    if (!tracks.has(name)) tracks.set(name, []);
    tracks.get(name).push({ t, transform });
  }
  for (const [t, walk, hip, lean, nearFoot, farFoot, grip, tilt, freeNear, freeFar] of poses) {
    const wing = Math.max(0, Math.min(1, (27 - t) / 19));
    const entrance = wing ? `translate(calc(${walk}px - ${wing.toFixed(4)} * var(--scene-wing, 0px)),0px)` : svgPoint([walk, 0]);
    frame('body', t, entrance);
    frame('trunk', t, svgPoint(hip) + ' ' + rotate(lean));
    frame('club', t, svgPoint(grip) + ' ' + rotate(tilt));
    for (const [side, foot, freeHand, root, legX] of [
      ['near', nearFoot, freeNear, [11, -62], -8],
      ['far', farFoot, freeFar, [-3, -62], 7]
    ]) {
      const shoulder = at(hip, root, lean);
      const wrist = freeHand || at(grip, [0, side === 'near' ? 0 : 8], tilt);
      const elbow = joint(shoulder, wrist, 37, 36, side === 'near' ? 1 : -1);
      const leg = add(hip, [legX, -1]);
      const knee = joint(leg, foot, 39, 36, -1);
      frame(side + 'UpperArm', t, bone(shoulder, elbow));
      frame(side + 'Forearm', t, bone(elbow, wrist));
      frame(side + 'Hand', t, svgPoint(wrist) + ' ' + rotate(tilt));
      frame(side + 'Thigh', t, bone(leg, knee));
      frame(side + 'Calf', t, bone(knee, foot));
      frame(side + 'Shoe', t, svgPoint(foot));
    }
  }

  function trackRules([name, keys]) {
    const base = `.golf-film .gf-${name}`;
    return `${base}{transform:${keys[0].transform}}.date-cinema.is-playing ${base}{animation:gf-${name} ${duration}ms linear both}` +
      `@keyframes gf-${name}{` + keys.map(({t, transform}) => `${t}%{transform:${transform}}`).join('') + '}';
  }
  function legs(side) {
    return `<g class="gf-${side}-leg">
      <path class="gf-${side}Thigh gf-trousers" d="M-4-10Q10-12 20-10L41-7Q46-5 43 5L39 9 1 10Q-8 7-4-10Z"/>
      <path class="gf-${side}Calf gf-trousers" d="M-3-7Q8-9 15-7L40-5 42 5 0 8Q-6 7-3-7Z"/>
      <g class="gf-${side}Shoe"><path class="gf-shoe" d="M-7-4Q-3-2 3-3l8 4c5 1 8 2 9 5q-1 3-8 3L-7 8q-2-3 0-12Z"/><path class="gf-seam" d="m-6 5 22 2m-9-7-2 2"/></g>
    </g>`;
  }
  function arm(side, handOnly = false) {
    if (handOnly) return `<g class="gf-${side}Hand"><path class="gf-hand" d="M-5-3q0-3 3-3l5 1 3 2v6q-2 4-7 3l-4-4Z"/><path class="gf-finger" d="m0-3 4 1m-3 1 3 1M-3 1l3 2"/></g>`;
    return `<g class="gf-${side}-arm"><path class="gf-${side}UpperArm gf-arm" d="M-1-6Q12-8 19-6l22 2q5 4-1 9L2 7q-8-2-3-13Z"/><path class="gf-${side}Forearm gf-arm" d="M-1-5q7-2 13-1l28 3 1 6-24 3q-18 4-20-2Z"/><path class="gf-${side}UpperArm gf-sleeve" d="M-3-9q10-1 22-1l2 18-19 2q-7-3-5-19Z"/></g>`;
  }

  const svg = `<svg class="golf-film" viewBox="0 0 360 350" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <style>${Array.from(tracks, trackRules).join('')}</style>
    <g class="gf-side-shot">
    <path class="gf-distant" d="M12 225c28 4 40-18 60-20 18-3 30 6 44 5m118-15c16-3 23 1 37-6 18-10 30-12 46-7"/>
    <path class="gf-turf" d="M10 271c16-17 45-22 81-23 44-4 90-19 143-18 52-1 86 8 96 21 12 17-10 28-40 33-34 6-83 13-142 13-54 0-109-2-133-12q-16-6-5-14Z"/>
    <path class="gf-grass" d="m49 268 3 2 2-5m245 10 4-3m-268 13c13 3 27 5 38 5"/>
    <ellipse class="gf-hole" cx="301" cy="258" rx="13" ry="4.6"/>
    <path class="gf-pin" d="m303 257 1-98"/>
    <g class="gf-flag"><path class="gf-paper" d="M304 160c11-6 20 8 38 5-11 11-24 4-38 12Z"/><path class="gf-heartprint" d="M313 168c-2-4 2-7 5-3 3-3 7 0 5 3-1 2-4 4-6 5-1-1-3-3-4-5Z"/></g>
    <g class="gf-body">
      ${legs('far')}
      ${arm('far')}
      ${legs('near')}
      <g class="gf-trunk">
        <path class="gf-neck" d="m-4-80 3 23 16-1-2-24Z"/>
        <path class="gf-shirt" d="M-4-70q-13 1-18 12c-3 11-1 20 0 29l3 26q15 7 36 0l-1-20 4-29q2-11-5-16l-6-4-5 4Z"/>
        <path class="gf-tee" d="m-4-68 6 3 8-3 4 63-10 2Z"/>
        <path class="gf-collar" d="m-5-71-5 5 8 13 4-10 8-6 4 9 2-8-5-4-9 6Z"/>
        <path class="gf-print" d="m-17-49 4-4 3 2-3 6m-5 15 4-4 4 2-2 5m-3 10 5-4 3 3m-2-28 3-3m17 13 3-5m-2 13 2-4"/>
        <path class="gf-shirtline" d="m-17-7 8 2m21-2 4-2m-20-38 3 37"/>
        <path class="gf-face" d="m-12-100 3-10 13-6q14 0 18 11l1 12 4 8-5 1q0 9-5 13-8 4-17-3l-7-8q-6-5-5-18Z"/>
        <path class="gf-fade" d="M-14-99q-2-14 8-18 13-7 24 2l3 9-2 5-7-4-6 2-4 9-2 6-5-1-4-7Z"/>
        <path class="gf-hair" d="M-15-103q-4-3-1-6-3-3 0-6 0-4 4-4 2-4 5-3 3-3 6-1 4-3 7-1 4-2 7 1 4-1 6 3 4 1 3 5 3 3 0 6l-2 4q-5 2-8-2-6 0-9-2-6 1-10 6l-3 4Z"/>
        <path class="gf-curl" d="M-11-111q-2-3 2-4m5-4q3-2 5-1m5 2q1-3 4-1m3 5q2-2 4 0"/>
        <path class="gf-ear" d="M-3-96q-6-2-6 4 0 6 7 6m-4-6q3-2 3 1"/>
        <circle cx="-5.4" cy="-85.7" r="1.7" class="gf-stud"/>
        <path class="gf-brow" d="m9-100 7-1m4 .4 2 .4"/>
        <path class="gf-glasses" d="m-3-96 9 1m1-2 10-1q1 6-1 8l-7 1q-3-2-2-8Zm11 .6 2-.4m0-2 4-.3.7 5-2 .6"/>
        <path class="gf-face-line" d="m13-94 .8-.2m9-.5 .5 0m.8 11-2 .4m-.2 6.5-4.5.7"/>
        <path class="gf-beard" d="M13-79q3-3 6-3l2 1 2-1 1 2-4 1-3-.3-3 1.7Zm-5 5q5 4 10 1l3-2q.4 3-2.5 5-6 4-11-1Z"/>
      </g>
      ${arm('near')}
    </g>
    <g class="gf-club">
      <path class="gf-metal" d="M0 1 .4 86"/><path class="gf-grip" d="M-2-11q2-2 4 0L2 11q-2 2-4 0Z"/>
      <path class="gf-putter-head" d="m-1 83 12 1q7 0 6 6-1 3-6 3l-16-2q-3-1-2-5Z"/><path class="gf-seam" d="m-3 88 12 1"/>
    </g>
    <g class="gf-body">${arm('far',true)}${arm('near',true)}</g>
    <circle class="gf-ball" cx="205" cy="265" r="7"/><path class="gf-seam" d="M201 264q1 2 2 0m1 4q1 1 2 0m1-6q1 2 2 0"/>
    </g>
    <g class="gf-cup-shot">
      <path class="gf-distant" d="M-150 128q130 1 181-13c42-12 72-7 108 1m97 4c38-8 65-8 90-2 48 12 125 3 177 7"/>
      <path class="gf-cup-turf" d="M-620 355 141 153q38-8 69-1l780 203Z"/>
      <path class="gf-lane" d="m-270 323 405-162m526 167L217 157M34 244l37-16m191-40 19 8m-177 2 13-5m229 60 26 13"/>
      <g class="gf-front-player">
        <path class="gf-ground-shadow" d="M143 165q28-5 71-1 10 2 0 4-45 3-71 0-8-1 0-3Z"/>
        <path class="gf-trousers" d="m163 118 34-1 4 19 7 23-9 3-13-25-4-5-4 9-11 21-10-2 7-24Z"/>
        <path class="gf-shoe" d="m158 157 9 2-1 5-14 1q-7-2-2-4Zm41 2 8-3 7 5q5 4-1 5l-14-2Z"/>
        <path class="gf-neck" d="m172 75 1 10 16-1-2-12Z"/>
        <path class="gf-shirt" d="M172 80q-13 1-21 11l8 12 3 18q17 6 36-1l3-17 5-11q-7-11-19-13l-8 7Z"/>
        <path class="gf-tee" d="m173 80 7 6 7-6 1 40q-5 2-11 1Z"/>
        <path class="gf-collar" d="m171 80-3 6 7 8 5-8 5 7 5-10-3-4-8 6Z"/>
        <path class="gf-print" d="m157 95 2-4 3 1m3 9 3-5 3 2m-6 13 3-3 2 2m22-13 2-5 3 2m-5 16 2-4"/>
        <g class="gf-front-head">
          <path class="gf-face" d="M164 56q0-15 16-15 16-1 17 13v11l-3 8q-6 8-14 9-8 0-14-9l-4-9Z"/>
          <path class="gf-fade" d="m163 53 6-6 21-1 7 7-1 9-3-5-2-5-19 1-3 4-3 7-3-2Z"/>
          <path class="gf-hair" d="M163 55q-4-2-2-6-1-4 2-6 0-4 4-4 1-3 5-3 2-3 5-1 3-3 6-1 4-1 6 2 3-1 6 2 4 0 4 4 4 3 1 7l-2 5-4-3q-7-1-11-3-5 2-13 1l-3 6Z"/>
          <path class="gf-curl" d="m166 44 3-2m8-4 4 1m8 3 3 1"/>
          <path class="gf-brow" d="m167 57 8-.5m9-.5 8 .6"/>
          <path class="gf-glasses" d="M164 58.5q8-1.5 14-.2l-.4 5.1q-6 2-11-.1Zm18-.1q7-1.6 12.5.1l-.9 4.7q-6 2.4-11-.2Zm-4 .8q2-1.5 4.3-.2"/>
          <path class="gf-face-line" d="m171 60 1 .1m14.5-.2 1 .1m-8 3-.9 4 3.3.3m-4.8 5q3 1.4 5.4-.1"/>
          <path class="gf-beard" d="M174 70.4q2-2.3 5.4-2l1 .6 1.4-.7q3.4.2 5.2 2.3l-1.6 1-4.7-.9-5 .9Zm.7 5.2q5.5 2.1 10.3-.5l-1 3.1q-4.5 3-8.3-.5Z"/>
          <circle class="gf-stud" cx="164.5" cy="66.5" r="1.4"/>
        </g>
        <path class="gf-arm" d="m152 94 7-3 7 12 10 4-2 7-14-5q-4-3-8-15Z"/>
        <path class="gf-arm" d="m199 94 7 1-5 13-15 6-4-6 12-6Z"/>
        <path class="gf-sleeve" d="m154 87 9-3 5 12-14 4-4-7Zm43-2q8 1 11 8l-4 7-11-3Z"/>
        <g class="gf-frontal-stroke">
          <path class="gf-metal" d="m178 110 .5 55"/>
          <path class="gf-grip" d="M176 106q2-2 4 0v12h-4Z"/>
          <path class="gf-putter-head" d="m174 164 13 1q3 0 3 3l-1 2-16 .2q-3-1-2-4Z"/>
          <path class="gf-arm" d="m163 103 4-2 13 7-2.4 5-15-6Zm31-2 4 3-15 10-4-5Z"/>
          <path class="gf-hand" d="M174 108q.2-3 3-3l6 2v5l-3 2-6-3Z"/>
          <path class="gf-front-glove" d="m180 111 3-2 3 3-2 4-4-1Z"/>
        </g>
      </g>
      <path class="gf-cup-wall" d="M-1000 283C-570 211-292 206-90 239c70 13 113 35 159 54 65 27 151 32 223 0 55-24 95-47 163-56 187-26 481-6 920 48v1960H-1000Z"/>
      <path class="gf-cup-lip" d="M-1000 283C-570 211-292 206-90 239c70 13 113 35 159 54 65 27 151 32 223 0 55-24 95-47 163-56 187-26 481-6 920 48"/>
      <path class="gf-inner-lip" d="M-84 247c63 12 99 30 149 50 71 30 160 34 231-1 44-21 90-45 155-53"/>
      <path class="gf-lip-grass" d="m32 276 1-8 4 10m15 8 5-5 1 7m242 2 4-9 1 6m24-17 5-4"/>
      <ellipse class="gf-lens-shadow" cx="0" cy="0" rx="9" ry="1.7"/>
      <g class="gf-incoming">
        <circle class="gf-lens-ball" cx="0" cy="0" r="12"/>
        <g clip-path="url(#gf-lens-ball-edge)"><g class="gf-roll-marks">
          ${[-30,-20,-10,0,10,20,30].map((y,i) => `<g transform="translate(${i % 2 ? '0' : '3'} ${y})"><path d="m-12 0q2.5 2 4.2-1m3 .5Q-3 2 0 .2m4 0q2 2.3 4-.5m2 4.8q1.5 2 3.5-.4M-9 6q1.8 2.5 4-.4m4 0q2 2.2 4-.2"/></g>`).join('')}
        </g></g>
      </g>
    </g>
    <defs><clipPath id="gf-lens-ball-edge"><circle r="11.5"/></clipPath></defs>
  </svg>`;
  const poster = `<svg class="golf-film golf-poster" viewBox="0 0 360 225" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <path class="gf-distant" d="M28 110c26 0 33-18 56-21 20-3 35 1 50-9m62 6c24-12 39-8 54-6m57 7 24-2"/>
    <path class="gf-turf" d="M20 156c8-18 37-29 72-36 49-9 70-29 118-32 47-3 95-1 117 18 24 21 8 44-21 58-27 14-59 13-99 23-61 15-124 20-165 7-20-6-30-23-22-38Z"/>
    <path class="gf-bank" d="M20 163c-1 14 10 25 28 29 36 11 95 7 155-8 40-10 79-11 105-25m-256 38c22 6 50 6 77 5"/>
    <path class="gf-grass" d="m44 164 2-5 4 3m251-14 3-4m-175-20 2-4 3 3"/>
    <ellipse class="gf-hole" cx="242" cy="135" rx="16" ry="5.2"/>
    <path class="gf-pin" d="m243 135 1-101"/>
    <path class="gf-paper" d="M244 35c16-8 31 11 55 5-13 17-35 9-55 21Z"/>
    <path class="gf-heartprint" d="M258 45c-1-5 5-8 8-3 4-5 11-2 8 3-1 4-6 7-9 9-3-2-7-5-7-9Z"/>
    <path class="gf-metal" d="m74 52 28 102"/>
    <path class="gf-grip" d="M66 31q2-3 6-2l10 36q0 5-5 5Z"/>
    <path class="gf-putter-head" d="m99 151 21 1q6 1 5 7-2 4-7 4l-28-3q-4 0-2-6l9-3Z"/>
    <path class="gf-seam" d="m93 157 24 2"/>
    <ellipse class="gf-ball-shadow" cx="150" cy="171" rx="12" ry="2.4"/>
    <circle class="gf-ball" cx="149" cy="160" r="10.5"/>
    <path class="gf-seam" d="M143 160q1 3 3 1m4 4q2 2 3-1m-5-8q1 2 3 .3m3 3q1 1 2-1"/>
  </svg>`;
  window.dateScenes = window.dateScenes || {};
  window.dateScenes.golf = { duration, cutCue: 'gf-lens-covered', svg, poster };
})();
