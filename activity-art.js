(() => {
  const illustrations = {
    golf: `
      <path class="ka-land" d="M33 158c5-16 35-29 68-30 36-1 57-24 92-26 40-3 78 9 88 29 12 21-23 37-56 42-26 4-41 18-76 19-51 1-128-8-116-34Z"/>
      <path class="ka-quiet" d="M45 175c20 10 43 13 67 14m109-12c16-2 32-7 43-13"/>
      <ellipse cx="237" cy="143" rx="15" ry="5" class="ka-solid"/>
      <path class="ka-line" d="m239 141 1-99"/>
      <path class="ka-paper" d="M240 43c14-7 24 9 43 5-10 11-26 6-43 12Z"/>
      <path class="ka-icon" d="M253 49c0-3 4-3 5-1 2-3 6-1 5 1-1 2-4 4-5 5-2-2-5-3-5-5Z"/>
      <g class="ka-club">
        <path class="ka-line" d="m100 54-11 93"/>
        <path class="ka-solid" d="M98 43q3-2 5 1l-2 27q-1 3-5 1Z"/>
        <path class="ka-paper" d="m87 144 12 1q5 0 4 7-1 3-5 3l-18-2q-3 0-3-4 0-3 3-3Z"/>
        <path class="ka-fine" d="m82 150 14 1"/>
      </g>
      <g class="ka-ball-travel"><g class="ka-ball-roll">
        <circle class="ka-paper" cx="111" cy="150" r="8"/>
        <path class="ka-fine" d="M107 149q1 2 2 0m2 4q1 2 2 0m0-6q1 2 2 0"/>
      </g></g>
      <path class="ka-fine ka-plink" d="m217 141-4-1m8-4-3-4m28 4 4-3"/>`,
    rage: `
      <path class="ka-ground" d="M50 183c33-3 82-2 126-2 32 0 63-1 93 1m-176 5 18 1m115-2 13 1"/>
      <g class="ka-dish">
        <path class="ka-paper" d="M120 143q54-10 108 0c-8 23-25 39-54 39-28 0-47-17-54-39Z"/>
        <path class="ka-fine" d="M121 143q54 11 106 0m-101 10q46 10 96 0"/>
        <path class="ka-fine" d="M154 162q4-3 7 1-4 3-7-1Zm9 4q3-4 7-2-2 4-7 2Zm29-4q-4-3-7 1 4 3 7-1Z"/>
      </g>
      <g class="ka-shards">
        <g class="ka-piece ka-piece-left"><path class="ka-paper" d="M120 143q18-3 35-4l2 10-5 6 4 9-9 3c-12-6-22-15-27-24Z"/><path class="ka-fine" d="m122 144 33 4m-30 4 24 5"/></g>
        <g class="ka-piece ka-piece-mid"><path class="ka-paper" d="m155 139 23-1-5 13 6 5-9 9 4 17q-14 0-27-15l9-3-4-9 5-6Z"/><path class="ka-fine" d="m157 149 14 1m-16 9 13 1"/></g>
        <g class="ka-piece ka-piece-right"><path class="ka-paper" d="M178 138q25 1 50 5c-8 23-24 39-54 39l-4-17 9-9-6-5Z"/><path class="ka-fine" d="M177 150q25 0 49-6m-47 16q22-1 41-6"/></g>
        <path class="ka-chip ka-chip-a" d="m169 142 4-3-1 6Z"/><path class="ka-chip ka-chip-b" d="m176 147 5-1-3 5Z"/>
      </g>
      <g class="ka-hammer">
        <path class="ka-paper" d="M92 56q-4-4 1-9 3-3 7 0l64 60-7 10Z"/>
        <path class="ka-fine" d="m101 55 45 42m-6-9 11 11"/>
        <path class="ka-tool" d="m151 95 6-3 30 10-3 10-5 2-5 15 2 4-3 8-26-8 2-8 4-3 4-15-7-4Z"/>
        <path class="ka-fine" d="m152 100 29 9m-29 17 22 7"/>
      </g>
      <path class="ka-fine ka-impact" d="m147 132-8-6m42 6 6-9m1 14 8-3"/>`,
    skate: `
      <path class="ka-quiet" d="M38 119c22 0 38-1 52-3m129 18c24-3 41-7 58-14m-65 79c19-2 36-7 47-14"/>
      <path class="ka-track-start" d="M67 139c-28 18-10 39 26 43 20 2 42 0 57-8"/>
      <path class="ka-track" pathLength="100" d="M150 174c21 10 46 15 62 6s35-28 48-31"/>
      <g class="ka-skater">
        <path class="ka-paper" d="m115 74 30-4c2 9 1 20 6 31 4 10 12 20 23 26 8 4 20 4 25 11 2 3 2 6 0 9-7 6-27 7-40 6l-21-5-21 1-4-9c1-15 5-29 4-42Z"/>
        <path class="ka-line" d="M116 81q15 2 28-3m-30 64 24-1 23 6q24 3 39-5"/>
        <path class="ka-fine" d="m125 91-1 31q1 8 10 9m10-48c3 15 6 27 14 36m-15-30 7-3m-6 10 8-3m-6 10 8-4m-4 11 8-4m-3 10 8-4"/>
        <path class="ka-fine" d="M146 85c-2-3-9-11-6-15 4-5 9 3 7 14 4-13 13-14 13-8-1 4-6 7-13 9m0 0 12 2m-13 0 5 8"/>
        <path class="ka-support" d="m121 149-2 14 6 2 5-16m34 4 2 12 6-1-1-10"/>
        <path class="ka-paper" d="M108 159c9 4 25 8 41 9 23 1 42-1 55-12l-1 6c-14 14-38 15-55 12-17-2-28-5-40-10Z"/>
      </g>`
  };

  window.activityIllustration = function activityIllustration(id) {
    if (!Object.prototype.hasOwnProperty.call(illustrations, id)) return "";
    return `<svg class="kinetic-art kinetic-${id}" viewBox="0 0 320 220" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${illustrations[id]}</svg>`;
  };
})();
