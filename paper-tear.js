(() => {
  "use strict";

  // The same vertices define adjacent scraps, so the first frame fits together.
  function cutPaper(width, height) {
    const columns = Math.min(5, Math.max(1, Math.ceil(width / 85)));
    const rows = Math.min(4, Math.max(1, Math.ceil(height / 75)));
    const dx = width / columns;
    const dy = height / rows;
    const vertices = Array.from({ length: rows + 1 }, (_, row) =>
      Array.from({ length: columns + 1 }, (_, col) => [
        (col + (col > 0 && col < columns ? (Math.random() - .5) * .58 : 0)) * dx,
        (row + (row > 0 && row < rows ? (Math.random() - .5) * .55 : 0)) * dy
      ])
    );
    const pieces = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const a = vertices[row][col], b = vertices[row][col + 1];
        const c = vertices[row + 1][col + 1], d = vertices[row + 1][col];
        if (dy > 30 && (col + row) % 3 === 1) {
          pieces.push([a, b, d], [b, c, d]);
        } else {
          pieces.push([a, b, c, d]);
        }
      }
    }
    return pieces;
  }

  function toss(scrap, cx, cy, origin) {
    const dx = cx - origin.x;
    const dy = cy - origin.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) + (Math.random() - .5) * .5;
    const speed = Math.min(window.innerWidth, 1300) * (.24 + Math.random() * .36);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed - 180 - Math.random() * 220;
    const gravity = window.innerHeight * 1.35 + 260;
    const spin = (Math.random() - .5) * 420;
    const tumble = (Math.random() - .5) * 540;
    const frames = [0, .13, .3, .52, .74, .88, 1].map(t => ({
      offset: t,
      transform: 'perspective(650px) translate3d(' +
        (vx * t * (2 - t)).toFixed(2) + 'px,' +
        (vy * t + gravity * t * t).toFixed(2) + 'px,0) rotate(' +
        (spin * t).toFixed(1) + 'deg) rotateY(' + (tumble * t).toFixed(1) + 'deg)',
      opacity: t <= .74 ? 1 : (1 - t) / .26
    }));
    scrap.animate(frames, {
      delay: 55 + Math.min(200, distance * .18) + Math.random() * 32,
      duration: 1110 + Math.random() * 270,
      fill: "backwards"
    });
  }

  function tearSource(layer, template, frame, bounds, origin) {
    const left = Math.max(0, bounds.left);
    const top = Math.max(0, bounds.top);
    const width = Math.min(window.innerWidth, bounds.right) - left;
    const height = Math.min(window.innerHeight, bounds.bottom) - top;
    if (width < 1 || height < 1) return;

    for (const corners of cutPaper(width, height)) {
      const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      const w = Math.max(...xs) - x, h = Math.max(...ys) - y;
      const shard = document.createElement("div");
      shard.className = "paper-scrap";
      Object.assign(shard.style, {
        left: (left + x) + "px", top: (top + y) + "px", width: w + "px", height: h + "px"
      });
      const clip = 'polygon(' + corners.map(([px, py]) =>
        (px - x).toFixed(2) + 'px ' + (py - y).toFixed(2) + 'px'
      ).join(',') + ')';
      const face = document.createElement("div");
      face.className = "scrap-front";
      face.style.clipPath = clip;
      const copy = template.cloneNode(true);
      Object.assign(copy.style, {
        position: "absolute", margin: "0", left: (frame.x - left - x) + "px",
        top: (frame.y - top - y) + "px", width: frame.w + "px", height: frame.h + "px"
      });
      face.append(copy);
      const reverse = document.createElement("div");
      reverse.className = "scrap-reverse";
      reverse.style.clipPath = clip;
      shard.append(reverse, face);
      layer.append(shard);
      toss(shard, left + x + w / 2, top + y + h / 2, origin);
    }
  }

  function tearElement(layer, element, origin) {
    const rect = element.getBoundingClientRect();
    const w = element.offsetWidth, h = element.offsetHeight;
    const frame = { x: rect.left + (rect.width - w) / 2, y: rect.top + (rect.height - h) / 2, w, h };
    // The postmark, rotated stamp and logo's speed lines stick out of their boxes.
    const contours = [rect, ...Array.from(element.querySelectorAll(".stamp-shadow, .postmark, .brand-icon"), child => child.getBoundingClientRect())];
    const overhang = element.classList.contains("brand") ? 12 : 4;
    const bounds = {
      left: Math.min(...contours.map(r => r.left)) - overhang,
      right: Math.max(...contours.map(r => r.right)) + overhang,
      top: Math.min(...contours.map(r => r.top)) - overhang,
      bottom: Math.max(...contours.map(r => r.bottom)) + overhang
    };
    const copy = element.cloneNode(true);
    copy.removeAttribute("id");
    for (const child of copy.querySelectorAll("[id]")) child.removeAttribute("id");
    tearSource(layer, copy, frame, bounds, origin);
  }

  // Turn the two printed rules into long, narrow strips as well.
  function tearRule(layer, element, edge, origin) {
    const rect = element.getBoundingClientRect();
    const y = edge === "top" ? rect.top : rect.bottom - 1;
    const strip = document.createElement("div");
    strip.style.borderTop = getComputedStyle(element)[edge === "top" ? "borderTop" : "borderBottom"];
    tearSource(layer, strip, { x: rect.left, y, w: rect.width, h: 1 },
      { left: rect.left, right: rect.right, top: y - 2, bottom: y + 3 }, origin);
  }

  window.tearInvitation = function tearInvitation(page, container, origin) {
    const layer = document.createDocumentFragment();
    tearRule(layer, page.querySelector(".masthead"), "bottom", origin);
    tearRule(layer, page.querySelector(".letter-footer"), "top", origin);
    const sources = page.querySelectorAll(".brand, .mail-class, .eyebrow, #question, .intro, #decline, .artwork, .postscript, .signature");
    for (const source of sources) tearElement(layer, source, origin);
    container.replaceChildren(layer);
  };
})();
