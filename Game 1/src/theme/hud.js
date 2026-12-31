// DOM HUD and title-card visibility. Styling lives in styles/theme.css.
import { PLAYER } from '../content/config.js';

export function createHud(doc) {
  const sc = doc.getElementById('sc');
  const hp = doc.getElementById('hp');
  const msg = doc.getElementById('msg');

  return {
    update(state) {
      sc.textContent = state.mode === 'hub'
        ? (state.on ? state.note : '')
        : `Score ${state.score}/${PLAYER.winScore}`;
      hp.textContent = state.mode === 'hub' ? '' : '♥'.repeat(Math.max(state.hp, 0));
    },
    hideTitle() {
      msg.style.display = 'none';
    },
  };
}
