// Pointer input. Aim and firing use game pixels (half of CSS pixels).
// `tap` is a one-frame press edge; the main loop clears it after each tick.
import { LAYOUT } from '../theme/tokens.js';

export function createInput({ state, onStart }) {
  const aim = { x: 0, y: 0 };

  function point(e) {
    aim.x = e.clientX / LAYOUT.cssPxPerGamePx;
    aim.y = (e.clientY - (e.pointerType === 'touch' ? LAYOUT.touchLiftCss : 0)) / LAYOUT.cssPxPerGamePx;
  }

  function onPointerDown(e) {
    point(e);
    state.firing = true;
    state.tap = true;
    if (!state.on) {
      state.on = true;
      onStart();
    }
  }

  function onPointerUp() {
    state.firing = false;
  }

  window.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', point);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  return {
    aim,
    centerAim(W, H) {
      aim.x = W / 2;
      aim.y = H / 2;
    },
  };
}
