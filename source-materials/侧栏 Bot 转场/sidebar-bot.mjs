// Pass the trusted SVG asset text at startup. Slots are stable DOM elements.
export function createSidebarBot({ enter, exit, size = 20 }) {
  const parse = (text) => new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
  const art = { enter: parse(enter), exit: parse(exit) };
  for (const svg of Object.values(art)) {
    if (!svg.querySelector('[data-bot-figure]')) throw new Error('Invalid sidebar Bot SVG');
  }
  const marker = document.createElement('span');
  marker.setAttribute('aria-hidden', 'true');
  marker.style.cssText = `position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:${size}px;height:${size}px;pointer-events:none;display:block`;
  const shadow = marker.attachShadow({ mode: 'open' });
  let current = null, target = null, busy = false, disposed = false;

  function attach(slot) {
    if (current) current.removeAttribute('data-bot-present');
    current = slot;
    if (slot) {
      slot.append(marker);
      slot.setAttribute('data-bot-present', '');
    } else {
      marker.remove();
    }
  }

  function show(name, settled = false) {
    const svg = document.importNode(art[name], true);
    svg.style.width = svg.style.height = '100%';
    shadow.replaceChildren(svg);
    const group = svg.querySelector('[data-bot-figure]');
    const animation = group.getAnimations()[0];
    if (!animation) return Promise.resolve();
    if (settled) animation.finish();
    return animation.finished.catch(() => {});
  }

  async function update() {
    busy = true;
    try {
      while (!disposed && current !== target) {
        if (current?.isConnected) await show('exit');
        if (disposed) break;
        if (!target?.isConnected) target = null;
        attach(target);
        if (current) await show('enter');
      }
    } finally {
      busy = false;
    }
  }
  return {
    // Use once when opening the sidebar at its initial route.
    mount(slot) {
      if (disposed || busy) return;
      target = slot;
      attach(slot);
      if (slot) show('enter', true);
    },
    // Selection/highlighting stays owned by the host application.
    select(slot) {
      if (disposed) return;
      target = slot;
      if (!busy && current !== target) void update();
    },
    destroy() {
      disposed = true;
      target = null;
      shadow.querySelector('[data-bot-figure]')?.getAnimations().forEach(a => a.cancel());
      attach(null);
    }
  };
}
