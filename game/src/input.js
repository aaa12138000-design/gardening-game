// Keyboard and pointer input. Clicks are queued with logical garden coordinates
// and taken once by the loop, so a click between two frames is never lost and
// never counted twice. Held keys are not needed: tools are picked, not steered.

import { FIELD, TOOLS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let actions = 0;
  let clicks = [];
  let toolPick = null;
  const mouse = { x: FIELD.width / 2, y: FIELD.height / 2, inside: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else {
      const tool = TOOLS.find((t) => t.key === event.key);
      if (tool && !event.repeat) toolPick = tool.id;
    }
    if (CONFIRM.has(event.code) || PAUSE.has(event.code)) event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    clicks.push(toLogical(event));
  });

  return {
    mouse,
    /** One-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Click positions since the last call, in logical garden coordinates. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    /** The tool key pressed since the last call, or null. */
    takeToolPick() {
      const taken = toolPick;
      toolPick = null;
      return taken;
    },
  };
}
