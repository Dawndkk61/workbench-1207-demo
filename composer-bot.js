"use strict";

// Geometry and following behavior from the supplied 互动输入框 · 探头进场 demo.
function createComposerBot(perch, surface, editor) {
  const entrance = perch.querySelector(".home-peek-art");
  const shadow = entrance.attachShadow({ mode: "open" });
  const source = new DOMParser().parseFromString(composerBotArt, "image/svg+xml").documentElement;
  const art = document.importNode(source, true);
  Object.assign(art.style, { width: "100%", height: "100%", display: "block", overflow: "visible" });
  shadow.append(art);
  const shell = art.querySelector("#shell-profile");
  const inner = art.querySelector("#editable-core-contour");
  const eyes = [art.querySelector("#eye-left"), art.querySelector("#eye-right")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const rad = degrees => degrees * Math.PI / 180;
  const dec = value => value.toFixed(2);
  const rest = { x: .32, y: .12 };
  const pose = { x: rest.x, y: rest.y, gazeX: rest.x, gazeY: rest.y, lift: 0 };
  let active = false;
  let pointer = null;
  let pendingPoint = null;
  let caret = rest;
  let editing = false;
  let composing = false;
  let lastTextActivity = -Infinity;
  let frame = 0;
  let previousTime = 0;
  let blinkTimer = 0;
  let blinkStart = null;

  const mirror = document.createElement("div");
  mirror.className = "composer-caret-mirror";
  mirror.setAttribute("aria-hidden", "true");
  const beforeCaret = document.createTextNode("");
  const afterCaret = document.createTextNode("");
  const marker = document.createElement("span");
  marker.textContent = "\u200b";
  mirror.append(beforeCaret, marker, afterCaret);
  document.body.append(mirror);

  // Project the same superellipsoid as the Blender master. Its dual norm gives
  // the tangent line at each screen angle, including for intermediate head poses.
  const axes = [1, .7773955, 1.0022167];
  const dual = 3.9539612 / (3.9539612 - 1);
  const scale = 181;
  const normalCount = 52;
  const step = 2 * Math.PI / normalCount;
  const normals = Array.from({ length: normalCount }, (_, k) => [Math.cos(k * step), Math.sin(k * step)]);
  const sinStep = Math.sin(step);
  function projection(x, y) {
    const yaw = rad(x * (x < 0 ? 46 : 51));
    const pitch = rad(y * 31);
    const roll = rad(x * (-4 - 25 * Math.max(0, -y) + 6 * Math.max(0, y)));
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    // Rotate around local Z, then X, then the view axis. Screen Y points down.
    return [
      [cr * cy + sr * sp * sy, -cr * sy + sr * sp * cy, sr * cp],
      [sr * cy - cr * sp * sy, -sr * sy - cr * sp * cy, -cr * cp]
    ];
  }
  function boundaryPoint(basis, n) {
    const u = axes.map((a, j) => a * (n[0] * basis[0][j] + n[1] * basis[1][j]));
    const h = (Math.abs(u[0]) ** dual + Math.abs(u[1]) ** dual + Math.abs(u[2]) ** dual) ** (1 / dual);
    const p = u.map((v, j) => axes[j] * Math.sign(v) * (Math.abs(v) / h) ** (dual - 1));
    return {
      h: scale * h,
      x: scale * (basis[0][0] * p[0] + basis[0][1] * p[1] + basis[0][2] * p[2]),
      y: scale * (basis[1][0] * p[0] + basis[1][1] * p[1] + basis[1][2] * p[2])
    };
  }
  function draw(blink = 0) {
    const basis = projection(pose.x, pose.y);
    const points = normals.map(n => boundaryPoint(basis, n));
    // The head stays tucked behind the rim at rest and rises up to it on hover.
    art.style.transform = 'translateY(' + dec((1 - pose.lift) * 17) + '%)';
    const ox = 256, oy = 455 - points[normalCount / 4].h;
    const pieces = ['M', dec(ox + points[0].x), dec(oy + points[0].y)];
    for (let i = 0; i < normalCount; i++) {
      const j = (i + 1) % normalCount;
      const a = normals[i], b = normals[j];
      const h = points[i].h, k = points[j].h;
      const cx = (h * b[1] - k * a[1]) / sinStep;
      const cy = (a[0] * k - b[0] * h) / sinStep;
      pieces.push('Q', dec(ox + cx), dec(oy + cy), dec(ox + points[j].x), dec(oy + points[j].y));
    }
    pieces.push('Z');
    const profile = pieces.join(' ');
    shell.setAttribute('d', profile);
    inner.setAttribute('d', profile);
    inner.setAttribute('transform', 'translate(11.18 15.09) scale(.961 .952)');
    const tilt = Math.atan2(basis[0][2], -basis[1][2]) * 180 / Math.PI;
    const lookLeadX = 9 * (pose.gazeX - pose.x) + 6 * pose.gazeX;
    const lookLeadY = 11 * (pose.gazeY - pose.y) + 4 * pose.gazeY;
    for (let i = 0; i < eyes.length; i++) {
      const sign = 2 * i - 1;
      const x = sign * .298;
      const y = -.776;
      const z = .085;
      const cx = ox + scale * (basis[0][0] * x + basis[0][1] * y + basis[0][2] * z) + lookLeadX;
      const cy = oy + scale * (basis[1][0] * x + basis[1][1] * y + basis[1][2] * z) + lookLeadY;
      const width = 40 * (1 - .18 * Math.abs(pose.x) - .025 * sign * pose.x);
      const openHeight = 82 * (1 - .09 * Math.abs(pose.y));
      const height = Math.max(8, openHeight * (1 - .9 * blink));
      const r = Math.min(width, height) / 2;
      const eye = eyes[i];
      eye.setAttribute('x', dec(cx - width / 2)); eye.setAttribute('y', dec(cy - height / 2));
      eye.setAttribute('width', dec(width)); eye.setAttribute('height', dec(height));
      eye.setAttribute('rx', dec(r)); eye.setAttribute('ry', dec(r));
      eye.setAttribute('transform', 'rotate(' + dec(tilt) + ' ' + dec(cx) + ' ' + dec(cy) + ')');
    }
  }
  art.setAttribute('viewBox', '26 40 460 420');

  function wake() {
    if (!active || document.hidden || frame) return;
    previousTime = 0;
    frame = requestAnimationFrame(tick);
  }

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    if (!active || reduce.matches || document.hidden) return;
    blinkTimer = setTimeout(() => {
      if (!editing && !entrance.hasAttribute("data-bot-peek")) {
        blinkStart = performance.now();
        wake();
      }
      scheduleBlink();
    }, 3700 + Math.random() * 2400);
  }

  function tick(now) {
    const dt = previousTime ? Math.min(.05, (now - previousTime) / 1000) : 1 / 60;
    previousTime = now;
    if (pendingPoint) {
      updatePointer(pendingPoint.x, pendingPoint.y);
      pendingPoint = null;
    }
    const entering = entrance.hasAttribute("data-bot-peek");
    const state = entering || reduce.matches ? "idle" : editing ? "typing" : pointer?.state ?? "idle";
    perch.dataset.state = state;
    let aim = state === "typing" ? caret : state === "idle" ? rest : pointer;
    let headPitch = aim.y;
    let targetLift = 0;
    if (state === "hover") {
      headPitch = -.77 - .13 * Math.abs(aim.x) + .10 * aim.y;
      aim = { x: aim.x, y: headPitch + .16 * aim.y };
      targetLift = 1;
    } else if (state === "follow") {
      headPitch = .06 + .43 * aim.y;
    } else if (state === "input" || state === "typing") {
      targetLift = .63;
    }
    const headEase = reduce.matches ? 1 : 1 - Math.exp(-dt / .145);
    const eyeEase = reduce.matches ? 1 : 1 - Math.exp(-dt / .043);
    pose.x += (aim.x - pose.x) * headEase;
    pose.y += (headPitch - pose.y) * headEase;
    pose.lift += (targetLift - pose.lift) * headEase;
    pose.gazeX += (aim.x - pose.gazeX) * eyeEase;
    pose.gazeY += (aim.y - pose.gazeY) * eyeEase;
    let blink = 0;
    if (blinkStart !== null) {
      const time = (now - blinkStart) / 156;
      if (time >= 1 || editing || reduce.matches) blinkStart = null;
      else blink = Math.sin(Math.PI * Math.max(0, time)) ** 1.2;
    }
    draw(blink);
    const error = Math.max(Math.abs(aim.x - pose.x), Math.abs(headPitch - pose.y), Math.abs(targetLift - pose.lift),
      Math.abs(aim.x - pose.gazeX), Math.abs(aim.y - pose.gazeY));
    frame = error > .001 || blinkStart !== null ? requestAnimationFrame(tick) : 0;
  }

  function aimAt(x, y, box = perch.getBoundingClientRect()) {
    const dx = x - (box.left + box.width / 2);
    const dy = y - (box.top + box.height * .49);
    return { x: dx / Math.hypot(dx, 106), y: dy / Math.hypot(dy, 85) };
  }

  function clearPointer() {
    pendingPoint = null;
    if (!pointer) return;
    pointer = null;
    wake();
  }

  function move(event) {
    if (!active || document.hidden || event.pointerType === "touch" || reduce.matches) return;
    pendingPoint = { x: event.clientX, y: event.clientY };
    wake();
  }

  function updatePointer(x, y) {
    const stage = surface.getBoundingClientRect();
    const box = perch.getBoundingClientRect();
    const dx = Math.max(stage.left - x, 0, x - stage.right);
    const dy = Math.max(stage.top - y, 0, y - stage.bottom);
    const overHead = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    const faceX = box.left + box.width / 2;
    const faceY = box.top + box.height * .49;
    const offsetX = x - faceX;
    const aboveFace = faceY - y;
    const aboveHead = aboveFace >= 0 && aboveFace <= box.width * 1.85 &&
      Math.abs(offsetX) <= box.width * 2.45;
    const state = dx === 0 && dy === 0 ? "input" : overHead || aboveHead ? "hover" : "follow";
    if (editing && !composing && state === "hover" &&
        (pointer?.state !== "hover" || performance.now() - lastTextActivity > 700)) editing = false;
    const aim = aimAt(x, y, box);
    if (state === "follow") {
      // Spread the distant gaze across the viewport; keep stronger poses for close interaction.
      const reachX = Math.max(106, document.documentElement.clientWidth * .32);
      const reachY = Math.max(85, document.documentElement.clientHeight * .32);
      aim.x = .86 * offsetX / Math.hypot(offsetX, reachX);
      aim.y = -.86 * aboveFace / Math.hypot(aboveFace, reachY);
    }
    if (state === "hover") {
      const space = offsetX < 0 ? faceX : document.documentElement.clientWidth - faceX;
      const reach = clamp(space * .8, 28, box.width * 1.18);
      const t = clamp((Math.abs(offsetX) - 4) / (reach - 4), 0, 1);
      aim.x = Math.sign(offsetX) * t * t * (3 - 2 * t);
    }
    pointer = { ...aim, state };
  }

  function updateCaret() {
    if (!active || !editing) return;
    const box = editor.getBoundingClientRect();
    const type = getComputedStyle(editor);
    Object.assign(mirror.style, {
      width: editor.clientWidth + "px",
      font: type.font,
      letterSpacing: type.letterSpacing,
      tabSize: type.tabSize,
    });
    const end = editor.selectionDirection === "backward" ? editor.selectionStart : editor.selectionEnd;
    beforeCaret.textContent = editor.value.slice(0, end);
    afterCaret.textContent = editor.value.slice(end);
    const m = mirror.getBoundingClientRect();
    const c = marker.getBoundingClientRect();
    const x = clamp(box.left + c.left - m.left, box.left, box.right);
    const y = clamp(box.top + c.top - m.top - editor.scrollTop + c.height / 2, box.top, box.bottom);
    caret = aimAt(x, y);
    wake();
  }

  function editorChanged() {
    if (!active) return;
    lastTextActivity = performance.now();
    editing = (composing || !!editor.value.length) && document.activeElement === editor;
    if (editing) {
      pendingPoint = null;
      blinkStart = null;
    }
    updateCaret();
    wake();
  }

  function finishEntrance() {
    entrance.removeAttribute("data-bot-peek");
    updateCaret();
    wake();
  }

  entrance.addEventListener("animationend", event => {
    if (event.animationName === "composer-bot-peek") finishEntrance();
  });
  editor.addEventListener("focus", editorChanged);
  editor.addEventListener("input", editorChanged);
  editor.addEventListener("blur", () => { editing = false; composing = false; wake(); });
  editor.addEventListener("compositionstart", () => { composing = true; editorChanged(); });
  editor.addEventListener("compositionend", () => { composing = false; editorChanged(); });
  editor.addEventListener("scroll", updateCaret, { passive: true });
  document.addEventListener("selectionchange", updateCaret);
  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerout", event => { if (!event.relatedTarget) clearPointer(); });
  window.addEventListener("blur", clearPointer);
  window.addEventListener("resize", updateCaret, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    if (document.hidden) {
      clearPointer();
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(blinkTimer);
      blinkStart = null;
    } else {
      updateCaret();
      scheduleBlink();
      wake();
    }
  });
  reduce.addEventListener("change", () => {
    if (!active) return;
    clearPointer();
    blinkStart = null;
    if (reduce.matches) finishEntrance();
    scheduleBlink();
    wake();
  });

  return {
    start() {
      active = true;
      pointer = null;
      blinkStart = null;
      Object.assign(pose, { x: rest.x, y: rest.y, gazeX: rest.x, gazeY: rest.y, lift: 0 });
      perch.dataset.state = "idle";
      if (!reduce.matches) entrance.setAttribute("data-bot-peek", "enter");
      draw();
      editorChanged();
      scheduleBlink();
    },
    stop() {
      active = false;
      pendingPoint = null;
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(blinkTimer);
      entrance.removeAttribute("data-bot-peek");
    },
  };
}

