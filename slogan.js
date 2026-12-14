"use strict";

(() => {
  const home = document.getElementById("home");
  const reel = document.getElementById("slogan-reel");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const words = [
    { text: "Coding", color: "var(--system-blue-3)" },
    { text: "Testing", color: "var(--cyan-8)" },
    { text: "Review", color: "var(--green-8)" },
    { text: "Design", color: "var(--orange-9)" },
  ];
  const interval = 3000;
  const transition = 1000;
  const stagger = 360;
  let index = 0;
  let timer;
  let current;
  let rolling = [];

  function makeLine({ text, color }) {
    const line = document.createElement("span");
    line.className = "slogan-line";
    line.style.color = color;
    for (const letter of text) {
      const glyph = document.createElement("span");
      glyph.textContent = letter;
      line.append(glyph);
    }
    return line;
  }

  function settle() {
    rolling.forEach(animation => animation.cancel());
    rolling = [];
    for (const line of reel.querySelectorAll(".slogan-line")) {
      if (line !== current) line.remove();
    }
  }

  function advance() {
    const outgoing = current;
    index = (index + 1) % words.length;
    const incoming = makeLine(words[index]);
    reel.append(incoming);
    current = incoming;
    const steps = Math.max(outgoing.children.length, incoming.children.length) - 1;
    const roll = (line, from, to) => Array.from(line.children, (letter, offset) => letter.animate(
      [{ transform: "translateY(" + from + "%)" }, { transform: "translateY(" + to + "%)" }],
      {
        delay: offset * stagger / steps,
        duration: transition - stagger,
        easing: "cubic-bezier(0.45, 0, 0.22, 1)",
        fill: "both",
      },
    ));
    rolling = [...roll(outgoing, 0, -100), ...roll(incoming, 100, 0)];
    const batch = rolling;
    Promise.allSettled(batch.map(animation => animation.finished)).then(() => {
      if (rolling === batch) settle();
    });
  }

  function syncVisibility() {
    clearInterval(timer);
    settle();
    if (home.dataset.homeMode === "design") {
      if (index !== 3) {
        index = 3;
        const next = makeLine(words[index]);
        current.replaceWith(next);
        current = next;
      }
      return;
    }
    if (!home.hidden && !document.hidden && !reducedMotion.matches) timer = setInterval(advance, interval);
  }

  const sizing = words.map(word => {
    const line = makeLine(word);
    line.className = "slogan-size";
    return line;
  });
  current = makeLine(words[index]);
  reel.replaceChildren(...sizing, current);
  new MutationObserver(syncVisibility).observe(home, { attributes: true, attributeFilter: ["hidden", "data-home-mode"] });
  document.addEventListener("visibilitychange", syncVisibility);
  reducedMotion.addEventListener("change", syncVisibility);
  syncVisibility();
})();
