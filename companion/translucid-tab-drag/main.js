const { Plugin } = require('obsidian');

module.exports = class TabDrag extends Plugin {
  onload() {
    const remote = require('@electron/remote');
    const screen = remote.screen;
    const win = remote.getCurrentWindow();
    const body = document.body;
    const selector = '.workspace-split.mod-root .workspace-tabs > .workspace-tab-header-container';
    const overlay = document.createElement('div');
    overlay.className = 'tld-drag-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    body.append(overlay);
    let bar, timer, frame, bounds;
    const stop = () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      timer = frame = null;
      bar?.classList.remove('tld-drag-open');
      bar = null;
      overlay.replaceChildren();
    };
    const draw = () => {
      frame = null;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      if (rect.bottom < 39) return;
      const inner = bar.querySelector('.workspace-tab-header-container-inner');
      if (!inner) return;
      const bounds = inner.getBoundingClientRect();
      const controls = document.querySelector('.titlebar-button-container.mod-right')?.getBoundingClientRect();
      const limit = Math.min(bounds.right, controls?.width ? controls.left : innerWidth);
      const start = Math.max(0, bounds.left);
      const zones = [];
      const add = (x, y, width, height) => {
        if (width < 1) return;
        const el = document.createElement('div');
        el.style.cssText = 'left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px';
        zones.push(el);
      };
      add(start, 0, limit-start, 10);
      let prev;
      const tabs = Array.from(inner.children).filter(t => t.matches('.workspace-tab-header'))
        .map(t => t.getBoundingClientRect()).filter(r => r.width && r.right > start && r.left < limit)
        .sort((a,b) => a.left-b.left);
      for (const r of tabs) {
        if (prev) add(prev.right, 10, r.left-prev.right, 30);
        prev = r;
      }
      overlay.replaceChildren(...zones);
    };
    const schedule = () => {
      if (bar && !frame) frame = requestAnimationFrame(draw);
    };
    const check = () => {
      if (!bar?.isConnected || !body.matches('.tld-tab-pushdown.is-frameless') ||
          document.querySelector('.modal-container, .menu, .prompt')) return stop();
      // Native caption regions deliver no DOM mouse moves. Electron uses
      // screen DIP coordinates, so account for the user's Obsidian zoom.
      const point = screen.getCursorScreenPoint();
      const zoom = bounds.width / innerWidth;
      const x = point.x - bounds.x, y = point.y - bounds.y;
      if (x < 0 || x >= bounds.width || y < 0 || y >= 40 * zoom) stop();
      else if (!overlay.childElementCount) schedule();
    };
    const enter = e => {
      if (e.clientY >= 40 || !body.matches('.tld-tab-pushdown.is-frameless')) return;
      if (e.target.closest?.('.modal-container, .menu, .prompt')) return;
      const target = e.target.closest?.(selector) ||
        (e.target.closest?.('.titlebar') && document.querySelector('.workspace-split.mod-root .workspace-tabs.mod-active > .workspace-tab-header-container')) ||
        e.target.closest?.('.workspace-split.mod-root .workspace-tabs')?.querySelector(':scope > .workspace-tab-header-container');
      if (!target || target === bar || e.target.closest('.view-content')) return;
      stop();
      bar = target;
      bounds = win.getContentBounds();
      bar.classList.add('tld-drag-open');
      schedule();
      timer = setInterval(check, 65);
    };
    this.registerDomEvent(document, 'mousemove', enter, true);
    this.registerDomEvent(document, 'mouseover', enter, true);
    this.registerDomEvent(document, 'scroll', schedule, true);
    this.registerDomEvent(document, 'transitionend', schedule, true);
    const moved = () => {
      if (bar) { bounds = win.getContentBounds(); schedule(); }
    };
    this.registerDomEvent(window, 'resize', moved);
    win.on('move', moved);
    this.register(() => win.removeListener('move', moved));
    this.registerDomEvent(window, 'blur', stop);
    this.register(() => { stop(); overlay.remove(); });
  }
};
