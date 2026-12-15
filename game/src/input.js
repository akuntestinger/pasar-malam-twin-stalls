// input.js — mouse, touch and full keyboard play.
//
// The game is completely playable without a mouse: a reticle roams either
// panel with arrows/WASD and Enter marks a spot. Pointer players click or
// tap either stall, hold Shift (or toggle M) for the magnifier lens, and
// every shortcut is also a visible button for discoverability.

import { PANEL_HEIGHT, PANEL_WIDTH } from './mutations.js';

/** Convert a pointer event on a panel element to panel-space coordinates. */
export function panelPoint(panelEl, clientX, clientY) {
  const rect = panelEl.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * PANEL_WIDTH,
    y: ((clientY - rect.top) / rect.height) * PANEL_HEIGHT,
    rect,
  };
}

const KEY_ACTIONS = {
  h: 'hint', m: 'magnifier', r: 'restart', z: 'zen', e: 'endless',
  s: 'mute', p: 'pause', escape: 'pause',
  1: 'chapter-0', 2: 'chapter-1', 3: 'chapter-2', 4: 'chapter-3', 5: 'chapter-4',
};

const MOVE_KEYS = {
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
};

/**
 * Wire all input to the engine's api:
 * { onMark(panelIndex, x, y), onHover(panelIndex, x, y, clientX, clientY),
 *   onAction(name), moveReticle(dx, dy), markReticle(), setMagnifierHeld(bool),
 *   unlockAudio() }
 * Returns a detach function (used by tests / hot restarts).
 */
export function attachInput(panelEls, api) {
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  panelEls.forEach((panelEl, panelIndex) => {
    on(panelEl, 'pointerdown', (ev) => {
      api.unlockAudio();
      const { x, y } = panelPoint(panelEl, ev.clientX, ev.clientY);
      api.onMark(panelIndex, x, y);
    });
    on(panelEl, 'pointermove', (ev) => {
      const { x, y } = panelPoint(panelEl, ev.clientX, ev.clientY);
      api.onHover(panelIndex, x, y, ev.clientX, ev.clientY);
    });
    on(panelEl, 'pointerleave', () => api.onHover(panelIndex, null, null, null, null));
  });

  on(window, 'keydown', (ev) => {
    const key = ev.key.toLowerCase();
    // 's' is both WASD-down and mute in some layouts; movement wins while
    // the reticle is out, mute stays on its button + M-adjacent shortcut.
    if (key === 'shift') { api.setMagnifierHeld(true); return; }
    if (MOVE_KEYS[key] && !(key === 's' && ev.altKey)) {
      // Plain S doubles as mute only when the reticle has never appeared.
      if (key === 's' && !api.reticleActive()) { api.onAction('mute'); return; }
      ev.preventDefault();
      api.unlockAudio();
      const step = ev.shiftKey ? 6 : 20;
      const [dx, dy] = MOVE_KEYS[key];
      api.moveReticle(dx * step, dy * step);
      return;
    }
    if (key === 'enter' || key === ' ') {
      if (api.reticleActive()) {
        ev.preventDefault();
        api.unlockAudio();
        api.markReticle();
      }
      return;
    }
    if (key === 'tab') {
      ev.preventDefault();
      api.switchReticlePanel();
      return;
    }
    const action = KEY_ACTIONS[key];
    if (action && key !== 's') {
      api.unlockAudio();
      api.onAction(action);
    }
  });

  on(window, 'keyup', (ev) => {
    if (ev.key.toLowerCase() === 'shift') api.setMagnifierHeld(false);
  });

  return () => cleanups.forEach((fn) => fn());
}

/** Clamp a reticle point inside the panel with a small margin. */
export function clampToPanel(x, y) {
  return {
    x: Math.max(14, Math.min(PANEL_WIDTH - 14, x)),
    y: Math.max(14, Math.min(PANEL_HEIGHT - 14, y)),
  };
}
