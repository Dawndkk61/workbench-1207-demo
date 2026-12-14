"use strict";

(() => {
  const home = document.getElementById("home");
  const bot = document.getElementById("hero-bot");
  const still = bot.querySelector(".bot-still");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const randomClips = ["glance", "proud", "think", "spark"];
  const templates = new Map();
  let remainingClips = [];
  let lastRandomClip;
  let queuedClip;
  let nextFrame;
  let svg;

  function canPlay() {
    return !home.hidden && home.dataset.homeMode === "overview" &&
      !home.hasAttribute("data-hero-entering") && !document.hidden && !reducedMotion.matches;
  }

  function showStill() {
    svg?.remove();
    svg = null;
    queuedClip = null;
    still.hidden = false;
    bot.dataset.motion = "blink";
    bot.dataset.phase = "still";
  }

  function drawRandomClip() {
    if (!remainingClips.length) remainingClips = [...randomClips];
    const choices = remainingClips.filter(key => key !== lastRandomClip);
    const key = choices[Math.floor(Math.random() * choices.length)];
    remainingClips.splice(remainingClips.indexOf(key), 1);
    lastRandomClip = key;
    return key;
  }

  function advance() {
    if (!canPlay()) return;
    if (queuedClip) {
      const key = queuedClip;
      queuedClip = null;
      play(key);
      return;
    }

    const current = bot.dataset.motion;
    if (current === "blink") {
      queuedClip = drawRandomClip();
      play("blink-to-action");
    } else {
      queuedClip = "blink";
      play("action-to-blink");
    }
  }

  function cloneScene(key) {
    if (!templates.has(key)) {
      const template = document.createElement("template");
      template.innerHTML = botScenes[key];
      templates.set(key, template.content.querySelector("svg"));
    }
    return templates.get(key).cloneNode(true);
  }

  function play(key) {
    const scene = cloneScene(key);
    const tracks = [...scene.querySelectorAll("animate, animateTransform")];
    if (!tracks.length || typeof scene.pauseAnimations !== "function" || typeof tracks[0].beginElement !== "function") return;

    scene.classList.add("bot-clip");
    scene.setAttribute("width", "80");
    scene.setAttribute("height", "80");
    const pending = new Set(tracks);
    for (const track of tracks) {
      track.setAttribute("begin", "indefinite");
      // The source blink SVG loops forever. Run one full pass in the homepage sequence.
      track.setAttribute("repeatCount", "1");
      track.setAttribute("fill", "freeze");
      track.addEventListener("endEvent", () => {
        pending.delete(track);
        if (pending.size || scene !== svg) return;
        bot.dataset.phase = "holding";
        if (canPlay()) nextFrame = requestAnimationFrame(advance);
      }, { once: true });
    }

    svg?.remove();
    bot.append(scene);
    scene.pauseAnimations();
    scene.setCurrentTime(0);
    tracks.forEach(track => track.beginElement());
    svg = scene;
    still.hidden = true;
    bot.dataset.motion = key;
    bot.dataset.phase = "playing";
    scene.unpauseAnimations();
  }

  function syncVisibility() {
    cancelAnimationFrame(nextFrame);
    if (reducedMotion.matches) {
      showStill();
      return;
    }
    if (!canPlay()) {
      svg?.pauseAnimations();
      return;
    }
    if (!svg) play("blink");
    else if (bot.dataset.phase === "holding") nextFrame = requestAnimationFrame(advance);
    else svg.unpauseAnimations();
  }

  new MutationObserver(syncVisibility).observe(home, {
    attributes: true, attributeFilter: ["hidden", "data-home-mode", "data-hero-entering"],
  });
  document.addEventListener("visibilitychange", syncVisibility);
  reducedMotion.addEventListener("change", syncVisibility);
  syncVisibility();
})();
