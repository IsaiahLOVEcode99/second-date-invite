(() => {
  "use strict";

  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const range = (min, max) => min + Math.random() * (max - min);
  const svgNS = "http://www.w3.org/2000/svg";

  // Keep whole words and the original type, with one piece per printed line.
  function printedLines(source, limit) {
    if (!source) return [];
    const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
    const measure = document.createRange();
    const lines = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const style = getComputedStyle(node.parentElement);
      let line;
      for (const word of node.data.matchAll(/\S+/g)) {
        measure.setStart(node, word.index);
        measure.setEnd(node, word.index + word[0].length);
        const box = measure.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        if (!line || Math.abs(line.y - box.top) > 3) {
          if (lines.length === limit) return lines;
          line = { x: box.left, y: box.top, w: box.width, h: box.height, text: word[0], style };
          lines.push(line);
        } else {
          line.text += " " + word[0];
          line.w = box.right - line.x;
        }
      }
    }
    return lines;
  }

  function printedPiece(line, tone) {
    const paper = document.createElement("div");
    paper.className = "blast-piece printed-piece " + tone;
    const ink = document.createElement("span");
    ink.textContent = line.text;
    for (const property of ["fontFamily", "fontStyle", "fontWeight", "fontSize", "letterSpacing", "textTransform", "color"]) {
      ink.style[property] = line.style[property];
    }
    paper.append(ink);
    return { paper, x: line.x - 6, y: line.y - 3, w: line.w + 12, h: line.h + 6 };
  }

  function artPieces(figure) {
    const source = figure?.querySelector(".addressed-envelope") || figure?.querySelector("img");
    if (!source) return [];
    const box = source.getBoundingClientRect();
    if (!box.width || !box.height) return [];
    const vector = source.namespaceURI === svgNS;
    // Preserve the selected face, even when the flip is still in progress.
    // Direct SVG copies also retain external flower images as normal images.
    const open = source.dataset.open === "true";
    return [[0, .77], [.77, 1]].map(([from, to], i) => {
      const paper = document.createElement("div");
      paper.className = "blast-piece envelope-piece";
      let print;
      if (vector) {
        print = source.cloneNode(true);
        print.removeAttribute("id");
        print.querySelector(open ? ".envelope-address-face" : ".envelope-flap-face")?.remove();
        const face = print.querySelector(open ? ".envelope-flap-face" : ".envelope-address-face");
        if (face) {
          Object.assign(face.style, { visibility: "visible", transform: "none", transition: "none", animation: "none" });
        }
        // Each copy needs its own SVG clipping reference for the bouquet.
        for (const clip of print.querySelectorAll("clipPath[id]")) {
          const oldReference = "url(#" + clip.id + ")";
          clip.id += "-scrap-" + i;
          for (const clipped of print.querySelectorAll("[clip-path]")) {
            if (clipped.getAttribute("clip-path") === oldReference) {
              clipped.setAttribute("clip-path", "url(#" + clip.id + ")");
            }
          }
        }
      } else {
        print = document.createElement("img");
        print.src = source.currentSrc || source.src;
        print.alt = "";
      }
      Object.assign(print.style, { width: box.width + "px", height: box.height + "px", left: -box.width * from + "px" });
      paper.append(print);
      return { paper, x: box.left + box.width * from, y: box.top, w: box.width * (to - from), h: box.height,
        anchor: i ? .82 : .23, targetWidth: i ? .085 : .31, angle: i ? 16 : -12, elevation: i ? 10 : 3 };
    });
  }

  function cloud(origin) {
    const puff = document.createElement("div");
    puff.className = "blast-cloud";
    puff.style.left = origin.x + "px";
    puff.style.top = origin.y + "px";
    // Three rounded, hand-inked smoke contours and a warm center at the tap.
    puff.innerHTML = '<svg viewBox="-140 -120 280 240" aria-hidden="true"><g fill="none" stroke="#bc654d" stroke-width="3" stroke-linecap="round"><path d="m-88-45-27-17m36-5-11-18m142 21 13-18m16 33 32-17m-4 66 18-2M-88 43l-21 15m153 17 10 23"/></g><path d="M-92 17Q-121-4-94-27Q-103-56-68-62Q-60-93-29-78Q-7-102 13-79Q38-94 56-68Q88-76 93-49Q122-40 104-15Q122 13 92 27Q96 61 63 57Q47 84 22 69Q-3 91-24 72Q-55 88-68 61Q-103 65-92 34Q-106 26-92 17Z" fill="#e8a487" stroke="#a54d46" stroke-width="3"/><path d="M-74 22Q-97 2-68-17Q-75-45-47-43Q-38-66-12-50Q13-72 28-45Q65-56 62-26Q96-20 76 3Q89 26 55 36Q52 58 24 48Q2 69-16 47Q-52 65-54 39Q-78 46-74 22Z" fill="#f5cba4" stroke="#c87558" stroke-width="2.5"/><path d="m-54-12 34 3-8-29 22 22 18-33 1 35 38-13-25 25 37 9-41 7 14 28-28-20-14 21-4-30-35 4 26-18z" fill="#fff0bd"/><g fill="#b76255"><circle cx="-63" cy="1" r="2"/><circle cx="-58" cy="7" r="1.5"/><circle cx="-68" cy="9" r="1.5"/><circle cx="51" cy="-34" r="2"/><circle cx="56" cy="-29" r="1.4"/><circle cx="43" cy="43" r="1.7"/></g></svg>';
    return puff;
  }

  // Precompute ballistic flight and inelastic floor bounces. Only transforms
  // animate on screen. The last transform belongs to the anchored resting pile.
  function flight(piece, origin, width, height, floorY, finalX, finalScale, finalAngle, seconds) {
    const x0 = clamp(piece.x + piece.w / 2, 0, width);
    const y0 = clamp(piece.y + piece.h / 2, 0, height);
    const theta = Math.atan2(y0 - origin.y, x0 - origin.x) + range(-.26, .26);
    const blast = clamp(Math.max(width * .8, height * .75), 550, 1300) * range(.83, 1.27);
    const vx = Math.cos(theta) * blast;
    let vy = Math.sin(theta) * blast * .65 - Math.min(height * .5, 530);
    let y = Math.min(0, y0 - floorY);
    const gravity = Math.max(1700, 3.2 * height);
    const turn = range(-155, 155);
    const frames = [];
    const steps = 65;
    const dt = seconds / steps;
    for (let step = 0; step <= steps; step++) {
      const t = step / steps, left = 1 - t;
      let x = finalX + (x0 - finalX) * (1 + 2 * t) * left * left + vx * seconds * t * left * left;
      if (x < 0) x *= -.65;
      if (x > width) x = width - (x - width) * .65;
      if (step) {
        vy += gravity * dt;
        y += vy * dt;
        if (y >= 0) {
          y = 0;
          vy = vy > 85 ? -vy * .34 : 0;
        }
      }
      const shrink = 1 - Math.pow(Math.max(0, 1 - t * 1.6), 2);
      const scale = 1 + (finalScale - 1) * shrink;
      const tilt = finalAngle * (1 - left * left) + Math.sin(t * Math.PI * 2) * turn * left;
      const flutter = 1 - .23 * Math.abs(Math.sin(t * Math.PI * 3)) * left;
      frames.push({
        offset: t,
        transform: 'translate3d(' + (x - finalX).toFixed(2) + 'px,' + (step === steps ? 0 : y).toFixed(2) + 'px,0) rotate(' + tilt.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ',' + (scale * flutter).toFixed(3) + ')'
      });
    }
    return frames;
  }

  window.tearInvitation = function tearInvitation(page, container, origin, animate) {
    const width = window.innerWidth, height = window.innerHeight;
    const safe = parseFloat(getComputedStyle(container).paddingBottom) || 0;
    const fragment = document.createDocumentFragment();
    const pieces = [];
    const sources = [
      ["#question", 3, "title-print"], [".eyebrow", 1, "rose-print"],
      [".intro", 2, "cream-print"], [".brand", 2, "title-print"],
      [".signature", 2, "rose-print"], ["#decline", 1, "cream-print"],
      [".mail-class", 2, "cream-print"], [".postscript", 2, "rose-print"]
    ];
    for (const [selector, count, tone] of sources) {
      for (const line of printedLines(page.querySelector(selector), count)) pieces.push(printedPiece(line, tone));
    }
    pieces.push(...artPieces(page.querySelector(".artwork")));
    const flakeCount = width < 640 ? 13 : 21;
    for (let i = 0; i < flakeCount; i++) {
      const paper = document.createElement("i");
      paper.className = "blast-piece confetti-paper stock-" + i % 4;
      const w = range(13, 33), h = range(8, 18);
      const angle = (i + range(-.2,.2)) * Math.PI * 2 / flakeCount;
      pieces.push({ paper, w, h, x: origin.x + Math.cos(angle) * range(5, 42) - w / 2,
        y: origin.y + Math.sin(angle) * range(5, 42) - h / 2, flake: true });
    }

    const motions = [];
    const animations = [];
    pieces.forEach((piece, i) => {
      const anchor = piece.anchor ?? (.065 + ((i * .618034 + .31) % 1) * .87);
      const finalAngle = piece.angle ?? range(-24, 24);
      const targetWidth = width * (piece.targetWidth || (piece.paper.classList.contains("title-print") ? .31 : .26));
      const scale = piece.flake ? range(.72, 1.12) : Math.min(1, targetWidth / piece.w, 155 / piece.w, Math.min(78, height * .145) / piece.h);
      const elevation = piece.elevation ?? (piece.flake ? range(1, 12) : range(3, 28));
      const radians = Math.abs(finalAngle * Math.PI / 180);
      const base = elevation + .5 * scale * (piece.h * Math.cos(radians) + piece.w * Math.sin(radians));
      const finalTransform = 'rotate(' + finalAngle + 'deg) scale(' + scale + ')';
      Object.assign(piece.paper.style, {
        left: (anchor * 100) + "%", bottom: 'calc(env(safe-area-inset-bottom, 0px) + ' + base + 'px)',
        width: piece.w + "px", height: piece.h + "px", transform: finalTransform,
        zIndex: piece.flake ? "1" : piece.anchor !== undefined ? "4" : "3"
      });
      fragment.append(piece.paper);
      if (animate) {
        const seconds = range(1.73, 2.04);
        motions.push({ node: piece.paper, frames: flight(piece, origin, width, height, height - safe - base, width * anchor, scale, finalAngle, seconds), seconds });
      }
    });
    const puff = animate ? cloud(origin) : null;
    if (puff) fragment.append(puff);
    container.replaceChildren(fragment);
    for (const motion of motions) {
      animations.push(motion.node.animate(motion.frames, { duration: motion.seconds * 1000, easing: "linear" }));
    }
    if (puff) puff.addEventListener("animationend", () => puff.remove(), { once: true });
    function settle() {
      animations.forEach(motion => motion.cancel());
      animations.length = 0;
      puff?.remove();
      window.removeEventListener("resize", settle);
    }
    if (animate) window.addEventListener("resize", settle);
    return settle;
  };
})();
