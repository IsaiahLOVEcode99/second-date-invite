(() => {
  "use strict";

  const welcome = document.getElementById("welcome");
  const journey = document.getElementById("journey");
  const stage = document.getElementById("stage");
  const stepLabel = document.getElementById("step-label");
  const accept = document.getElementById("accept");
  const decline = document.getElementById("decline");
  const back = document.getElementById("back");
  const cinema = document.getElementById("date-cinema");
  const cinemaArt = cinema.querySelector(".cinema-art");
  const cinemaNext = cinema.querySelector(".cinema-next");
  const picks = { activity: "", day: "", time: "" };
  let current = "welcome";
  let stopConfetti = () => {};
  let cinemaTimer;

  const artwork = {
    calendar: '<rect x="5" y="7" width="22" height="21" rx="3"/><path d="M11 4v6m10-6v6M5 13h22m-16 6h3m4 0h3"/>',
    clock: '<circle cx="16" cy="16" r="11"/><path d="M16 9v8l5 3"/>',
    heart: '<path d="M15.9 26.1S3.8 19.1 3.8 11.7c0-6.6 8.3-8.6 12.1-2.7 3.9-5.9 12.3-3.9 12.3 2.7 0 7.4-12.3 14.4-12.3 14.4Z"/>',
    message: '<path d="M26 15a10 10 0 0 1-10 10 14 14 0 0 1-5-1l-6 2 1.5-6A10 10 0 1 1 26 15Z"/><path d="M11 14h10m-10 4h6"/>'
  };

  const activities = [
    {
      id: "golf", name: "The Dirdie Birdie", setting: "Mini golf at The Domain",
      description: "Twelve holes. Loser owes the winner a rematch.",
      invitation: "Fri after 7 · Sat · Sun", detail: "mini golf at The Dirdie Birdie"
    },
    {
      id: "rage", name: "Rage room", setting: "25 minutes for two",
      description: "We made art last time. This time we get to break stuff.",
      invitation: "Sat · Sun", detail: "a rage room"
    },
    {
      id: "skate", name: "Ice skating", setting: "Chaparral Ice Northcross",
      description: "A few laps and a pretty good excuse to hold your hand.",
      invitation: "Sat · Sun", detail: "ice skating at Chaparral Ice Northcross"
    }
  ];
  const days = [
    { id: "fri", name: "Friday", description: "December 11", icon: "calendar" },
    { id: "sat", name: "Saturday", description: "December 12", icon: "calendar" },
    { id: "sun", name: "Sunday", description: "December 13", icon: "calendar" }
  ];
  const weekendGolf = ["5:30 PM", "6:00 PM", "6:30 PM"];
  const schedule = {
    golf: {
      fri: ["7:30 PM", "8:00 PM", "8:30 PM"],
      sat: weekendGolf,
      sun: weekendGolf
    },
    rage: {
      sat: ["7:00 PM", "7:30 PM", "8:00 PM"],
      sun: ["3:30 PM", "4:00 PM", "4:30 PM"]
    },
    skate: {
      sat: ["1:00 PM"],
      sun: ["3:30 PM"]
    }
  };

  function setPick(key, value) {
    if (picks[key] === value) return;
    if (key === "activity") picks.day = "";
    if (key === "activity" || key === "day") picks.time = "";
    picks[key] = value;
  }

  function icon(name) {
    return '<svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + artwork[name] + '</svg>';
  }

  function heading(kicker, title, copy) {
    return '<p class="stage-kicker">' + kicker + '</p><h2 class="stage-title" tabindex="-1">' + title + '</h2><p class="stage-copy">' + copy + '</p>';
  }

  function meetingButtons(slots, compact = false) {
    const rows = slots.map(({ day, time, label, detail }) => {
      const selected = day === picks.day && time === picks.time;
      return `<button type="button" class="option-row${selected ? ' is-selected' : ''}" data-day="${day}" data-time="${time}"${selected ? ' aria-current="true"' : ''}>
        <span class="option-icon">${icon(compact ? "clock" : "calendar")}</span>
        <span class="option-text"><span class="option-name">${label}</span>${detail ? '<span class="option-desc">' + detail + '</span>' : ''}</span>
        <span class="option-mark" aria-hidden="true">${selected ? '♥' : '+'}</span>
      </button>`;
    }).join("");
    return '<div class="option-list' + (compact ? ' time-grid' : '') + '">' + rows + '</div>';
  }

  function meetingPicker() {
    const activity = selectedActivity();
    const timesByDay = schedule[activity.id];
    const availableDays = days.filter(day => timesByDay[day.id]);
    const title = 'Pick <em>a time.</em>';
    if (activity.id === "skate") {
      const slots = availableDays.map(day => {
        const time = timesByDay[day.id][0];
        return { day: day.id, time, label: day.name, detail: day.description + " · Meet at " + time };
      });
      return heading(activity.name, title, "When should we meet at Chaparral Ice Northcross?") + meetingButtons(slots);
    }

    if (!timesByDay[picks.day]) setPick("day", availableDays[0].id);
    const weekdays = availableDays.map(day =>
      `<button type="button" class="weekday" data-weekday="${day.id}" aria-pressed="${picks.day === day.id}" aria-controls="meeting-times">
        <strong>${day.name}</strong><span>${day.description}</span>
      </button>`
    ).join("");
    const slots = timesByDay[picks.day].map(time => ({ day: picks.day, time, label: time }));
    const prompt = activity.id === "golf"
      ? "Pick a tee time and I’ll check with The Dirdie Birdie. All times are Austin time."
      : "Which start time works for you? All times are Austin time.";
    return heading(activity.name, title, prompt) +
      '<div class="weekdays" role="group" aria-label="Available days">' + weekdays + '</div>' +
      '<div id="meeting-times" role="group" aria-label="Times for ' + selectedDay().name + '">' + meetingButtons(slots, true) + '</div>';
  }

  function activityCards() {
    const cards = activities.map(activity => {
      const selected = picks.activity === activity.id;
      const poster = window.dateScenes?.[activity.id]?.poster || '';
      return `<button type="button" class="activity-card activity-${activity.id}" data-choice="${activity.id}"${selected ? ' aria-current="true"' : ''}>
        <span class="activity-print scene-poster" aria-hidden="true">${poster}</span>
        <span class="activity-body">
          <span class="activity-setting">${activity.setting}</span>
          <span class="activity-name">${activity.name}</span>
          <span class="activity-description">${activity.description}</span>
        </span>
        <span class="activity-invitation">${activity.invitation}<span aria-hidden="true">♥</span></span>
      </button>`;
    });
    return '<div class="activity-cards">' + cards.join('') + '</div>';
  }

  function selectedActivity() {
    return activities.find(item => item.id === picks.activity);
  }

  function selectedDay() {
    return days.find(item => item.id === picks.day);
  }

  function replyText() {
    const day = selectedDay();
    const timing = picks.activity === "skate" ? ". Let’s meet at " + picks.time : " at " + picks.time;
    return 'I’m in for round two! My pick is ' + selectedActivity().detail + ' on ' + day.name + ', ' + day.description + timing + ' (Austin time). ♥';
  }

  function messageUrl() {
    const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return 'sms:' + (appleMobile ? '&body=' : '?body=') + encodeURIComponent(replyText());
  }

  function ticket() {
    const day = selectedDay();
    const plan = picks.activity === "skate" ? "Ice skating at Chaparral Ice Northcross" : selectedActivity().name;
    const timeLabel = picks.activity === "skate" ? "Meet at" : "The time";
    return heading('Return post', 'Sounds like <em>a date.</em>', 'Open a draft and send your pick in our text thread. I’ll take it from there.') +
      '<div class="ticket"><span class="ticket-stamp" aria-hidden="true">' + icon("heart") + '</span><dl class="ticket-details"><div><dt>The plan</dt><dd>' + plan + '</dd></div><div><dt>The day</dt><dd>' + day.name + ', ' + day.description + '</dd></div><div><dt>' + timeLabel + '</dt><dd>' + picks.time + ' · Austin time</dd></div></dl></div>' +
      '<div class="reply-actions"><a class="primary-button" href="' + messageUrl() + '">' + icon("message") + ' Open Messages</a><button type="button" class="text-button" data-action="copy">Copy the plan</button></div><p class="copy-status" role="status" aria-live="polite"></p>';
  }

  function focusScreen(element) {
    element.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function show(next, focus = true) {
    current = next;
    welcome.hidden = next !== "welcome";
    journey.hidden = next === "welcome";
    if (next === "welcome") {
      stopConfetti();
      focusScreen(accept);
      return;
    }

    journey.dataset.stage = next;
    if (next !== "activity") stopConfetti();
    if (next === "activity") {
      stepLabel.textContent = "Step 01";
      stage.innerHTML = heading('Pick our date', 'Cool, cool, <em>cool.</em>', 'It’s cold outside, so I picked three dates we can do indoors. Which one sounds like us?') + activityCards();
    } else if (next === "time") {
      stepLabel.textContent = "02 / 02";
      stage.innerHTML = meetingPicker();
    } else if (next === "ticket") {
      stepLabel.textContent = "Your reply";
      stage.innerHTML = ticket();
    }
    if (focus) focusScreen(stage.querySelector(".stage-title"));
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

  function sizeEntrance() {
    const svg = cinemaArt.firstElementChild;
    if (!cinema.open || !svg) return;
    const box = svg.getBoundingClientRect();
    const frame = svg.viewBox.baseVal;
    const scale = Math.min(box.width / frame.width, box.height / frame.height);
    if (!scale) return;
    // Extra space beside the centered artwork, in its own SVG coordinates.
    const wing = Math.max(0, (box.width / scale - frame.width) / 2);
    svg.style.setProperty("--scene-wing", wing + "px");
  }
  window.addEventListener("resize", sizeEntrance);

  function chooseActivity(card) {
    if (cinema.open) return;
    stopConfetti();
    const id = card.dataset.choice;
    const scene = window.dateScenes?.[id];
    if (reducedMotion.matches || !scene) {
      setPick("activity", id);
      show("time");
      return;
    }
    cinema.dataset.activity = id;
    cinema.querySelector("h2").textContent = activities.find(activity => activity.id === id).name;
    cinemaArt.innerHTML = scene.svg;
    cinema.showModal();
    document.documentElement.classList.add("watching-date");
    sizeEntrance();
    cinema.classList.add("is-playing");
    // The final on-screen gesture normally makes the cut. Keep navigation
    // available if a browser interrupts an animation or omits its end event.
    cinemaTimer = setTimeout(finishCinema, scene.duration + 180);
  }

  function closeCinema() {
    clearTimeout(cinemaTimer);
    cinema.close();
    cinema.classList.remove("is-playing");
    document.documentElement.classList.remove("watching-date");
    cinemaArt.replaceChildren();
  }

  function finishCinema() {
    if (!cinema.open) return;
    setPick("activity", cinema.dataset.activity);
    show("time", false);
    closeCinema();
    focusScreen(stage.querySelector(".stage-title"));
  }

  cinema.addEventListener("animationend", event => {
    if (event.animationName === window.dateScenes[cinema.dataset.activity]?.cutCue) finishCinema();
  });
  cinemaNext.addEventListener("click", finishCinema);
  cinema.querySelector(".cinema-back").addEventListener("click", closeCinema);
  cinema.addEventListener("cancel", event => {
    event.preventDefault();
    closeCinema();
  });
  stage.addEventListener("click", event => {
    const element = event.target.closest("button");
    if (!element) return;
    if (element.dataset.action === "copy") {
      copyPlan(element);
      return;
    }
    if (current === "activity" && element.dataset.choice) {
      chooseActivity(element);
      return;
    }
    if (current === "time" && element.dataset.weekday) {
      setPick("day", element.dataset.weekday);
      show("time", false);
      stage.querySelector('[data-weekday="' + picks.day + '"]').focus({ preventScroll: true });
    } else if (current === "time" && element.dataset.time) {
      setPick("day", element.dataset.day);
      setPick("time", element.dataset.time);
      show("ticket");
    }
  });

  back.addEventListener("click", () => {
    const previous = { activity: "welcome", time: "activity", ticket: "time" }[current];
    if (previous) show(previous);
  });
  function acceptInvitation() {
    show("activity");
    celebrate();
  }
  accept.addEventListener("click", acceptInvitation);

  const surprise = document.getElementById("postal-surprise");
  const surpriseYes = document.getElementById("surprise-yes");
  const burst = surprise.querySelector(".surprise-burst");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let burstTimer;
  let settlePaper;

  function revealSurpriseYes() {
    clearTimeout(burstTimer);
    if (!surprise.open) return;
    surprise.classList.add("is-ready");
    surpriseYes.disabled = false;
    surpriseYes.focus({ preventScroll: true });
  }

  function openSurprise(x, y, addHistory) {
    if (surprise.open || current !== "welcome") return;
    const noRect = decline.getBoundingClientRect();
    const yesRect = accept.getBoundingClientRect();
    const origin = {
      x: x ?? noRect.left + noRect.width / 2,
      y: y ?? noRect.top + noRect.height / 2
    };
    surprise.style.setProperty("--ox", origin.x + "px");
    surprise.style.setProperty("--oy", origin.y + "px");
    surprise.style.setProperty("--hold-x", (yesRect.left + yesRect.width / 2 - window.innerWidth / 2) + "px");
    surprise.style.setProperty("--hold-y", (yesRect.top + yesRect.height / 2 - window.innerHeight / 2) + "px");
    surprise.classList.remove("is-ready");
    surpriseYes.disabled = true;
    // Measure the page before opening the modal or changing its scrollbar.
    const animate = !reducedMotion.matches && !!Element.prototype.animate && !!window.tearInvitation;
    settlePaper = window.tearInvitation?.(welcome.closest(".page"), burst, origin, animate);
    surprise.showModal();
    document.documentElement.classList.add("postal-modal-open");
    if (addHistory && !history.state?.postalSurprise) {
      history.pushState({ ...history.state, postalSurprise: true }, "");
    }
    if (animate) {
      burstTimer = setTimeout(revealSurpriseYes, 1820);
    } else {
      revealSurpriseYes();
    }
  }

  function closeSurprise() {
    clearTimeout(burstTimer);
    settlePaper?.();
    settlePaper = null;
    surprise.close();
    burst.replaceChildren();
    surprise.classList.remove("is-ready");
    document.documentElement.classList.remove("postal-modal-open");
    decline.focus({ preventScroll: true });
  }

  function leaveSurprise() {
    closeSurprise();
    if (history.state?.postalSurprise) history.back();
  }

  decline.addEventListener("click", event => {
    const pointer = event.detail > 0;
    openSurprise(pointer ? event.clientX : null, pointer ? event.clientY : null, true);
  });
  surpriseYes.addEventListener("click", () => {
    if (!surprise.open || surpriseYes.disabled) return;
    leaveSurprise();
    acceptInvitation();
  });
  surprise.addEventListener("cancel", event => {
    event.preventDefault();
    leaveSurprise();
  });
  window.addEventListener("popstate", event => {
    if (surprise.open && !event.state?.postalSurprise) closeSurprise();
    if (!surprise.open && event.state?.postalSurprise) openSurprise(null, null, false);
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && cinema.open) finishCinema();
    if (reducedMotion.matches && surprise.open) {
      settlePaper?.();
      revealSurpriseYes();
    }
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
