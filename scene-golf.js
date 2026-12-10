(() => {
  "use strict";

  const duration = 3900;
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
    [0,-165,[126,208],0,[109,273],[146,271],[181,176],8,[146,197],[105,194]],
    [8,-96,[125,205],3,[143,267],[105,271],[181,176],8,[111,189],[151,192]],
    [16,-42,[122,209],1,[104,273],[145,268],[181,176],8,[147,196],[109,192]],
    [23,0,[121,211],8,[106,273],[145,273],[181,176],8,[145,190],[151,194]],
    [29,0,[122,213],11,[106,273],[145,273],[181,176],8,[173,178],[166,185]],
    [34,0,[122,213],12,[106,273],[145,273],[181,176],8,null,null],
    [39,0,[122,213],12,[106,273],[145,273],[181,176],8,null,null],
    [47,0,[118,214],9,[106,273],[145,273],[175,176],32,null,null],
    [50,0,[118,214],9,[106,273],[145,273],[175,176],33,null,null],
    [56,0,[122,213],11,[106,273],[145,273],[181,176],0,null,null],
    [63,0,[125,211],13,[106,273],[145,273],[188,174],-23,null,null],
    [71,0,[127,210],14,[107,272],[145,273],[188,174],-19,null,null],
    [76,0,[127,209],10,[109,272],[145,273],[184,173],-17,null,null],
    [80,0,[124,212],1,[109,272],[145,273],[179,178],-12,[153,148],null],
    [85,0,[126,198],-7,[109,270],[146,273],[172,173],-7,[152,95],null],
    [89,0,[127,205],-5,[110,272],[146,273],[171,177],-6,[154,108],null],
    [94,0,[128,219],3,[109,273],[146,273],[174,185],-9,[151,166],null],
    [97,0,[127,211],0,[109,273],[146,273],[172,180],-7,[150,150],null],
    [100,0,[127,212],0,[109,273],[146,273],[172,181],-7,[150,152],null]
  ];

  const tracks = new Map();
  function frame(name, t, transform) {
    if (!tracks.has(name)) tracks.set(name, []);
    tracks.get(name).push({ t, transform });
  }
  for (const [t, walk, hip, lean, nearFoot, farFoot, grip, tilt, freeNear, freeFar] of poses) {
    frame('body', t, svgPoint([walk, 0]));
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
      frame(side + 'Hand', t, svgPoint(wrist) + ' ' + rotate(t > 76 && side === 'near' ? -26 : tilt));
      frame(side + 'Thigh', t, bone(leg, knee));
      frame(side + 'Calf', t, bone(knee, foot));
      frame(side + 'Shoe', t, svgPoint(foot));
    }
  }

  function trackRules([name, keys]) {
    const base = `.golf-film .gf-${name}`;
    const poster = keys.find(key => key.t === 39);
    return `${base}{transform:${keys[0].transform}}.scene-poster ${base}{transform:${poster.transform}}.date-cinema.is-playing ${base}{animation:gf-${name} ${duration}ms linear both}` +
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
        <path class="gf-neck" d="m-2-73 3 16 14-2-2-18Z"/>
        <path class="gf-shirt" d="M-5-67q-11 1-15 12c-2 16 1 35 2 47l2 12q13 5 32-1l-1-14 2-32c3-9 0-16-3-20l-5-5-6 7Z"/>
        <path class="gf-collar" d="m-4-68 4 13 7-6 5 5 2-10-6 3Z"/>
        <path class="gf-shirtline" d="m6-59 1 8m-21 36 9-3m9 8 6-1"/>
        <path class="gf-belt" d="M-17-4q15 3 32-2l1 7q-16 5-33 2Z"/>
        <path class="gf-paper" d="m5-2 7-1 1 5-7 1Z"/>
        <path class="gf-face" d="m-12-98 3-10 13-5q14 0 18 10l1 11 4 8-5 1q1 9-4 12-8 4-17-2l-7-7q-6-5-5-18Z"/>
        <path class="gf-hair" d="M-13-94q-6-17 8-21 15-5 23 5l-3 9q-7 0-12-2l-5 7-1 8-4-1-2-5-4 1Z"/>
        <path class="gf-ear" d="M-3-94q-6-2-6 4 1 6 7 5m-4-6q3-1 3 2"/>
        <path class="gf-cap" d="M-14-100q-2-17 12-20 15-3 21 10l4 7q-15 1-34 6Z"/>
        <path class="gf-cap-brim" d="m-14-99 33-8q10-4 16-2 2 4-15 9l-29 5Z"/>
        <path class="gf-cap-seam" d="M1-117q8 2 10 10"/>
        <path class="gf-face-line" d="m14-94 4-1m-1 3 .4 0m5 13q-3 2-5 1"/>
      </g>
      ${arm('near')}
    </g>
    <g class="gf-club">
      <path class="gf-metal" d="M0 1 .4 86"/><path class="gf-grip" d="M-2-11q2-2 4 0L2 11q-2 2-4 0Z"/>
      <path class="gf-putter-head" d="m-1 83 12 1q7 0 6 6-1 3-6 3l-16-2q-3-1-2-5Z"/><path class="gf-seam" d="m-3 88 12 1"/>
    </g>
    <g class="gf-body">${arm('far',true)}${arm('near',true)}</g>
    <g class="gf-ball-travel"><g class="gf-ball-roll"><circle class="gf-ball" cx="205" cy="265" r="7"/><path class="gf-seam" d="M201 264q1 2 2 0m1 4q1 1 2 0m1-6q1 2 2 0"/></g></g>
    <path class="gf-plink" d="m283 254-4-2m9-4-2-5m27 7 4-4"/>
    <path class="gf-pump-mark" d="m162 133 7-12m-3 16 8-7"/>
  </svg>`;
  window.dateScenes = window.dateScenes || {};
  window.dateScenes.golf = { duration, svg };
})();
