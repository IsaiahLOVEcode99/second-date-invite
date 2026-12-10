(() => {
  "use strict";

  const welcome = document.getElementById("welcome");
  const journey = document.getElementById("journey");
  const stage = document.getElementById("stage");
  const stepLabel = document.getElementById("step-label");
  const accept = document.getElementById("accept");
  const decline = document.getElementById("decline");
  const back = document.getElementById("back");
  const picks = { activity: "", day: "", time: "" };
  let current = "welcome";
  let stopConfetti = () => {};

  const artwork = {
    golf: '<path d="M9 25V5l13 4-13 5M6 26c5 2 11 2 14 0"/><circle cx="24" cy="23" r="2.6"/>',
    mallet: '<g transform="rotate(-37 16 16)"><rect x="6" y="5" width="18" height="8" rx="2"/><path d="M13 13h4v13a2 2 0 0 1-4 0z"/></g><path d="m23 16 3 1m-5 2 2 3m3-9h3"/>',
    skate: '<path d="m10 5 8 1 1 7c2 3 4 3 7 4 1 .4 2 1 2 3v1H8c-2 0-3-1-3-3l3-6zM8 21v4m14-4v4M4 26h19c3 0 5-1 6-3M14 10l4-1m-3 5 5-2"/>',
    calendar: '<rect x="5" y="7" width="22" height="21" rx="3"/><path d="M11 4v6m10-6v6M5 13h22m-16 6h3m4 0h3"/>',
    clock: '<circle cx="16" cy="16" r="11"/><path d="M16 9v8l5 3"/>',
    heart: '<path d="M15.9 26.1S3.8 19.1 3.8 11.7c0-6.6 8.3-8.6 12.1-2.7 3.9-5.9 12.3-3.9 12.3 2.7 0 7.4-12.3 14.4-12.3 14.4Z"/>',
    message: '<path d="M26 15a10 10 0 0 1-10 10 14 14 0 0 1-5-1l-6 2 1.5-6A10 10 0 1 1 26 15Z"/><path d="M11 14h10m-10 4h6"/>'
  };

  const activities = [
    { id: "golf", name: "The Dirdie Birdie", description: "Indoor mini golf. Loser owes the winner a rematch.", detail: "mini golf at The Dirdie Birdie", icon: "golf" },
    { id: "rage", name: "Rage room", description: "We get to break stuff on purpose. I’m sold.", detail: "a rage room", icon: "mallet" },
    { id: "skate", name: "Ice skating", description: "A few laps and an excuse to hold hands.", detail: "ice skating", icon: "skate" }
  ];
  const days = [
    { id: "fri", name: "Friday", description: "December 11", icon: "calendar" },
    { id: "sat", name: "Saturday", description: "December 12", icon: "calendar" },
    { id: "sun", name: "Sunday", description: "December 13", icon: "calendar" }
  ];
  const times = ["5:30 PM", "6:00 PM", "6:30 PM"].map(name => ({ id: name, name, icon: "clock" }));

  function icon(name) {
    return '<svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + artwork[name] + '</svg>';
  }

  function heading(kicker, title, copy) {
    return '<p class="stage-kicker">' + kicker + '</p><h2 class="stage-title" tabindex="-1">' + title + '</h2><p class="stage-copy">' + copy + '</p>';
  }

  function options(key, choices) {
    const rows = choices.map(choice => {
      const selected = choice.id === picks[key];
      const description = choice.description ? '<span class="option-desc">' + choice.description + '</span>' : "";
      return '<button type="button" class="option-row' + (selected ? ' is-selected' : '') + '" data-choice="' + choice.id + '"' + (selected ? ' aria-current="true"' : '') + '><span class="option-icon">' + icon(choice.icon) + '</span><span class="option-text"><span class="option-name">' + choice.name + '</span>' + description + '</span><span class="option-mark" aria-hidden="true">' + (selected ? '♥' : '+') + '</span></button>';
    }).join("");
    return '<div class="option-list">' + rows + '</div>';
  }

  function selectedActivity() {
    return activities.find(item => item.id === picks.activity);
  }

  function selectedDay() {
    return days.find(item => item.id === picks.day);
  }

  function replyText() {
    const day = selectedDay();
    return 'I’m in for round two! My pick is ' + selectedActivity().detail + ' on ' + day.name + ', ' + day.description + ' at ' + picks.time + ' (Austin time). ♥';
  }

  function messageUrl() {
    const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return 'sms:' + (appleMobile ? '&body=' : '?body=') + encodeURIComponent(replyText());
  }

  function ticket() {
    const day = selectedDay();
    return heading('Return post', 'Sounds like <em>a date.</em>', 'Open a draft and send your pick in our text thread. I’ll take it from there.') +
      '<div class="ticket"><span class="ticket-stamp" aria-hidden="true">' + icon("heart") + '</span><dl class="ticket-details"><div><dt>The plan</dt><dd>' + selectedActivity().name + '</dd></div><div><dt>The day</dt><dd>' + day.name + ', ' + day.description + '</dd></div><div><dt>The time</dt><dd>' + picks.time + ' · Austin time</dd></div></dl></div>' +
      '<div class="reply-actions"><a class="primary-button" href="' + messageUrl() + '">' + icon("message") + ' Open Messages</a><button type="button" class="text-button" data-action="copy">Copy the plan</button></div><p class="copy-status" role="status" aria-live="polite"></p>';
  }

  function focusScreen(element) {
    element.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function show(next) {
    const previous = current;
    current = next;
    welcome.hidden = next !== "welcome";
    journey.hidden = next === "welcome";
    if (next === "welcome") {
      stopConfetti();
      focusScreen(previous === "declined" ? decline : accept);
      return;
    }

    journey.dataset.stage = next;
    if (next !== "activity") stopConfetti();
    if (next === "activity") {
      stepLabel.textContent = "01 / 03";
      stage.innerHTML = heading('Pick our date', 'Cool, cool, <em>cool.</em>', 'Playing it very cool over here. What sounds fun to you?') + options("activity", activities);
    } else if (next === "day") {
      stepLabel.textContent = "02 / 03";
      stage.innerHTML = heading(selectedActivity().name, 'Pick <em>a day.</em>', 'Which day this weekend works for you?') + options("day", days);
    } else if (next === "time") {
      stepLabel.textContent = "03 / 03";
      stage.innerHTML = heading(selectedDay().name + ', ' + selectedDay().description, 'What <em>time?</em>', 'Pick a time that works for you in Austin. I’ll check the details.') + options("time", times);
    } else if (next === "ticket") {
      stepLabel.textContent = "Your reply";
      stage.innerHTML = ticket();
    } else {
      stepLabel.textContent = "A little note";
      stage.innerHTML = heading('From Isaiah', 'All <em>good.</em>', 'I’m glad we got to paint together. Thanks for hearing me out ♡');
    }
    focusScreen(stage.querySelector(".stage-title"));
  }

  async function copyPlan(button) {
    const status = stage.querySelector(".copy-status");
    const value = replyText();
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      if (!status.isConnected) return;
      const fallback = document.createElement("textarea");
      fallback.className = "copy-fallback";
      fallback.setAttribute("aria-label", "Your date plan");
      fallback.readOnly = true;
      fallback.value = value;
      status.replaceChildren(fallback);
      fallback.focus();
      fallback.select();
      try {
        if (!document.execCommand("copy")) throw new Error("Manual copy needed");
      } catch {
        status.append(" Select and copy the message above.");
        return;
      }
      fallback.remove();
      button.focus();
    }
    if (status.isConnected) status.textContent = "Copied! Paste it into our text thread.";
  }

  stage.addEventListener("click", event => {
    const element = event.target.closest("button");
    if (!element) return;
    if (element.dataset.action === "copy") {
      copyPlan(element);
      return;
    }
    const next = { activity: "day", day: "time", time: "ticket" }[current];
    if (next && element.dataset.choice) {
      picks[current] = element.dataset.choice;
      show(next);
    }
  });

  back.addEventListener("click", () => {
    const previous = { activity: "welcome", day: "activity", time: "day", ticket: "time", declined: "welcome" }[current];
    if (previous) show(previous);
  });
  decline.addEventListener("click", () => show("declined"));
  accept.addEventListener("click", () => {
    show("activity");
    celebrate();
  });

  function celebrate() {
    stopConfetti();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const canvas = document.getElementById("confetti");
    const ctx = canvas && canvas.getContext("2d");
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    canvas.hidden = false;
    const colors = ["#be2039", "#ed646c", "#f4a5b6", "#923450", "#f5b646"];
    const pieces = Array.from({ length: width < 620 ? 65 : 110 }, (_, index) => {
      const side = index % 2 === 0 ? 1 : -1;
      return {
        x: side === 1 ? -8 : width + 8, y: height * (0.2 + Math.random() * 0.3),
        vx: side * (Math.random() * 0.24 + 0.06) * Math.min(width / 550, 2.6),
        vy: -0.28 - Math.random() * 0.4, rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.016, size: 4 + Math.random() * 4,
        color: colors[index % colors.length], heart: index % 4 === 0
      };
    });
    let start;
    let last;
    let request;
    function stop() {
      cancelAnimationFrame(request);
      ctx.clearRect(0, 0, width, height);
      canvas.hidden = true;
      stopConfetti = () => {};
    }
    stopConfetti = stop;
    function draw(now) {
      start ??= now;
      last ??= now;
      const elapsed = now - start;
      if (elapsed > 2600 || motion.matches || document.hidden) {
        stop();
        return;
      }
      const delta = Math.min(now - last, 40);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = Math.min(1, (2600 - elapsed) / 500);
      for (const p of pieces) {
        p.vy += 0.00072 * delta;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.rotation += p.spin * delta;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.heart) {
          ctx.scale(p.size / 8, p.size / 8);
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.bezierCurveTo(-14, -2, -7, -13, 0, -6);
          ctx.bezierCurveTo(7, -13, 14, -2, 0, 6);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
      request = requestAnimationFrame(draw);
    }
    request = requestAnimationFrame(draw);
  }
})();
