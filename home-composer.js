"use strict";

(() => {
  const home = document.getElementById("home");
  const identity = home.querySelector(".home-identity");
  const hero = document.getElementById("hero-bot");
  const activity = home.querySelector(".activity");
  const composer = home.querySelector(".home-composer");
  const form = composer.querySelector(".composer");
  const surface = composer.querySelector(".composer-box");
  const editor = composer.querySelector(".prompt");
  const suggestions = composer.querySelector(".home-suggestions");
  const designGallery = document.getElementById("home-design-gallery");
  const modeTag = form.querySelector(".composer-mode-tag");
  const designSystemSelect = form.querySelector(".design-system-select");
  const perch = composer.querySelector("[data-bot-perch]");
  const peekArt = perch.querySelector(".home-peek-art");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const follower = createComposerBot(perch, surface, editor);
  const activeAnimations = new Set();
  const slideDuration = 480;
  const peekExitDuration = 160;
  const isExpanded = mode => mode === "compose" || mode === "design";

  function animate(node, keyframes, options, onFinish) {
    const animation = node.animate(keyframes, { easing: "cubic-bezier(.25,.74,.25,1)", fill: "both", ...options });
    activeAnimations.add(animation);
    animation.finished.then(() => {
      if (!activeAnimations.delete(animation)) return;
      onFinish?.();
      animation.cancel();
    }, () => activeAnimations.delete(animation));
  }

  function clearAnimations() {
    for (const animation of activeAnimations) animation.cancel();
    activeAnimations.clear();
    peekArt.style.removeProperty("transform");
    home.removeAttribute("data-hero-entering");
  }

  function slideFrom(node, top, options) {
    const dy = top - node.getBoundingClientRect().top;
    if (dy) animate(node, [{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], options);
  }

  function applyModeContent(nextMode) {
    const inDesign = nextMode === "design";
    const expanded = isExpanded(nextMode);
    suggestions.hidden = !expanded || inDesign;
    designGallery.hidden = !inDesign;
    modeTag.hidden = !inDesign;
    designSystemSelect.hidden = !inDesign;
    editor.placeholder = inDesign ? "" : "默认文案";
  }

  function transitionTo(nextMode, allowMotion = true) {
    const prevMode = home.dataset.homeMode || "overview";
    if (nextMode === prevMode) return;
    const wasExpanded = isExpanded(prevMode);
    const willExpand = isExpanded(nextMode);
    const motion = allowMotion && !home.hidden && !reduce.matches;
    const composerTop = motion ? composer.getBoundingClientRect().top : 0;
    const identityTop = motion ? identity.getBoundingClientRect().top : 0;
    const activityTop = motion ? activity.getBoundingClientRect().top : 0;
    const heroStyle = motion ? getComputedStyle(hero) : null;
    const heroFrom = heroStyle ? { opacity: heroStyle.opacity, transform: heroStyle.transform } : null;
    const activityOpacity = motion ? getComputedStyle(activity).opacity : null;
    const peekTransform = motion && !willExpand ? getComputedStyle(peekArt).transform : null;
    if (!(wasExpanded && willExpand)) clearAnimations();

    home.dataset.homeMode = nextMode;
    home.toggleAttribute("data-hero-entering", !willExpand && motion);
    activity.inert = willExpand;
    applyModeContent(nextMode);

    if (wasExpanded && willExpand) {
      if (nextMode === "design") home.scrollTop = 0;
      if (motion) {
        const panel = nextMode === "design" ? designGallery : suggestions;
        animate(panel, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 210 });
      }
      return;
    }

    perch.hidden = !willExpand && !motion;
    if (willExpand) {
      home.scrollTop = 0;
      follower.start();
    } else {
      follower.stop();
    }
    if (!motion) return;

    // FLIP the existing form into place so its focus, selection and draft survive.
    const slideDelay = willExpand ? 0 : peekExitDuration;
    slideFrom(composer, composerTop, { duration: slideDuration - slideDelay, delay: slideDelay });
    slideFrom(identity, identityTop, { duration: slideDuration });
    if (Number(activityOpacity) > .01) slideFrom(activity, activityTop, { duration: 210 });
    animate(activity, [{ opacity: activityOpacity }, { opacity: willExpand ? 0 : 1 }],
      { duration: 210, delay: willExpand ? 0 : 180 });
    if (willExpand) {
      animate(hero, [heroFrom, { opacity: 0, transform: "scale(0)" }], { duration: 240 });
      const panel = nextMode === "design" ? designGallery : suggestions;
      animate(panel, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
        { duration: 210, delay: 190 });
      return;
    }

    // Freeze the current pose even when focus leaves during the entrance.
    peekArt.style.transform = peekTransform;
    animate(peekArt, [
      { opacity: 1, scale: "1", translate: "0 0" },
      { opacity: 0, scale: "0", translate: "0 8px" },
    ], { duration: peekExitDuration, easing: "cubic-bezier(.4,0,.78,.48)" }, () => {
      perch.hidden = true;
      peekArt.style.removeProperty("transform");
    });

    const heroWasVisible = Number(heroFrom.opacity) > .01;
    const heroStart = heroWasVisible ? heroFrom : { opacity: 0, transform: "translateY(5px) scale(0,0)" };
    animate(hero, [
      { ...heroStart, easing: "cubic-bezier(.16,.68,.28,1)" },
      { opacity: 1, transform: "translateY(-2px) scale(1.035,1.075)", offset: .68, easing: "cubic-bezier(.24,.55,.4,1)" },
      { opacity: 1, transform: "translateY(0) scale(1,1)" },
    ], { duration: 260, delay: heroWasVisible ? 0 : peekExitDuration, easing: "linear" },
    () => home.removeAttribute("data-hero-entering"));
  }

  function exitDesignToCompose() {
    if (home.dataset.homeMode !== "design") return;
    transitionTo("compose");
    editor.focus({ preventScroll: true });
    home.dispatchEvent(new Event("home-exit-design-to-compose"));
  }

  editor.addEventListener("focus", () => {
    if (home.dataset.homeMode === "overview") transitionTo("compose");
  });
  editor.addEventListener("keydown", event => {
    if (event.key === "Backspace" && !event.isComposing && home.dataset.homeMode === "design" &&
        !editor.value && editor.selectionStart === 0 && editor.selectionEnd === 0) {
      event.preventDefault();
      exitDesignToCompose();
    }
  });
  modeTag.addEventListener("click", exitDesignToCompose);
  form.addEventListener("mousedown", event => {
    // Keep focus while clicking the composer padding or toolbar buttons.
    if (event.button === 0 && form.contains(document.activeElement) &&
        !event.target.closest("textarea, select")) event.preventDefault();
  });
  surface.addEventListener("click", event => {
    if (event.target.closest("button, select, label, .prompt")) return;
    editor.focus({ preventScroll: true });
  });
  function returnToOverview() {
    if (home.dataset.homeMode === "overview") return;
    const wasDesign = home.dataset.homeMode === "design";
    if (form.contains(document.activeElement)) document.activeElement.blur();
    transitionTo("overview");
    if (wasDesign) home.dispatchEvent(new Event("home-exit-design-to-overview"));
  }

  home.addEventListener("home-reset", returnToOverview);
  home.addEventListener("home-enter-design", event => {
    transitionTo("design", event.detail?.motion ?? true);
    editor.focus({ preventScroll: true });
  });
  home.addEventListener("home-exit-design", () => {
    if (home.dataset.homeMode === "design") transitionTo("compose");
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.isComposing || home.hidden ||
        home.dataset.homeMode === "overview" || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    returnToOverview();
  });
  new MutationObserver(() => {
    if (!home.hidden) return;
    transitionTo("overview", false);
    clearAnimations();
    perch.hidden = true;
  }).observe(home, { attributes: true, attributeFilter: ["hidden"] });
  reduce.addEventListener("change", () => {
    if (!reduce.matches) return;
    clearAnimations();
    perch.hidden = !isExpanded(home.dataset.homeMode);
  });
  if (location.hash === "#home-design" && !home.hidden) {
    transitionTo("design", false);
  }
})();
