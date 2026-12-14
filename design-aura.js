"use strict";

(() => {
  const RX = 538;
  const RY = 538.5;
  const CENTER_Y = -732 + RY;
  const TOP_DIST = Math.abs(CENTER_Y) / RY;
  const CELL_W = 11;
  const CELL_H = 13;
  const FONT = '500 9px "IBM Plex Mono", "SFMono-Regular", ui-monospace, monospace';
  const GLYPHS = "ilrtcosenagdxvDESGNK";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function mountAura(aura) {
    const page = aura.closest(".surface");
    const canvas = aura.querySelector(".design-aura-ascii");
    if (!page || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    function syncSize() {
      const nextWidth = aura.clientWidth;
      const nextHeight = aura.clientHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!nextWidth || !nextHeight) {
        width = 0;
        height = 0;
        return false;
      }
      if (nextWidth !== width || nextHeight !== height || nextDpr !== dpr) {
        width = nextWidth;
        height = nextHeight;
        dpr = nextDpr;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
      }
      return true;
    }

    function drawFrame(t) {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cx = width / 2;
      const minX = Math.max(CELL_W * 0.5, cx - RX);
      const maxX = Math.min(width - CELL_W * 0.5, cx + RX);
      const startCol = Math.floor(minX / CELL_W);
      const endCol = Math.ceil(maxX / CELL_W);
      const rows = Math.floor((height - 6) / CELL_H);

      for (let row = 0; row < rows; row++) {
        const y = 9 + row * CELL_H;
        const dy = (y - CENTER_Y) / RY;
        const dySq = dy * dy;
        if (dySq >= 0.99) continue;

        for (let col = startCol; col <= endCol; col++) {
          const x = col * CELL_W + CELL_W * 0.5;
          if (x < 0 || x > width) continue;
          const dx = (x - cx) / RX;
          const distSq = dx * dx + dySq;
          if (distSq >= 0.99) continue;

          const dist = Math.sqrt(distSq);
          const radial = Math.min(1, Math.max(0, (1 - dist) / (1 - TOP_DIST)));
          const radialFade = Math.pow(radial, 1.55);

          const hash = ((col * 37 + row * 17) ^ (col * 13)) & 31;
          const wave1 = Math.pow(0.5 + 0.5 * Math.sin(col * 0.085 + row * 0.055 + t * 0.45), 2.3);
          const wave2 = 0.5 + 0.5 * Math.sin(col * 0.045 - row * 0.095 + t * 0.22 + hash * 0.12);
          const energy = wave1 * 0.72 + wave2 * 0.28;
          const drift = Math.floor(t * 0.55 + hash) % 3;
          const rawIdx = Math.floor(energy * (GLYPHS.length - 3)) + drift;
          const glyph = GLYPHS[Math.min(GLYPHS.length - 1, Math.max(0, rawIdx))];
          const alpha = radialFade * (0.09 + energy * 0.30);
          if (alpha < 0.015) continue;

          ctx.fillStyle = "rgba(59, 131, 255, " + alpha.toFixed(3) + ")";
          ctx.fillText(glyph, x, y);
        }
      }
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function tick(now) {
      if (page.hidden || document.hidden || reducedMotion.matches) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= 50) {
        lastDraw = now;
        drawFrame((now - startTime) / 1000);
      }
      rafId = requestAnimationFrame(tick);
    }

    function syncState() {
      stop();
      if (page.hidden || document.hidden) return;
      if (!syncSize()) return;
      if (reducedMotion.matches) {
        drawFrame(1.4);
        return;
      }
      lastDraw = performance.now();
      drawFrame((lastDraw - startTime) / 1000);
      rafId = requestAnimationFrame(tick);
    }

    new ResizeObserver(() => {
      if (!page.hidden) syncState();
    }).observe(aura);
    new MutationObserver(syncState).observe(page, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
    document.addEventListener("visibilitychange", syncState);
    reducedMotion.addEventListener("change", syncState);
    syncState();
  }

  document.querySelectorAll(".design-aura").forEach(mountAura);
})();
