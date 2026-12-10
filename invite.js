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

  function options(key, choices, layout = "") {
    const rows = choices.map(choice => {
      const selected = choice.id === picks[key];
      const description = choice.description ? '<span class="option-desc">' + choice.description + '</span>' : "";
      return '<button type="button" class="option-row' + (selected ? ' is-selected' : '') + '" data-choice="' + choice.id + '"' + (selected ? ' aria-current="true"' : '') + '><span class="option-icon">' + icon(choice.icon) + '</span><span class="option-text"><span class="option-name">' + choice.name + '</span>' + description + '</span><span class="option-mark" aria-hidden="true">' + (selected ? '♥' : '+') + '</span></button>';
    }).join("");
    return '<div class="option-list ' + layout + '">' + rows + '</div>';
  }

  function activityCards() {
    const cards = activities.map(activity => {
      const selected = picks.activity === activity.id;
      const scene = window.dateScenes?.[activity.id];
      const poster = scene?.svg.replace('viewBox="0 0 360 350"', 'viewBox="0 55 360 245"') || '';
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
    } else if (next === "day") {
      const activityDays = schedule[picks.activity];
      const fixedTimes = Object.values(activityDays).every(times => times.length === 1);
      stepLabel.textContent = fixedTimes ? "02 / 02" : "02 / 03";
      const dayChoices = days.filter(day => activityDays[day.id]).map(day => {
        if (activityDays[day.id].length === 1) {
          return { ...day, description: day.description + " · Meet at " + activityDays[day.id][0] };
        }
        return day;
      });
      const prompt = picks.activity === "skate" ? "When should we meet at Chaparral Ice Northcross?" : "Which day this weekend works for you?";
      const title = fixedTimes ? 'Pick <em>a time.</em>' : 'Pick <em>a day.</em>';
      stage.innerHTML = heading(selectedActivity().name, title, prompt) + options("day", dayChoices);
    } else if (next === "time") {
      stepLabel.textContent = "03 / 03";
      const day = selectedDay();
      const timeChoices = schedule[picks.activity][day.id].map(name => ({ id: name, name, icon: "clock" }));
      const prompt = picks.activity === "golf"
        ? "Pick your favorite tee time and I’ll check with The Dirdie Birdie. All times are Austin time."
        : "Which start time works for you? All times are Austin time.";
      const layout = picks.activity === "rage" ? "time-grid" : "";
      stage.innerHTML = heading(day.name + ', ' + day.description, 'What <em>time?</em>', prompt) + options("time", timeChoices, layout);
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

  function chooseActivity(card) {
    if (cinema.open) return;
    stopConfetti();
    const id = card.dataset.choice;
    const scene = window.dateScenes?.[id];
    if (reducedMotion.matches || !scene) {
      setPick("activity", id);
      show("day");
      return;
    }
    cinema.dataset.activity = id;
    cinema.querySelector("h2").textContent = activities.find(activity => activity.id === id).name;
    cinemaNext.textContent = id === "skate" ? "Pick a time" : "Pick a day";
    cinemaArt.innerHTML = scene.svg;
    cinema.showModal();
    document.documentElement.classList.add("watching-date");
    cinema.classList.add("is-playing");
    cinemaTimer = setTimeout(() => finishCinema(true), scene.duration);
  }

  function closeCinema() {
    clearTimeout(cinemaTimer);
    cinema.close();
    cinema.classList.remove("is-playing", "is-leaving");
    document.documentElement.classList.remove("watching-date");
    cinemaArt.replaceChildren();
  }

  function finishCinema(fade) {
    if (!cinema.open || cinema.classList.contains("is-leaving")) return;
    clearTimeout(cinemaTimer);
    setPick("activity", cinema.dataset.activity);
    show("day", false);
    window.scrollTo({ top: 0, behavior: "instant" });
    const reveal = () => {
      closeCinema();
      focusScreen(stage.querySelector(".stage-title"));
    };
    if (fade && !reducedMotion.matches) {
      cinema.classList.add("is-leaving");
      cinemaTimer = setTimeout(reveal, 250);
    } else {
      reveal();
    }
  }

  function cancelCinema() {
    if (cinema.classList.contains("is-leaving")) return;
    closeCinema();
  }
  cinemaNext.addEventListener("click", () => finishCinema(false));
  cinema.querySelector(".cinema-back").addEventListener("click", cancelCinema);
  cinema.addEventListener("cancel", event => {
    event.preventDefault();
    cancelCinema();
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
    if (current === "day" && element.dataset.choice) {
      setPick("day", element.dataset.choice);
      const times = schedule[picks.activity][picks.day];
      if (times.length === 1) {
        setPick("time", times[0]);
        show("ticket");
      } else {
        show("time");
      }
    } else if (current === "time" && element.dataset.choice) {
      setPick("time", element.dataset.choice);
      show("ticket");
    }
  });

  back.addEventListener("click", () => {
    if (current === "ticket") {
      show(schedule[picks.activity][picks.day].length === 1 ? "day" : "time");
      return;
    }
    const previous = { activity: "welcome", day: "activity", time: "day" }[current];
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
    if (reducedMotion.matches && cinema.open) finishCinema(false);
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
