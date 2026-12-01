// Keyboard and pointer input for Kebun Empat Musim. One-shot key presses (end day, sell,
// shop, mute, pause, restart, tool and seed selection) are queued as bit flags and taken
// once by the loop, so a press between two frames is never lost and never counted twice.
// Pointer clicks are queued with their logical canvas coordinates for the loop to resolve
// against plots, toolbar buttons and panel buttons.

export const ACTION_END_DAY = 1;
export const ACTION_SELL = 2;
export const ACTION_MUTE = 4;
export const ACTION_PAUSE = 8;
export const ACTION_RESTART = 16;
export const ACTION_CONFIRM = 32;

export function createInput(canvas, toLogical) {
  let actions = 0;
  let seedKey = -1;
  let toolKey = '';
  const clicks = [];

  function press(event) {
    switch (event.code) {
      case 'Space':
        actions |= ACTION_END_DAY;
        event.preventDefault();
        break;
      case 'KeyS':
        actions |= ACTION_SELL;
        break;
      case 'KeyM':
        actions |= ACTION_MUTE;
        break;
      case 'KeyP':
      case 'Escape':
        actions |= ACTION_PAUSE;
        break;
      case 'KeyR':
        actions |= ACTION_RESTART;
        break;
      case 'Enter':
        actions |= ACTION_CONFIRM;
        break;
      case 'KeyW':
        toolKey = 'water';
        break;
      case 'KeyH':
        toolKey = 'harvest';
        break;
      case 'KeyB':
        toolKey = 'seed';
        break;
      case 'Digit1': case 'Digit2': case 'Digit3':
      case 'Digit4': case 'Digit5': case 'Digit6':
        seedKey = Number(event.code.slice(5)) - 1;
        toolKey = 'seed';
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    press(event);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = toLogical(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
    clicks.push(point);
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = toLogical(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
    canvas.__mouse = point;
  });

  return {
    /** One-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Seed number key pressed since the last call, or -1. */
    takeSeedKey() {
      const taken = seedKey;
      seedKey = -1;
      return taken;
    },
    /** Tool key pressed since the last call ('water' | 'harvest' | 'seed' | ''). */
    takeToolKey() {
      const taken = toolKey;
      toolKey = '';
      return taken;
    },
    /** Clicks since the last call, each {x, y} in logical 1280x720 coordinates. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    /** Latest pointer position in logical coordinates, or null. */
    mouse() {
      return canvas.__mouse ?? null;
    },
  };
}