// Original composer-bot.svg, embedded to also work with local HTML.
const composerBotArt = "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:inkscape=\"http://www.inkscape.org/namespaces/inkscape\" version=\"1.1\" width=\"460\" height=\"420\" viewBox=\"26 -31.4 460 420\" role=\"img\" aria-labelledby=\"bot-title bot-desc\">\n  <title id=\"bot-title\">方形 Bot · 蓝色胶囊眼</title>\n  <desc id=\"bot-desc\">互动输入框基础姿态，蓝色渐变方头和白色胶囊眼。</desc>\n  <defs>\n    <linearGradient id=\"shell-tint\" gradientUnits=\"userSpaceOnUse\" x1=\"59\" y1=\"390\" x2=\"402\" y2=\"75\" inkscape:label=\"薄壳 · 冰蓝与淡紫\">\n      <stop offset=\"0\" stop-color=\"#CEF2FF\" stop-opacity=\"0.7\"/>\n      <stop offset=\"0.29\" stop-color=\"#DCEAFF\" stop-opacity=\"0.78\"/>\n      <stop offset=\"0.52\" stop-color=\"#DFD9FD\" stop-opacity=\"0.76\"/>\n      <stop offset=\"0.78\" stop-color=\"#CFEAFF\" stop-opacity=\"0.74\"/>\n      <stop offset=\"1\" stop-color=\"#C4ECFF\" stop-opacity=\"0.65\"/>\n    </linearGradient>\n    <radialGradient id=\"blue-body\" gradientUnits=\"userSpaceOnUse\" cx=\"0\" cy=\"0\" r=\"1\" gradientTransform=\"matrix(229 -42 40 188 259 253)\" inkscape:label=\"主体 · 蓝心到浅蓝边缘\">\n      <stop offset=\"0\" stop-color=\"#0670F1\"/>\n      <stop offset=\"0.26\" stop-color=\"#0979F5\"/>\n      <stop offset=\"0.52\" stop-color=\"#1387FA\"/>\n      <stop offset=\"0.7\" stop-color=\"#2994FC\"/>\n      <stop offset=\"0.84\" stop-color=\"#5BA9FE\"/>\n      <stop offset=\"0.94\" stop-color=\"#8CC1FF\"/>\n      <stop offset=\"1\" stop-color=\"#A7D2FF\"/>\n    </radialGradient>\n    <linearGradient id=\"upper-air\" gradientUnits=\"userSpaceOnUse\" x1=\"265\" y1=\"65\" x2=\"259\" y2=\"147\" inkscape:label=\"上缘 · 雾蓝过渡\">\n      <stop offset=\"0\" stop-color=\"#ECEDFF\" stop-opacity=\"0.78\"/>\n      <stop offset=\"0.23\" stop-color=\"#C7DFFF\" stop-opacity=\"0.56\"/>\n      <stop offset=\"0.54\" stop-color=\"#92C6FF\" stop-opacity=\"0.18\"/>\n      <stop offset=\"1\" stop-color=\"#72BAFF\" stop-opacity=\"0\"/>\n    </linearGradient>\n    <linearGradient id=\"lower-air\" gradientUnits=\"userSpaceOnUse\" x1=\"253\" y1=\"454\" x2=\"248\" y2=\"353\" inkscape:label=\"下缘 · 透蓝过渡\">\n      <stop offset=\"0\" stop-color=\"#CCEFFF\" stop-opacity=\"0.82\"/>\n      <stop offset=\"0.25\" stop-color=\"#A0D7FF\" stop-opacity=\"0.68\"/>\n      <stop offset=\"0.63\" stop-color=\"#77BEFF\" stop-opacity=\"0.2\"/>\n      <stop offset=\"1\" stop-color=\"#58ADFF\" stop-opacity=\"0\"/>\n    </linearGradient>\n    <linearGradient id=\"edge-tint\" gradientUnits=\"userSpaceOnUse\" x1=\"40\" y1=\"292\" x2=\"119\" y2=\"269\" inkscape:label=\"左侧 · 薄蓝过渡\">\n      <stop offset=\"0\" stop-color=\"#D9F1FF\" stop-opacity=\"0.65\"/>\n      <stop offset=\"0.27\" stop-color=\"#C4E2FF\" stop-opacity=\"0.45\"/>\n      <stop offset=\"0.65\" stop-color=\"#90C7FF\" stop-opacity=\"0.16\"/>\n      <stop offset=\"1\" stop-color=\"#65ADFF\" stop-opacity=\"0\"/>\n    </linearGradient>\n    <clipPath id=\"core-profile\" clipPathUnits=\"userSpaceOnUse\" inkscape:label=\"蓝色主体轮廓\">\n      <path id=\"editable-core-contour\" d=\"M 447.94 314.62 Q 447.94 341.49 445.85 358.67 Q 444.57 369.28 442.37 378.20 Q 440.63 385.27 438.27 391.49 Q 436.22 396.88 433.70 401.69 Q 431.39 406.09 428.65 410.05 Q 426.05 413.83 423.04 417.22 Q 420.07 420.58 416.69 423.57 Q 413.21 426.65 409.29 429.36 Q 405.10 432.25 400.38 434.73 Q 395.08 437.51 389.07 439.79 Q 381.88 442.52 373.53 444.58 Q 362.25 447.35 348.07 449.08 Q 299.29 455.00 217.16 455.00 Q 195.54 455.00 179.19 453.02 Q 162.48 450.99 143.87 446.40 Q 134.96 444.20 127.55 441.39 Q 121.47 439.09 116.13 436.28 Q 111.35 433.78 107.10 430.84 Q 103.10 428.08 99.54 424.93 Q 96.07 421.85 92.99 418.37 Q 89.86 414.85 87.14 410.90 Q 84.25 406.72 81.81 402.06 Q 79.10 396.89 76.89 391.08 Q 74.29 384.23 72.36 376.37 Q 69.81 366.03 68.27 353.33 Q 64.06 318.68 64.06 226.10 Q 64.06 199.23 66.15 182.06 Q 67.43 171.45 69.63 162.53 Q 71.37 155.46 73.73 149.23 Q 75.78 143.85 78.30 139.04 Q 80.61 134.63 83.35 130.68 Q 85.95 126.90 88.96 123.51 Q 91.93 120.15 95.31 117.15 Q 98.79 114.07 102.71 111.37 Q 106.90 108.47 111.62 106.00 Q 116.92 103.21 122.93 100.94 Q 130.12 98.21 138.47 96.15 Q 149.75 93.37 163.93 91.65 Q 212.71 85.73 294.84 85.73 Q 316.46 85.73 332.81 87.71 Q 349.52 89.74 368.13 94.33 Q 377.04 96.53 384.45 99.34 Q 390.53 101.64 395.87 104.44 Q 400.65 106.95 404.90 109.89 Q 408.90 112.64 412.46 115.80 Q 415.93 118.88 419.01 122.35 Q 422.14 125.88 424.86 129.83 Q 427.75 134.00 430.19 138.67 Q 432.90 143.84 435.11 149.65 Q 437.71 156.49 439.64 164.36 Q 442.19 174.69 443.73 187.39 Q 447.94 222.04 447.94 314.62 Z\" inkscape:label=\"主体剪裁路径\" transform=\"translate(11.18 15.09) scale(.961 .952)\"/>\n    </clipPath>\n  </defs>\n  <g id=\"outer-shell\" inkscape:label=\"01 透明外壳\" inkscape:groupmode=\"layer\">\n    <path id=\"shell-profile\" d=\"M 447.94 314.62 Q 447.94 341.49 445.85 358.67 Q 444.57 369.28 442.37 378.20 Q 440.63 385.27 438.27 391.49 Q 436.22 396.88 433.70 401.69 Q 431.39 406.09 428.65 410.05 Q 426.05 413.83 423.04 417.22 Q 420.07 420.58 416.69 423.57 Q 413.21 426.65 409.29 429.36 Q 405.10 432.25 400.38 434.73 Q 395.08 437.51 389.07 439.79 Q 381.88 442.52 373.53 444.58 Q 362.25 447.35 348.07 449.08 Q 299.29 455.00 217.16 455.00 Q 195.54 455.00 179.19 453.02 Q 162.48 450.99 143.87 446.40 Q 134.96 444.20 127.55 441.39 Q 121.47 439.09 116.13 436.28 Q 111.35 433.78 107.10 430.84 Q 103.10 428.08 99.54 424.93 Q 96.07 421.85 92.99 418.37 Q 89.86 414.85 87.14 410.90 Q 84.25 406.72 81.81 402.06 Q 79.10 396.89 76.89 391.08 Q 74.29 384.23 72.36 376.37 Q 69.81 366.03 68.27 353.33 Q 64.06 318.68 64.06 226.10 Q 64.06 199.23 66.15 182.06 Q 67.43 171.45 69.63 162.53 Q 71.37 155.46 73.73 149.23 Q 75.78 143.85 78.30 139.04 Q 80.61 134.63 83.35 130.68 Q 85.95 126.90 88.96 123.51 Q 91.93 120.15 95.31 117.15 Q 98.79 114.07 102.71 111.37 Q 106.90 108.47 111.62 106.00 Q 116.92 103.21 122.93 100.94 Q 130.12 98.21 138.47 96.15 Q 149.75 93.37 163.93 91.65 Q 212.71 85.73 294.84 85.73 Q 316.46 85.73 332.81 87.71 Q 349.52 89.74 368.13 94.33 Q 377.04 96.53 384.45 99.34 Q 390.53 101.64 395.87 104.44 Q 400.65 106.95 404.90 109.89 Q 408.90 112.64 412.46 115.80 Q 415.93 118.88 419.01 122.35 Q 422.14 125.88 424.86 129.83 Q 427.75 134.00 430.19 138.67 Q 432.90 143.84 435.11 149.65 Q 437.71 156.49 439.64 164.36 Q 442.19 174.69 443.73 187.39 Q 447.94 222.04 447.94 314.62 Z\" fill=\"url(#shell-tint)\" inkscape:label=\"冰蓝薄壳\"/>\n  </g>\n  <g id=\"blue-core\" inkscape:label=\"02 蓝色主体\" inkscape:groupmode=\"layer\" clip-path=\"url(#core-profile)\">\n    <rect id=\"body-colour\" x=\"28\" y=\"48\" width=\"456\" height=\"416\" fill=\"url(#blue-body)\" inkscape:label=\"蓝心与外缘渐变\"/>\n    <g id=\"soft-edge\" inkscape:label=\"柔边 · 上缘、左侧与底缘\" inkscape:groupmode=\"layer\">\n      <rect id=\"wash-upper-air\" x=\"28\" y=\"48\" width=\"456\" height=\"416\" fill=\"url(#upper-air)\" inkscape:label=\"上缘雾蓝\"/>\n      <rect id=\"wash-edge-tint\" x=\"28\" y=\"48\" width=\"456\" height=\"416\" fill=\"url(#edge-tint)\" inkscape:label=\"左侧薄蓝\"/>\n      <rect id=\"wash-lower-air\" x=\"28\" y=\"48\" width=\"456\" height=\"416\" fill=\"url(#lower-air)\" inkscape:label=\"底缘透蓝\"/>\n    </g>\n  </g>\n  <g id=\"eyes\" inkscape:label=\"04 白色胶囊眼\" inkscape:groupmode=\"layer\">\n    <rect id=\"eye-left\" x=\"226.51\" y=\"224.89\" width=\"38.02\" height=\"81.11\" rx=\"19.01\" ry=\"19.01\" fill=\"#F9FEFF\" transform=\"rotate(-1.05 245.52 265.45)\" inkscape:label=\"左眼 · 胶囊\"/>\n    <rect id=\"eye-right\" x=\"330.31\" y=\"221.03\" width=\"37.38\" height=\"81.11\" rx=\"18.69\" ry=\"18.69\" fill=\"#F9FEFF\" transform=\"rotate(-1.05 349.00 261.58)\" inkscape:label=\"右眼 · 胶囊\"/>\n  </g>\n</svg>";
