// Blade: meadow sword fight. Walk toward foes and swing automatically in range.
import { PLAYER, BLADE as RULES } from '../content/config.js';
import { endRun, queueSound } from '../core/state.js';
import { walk, spawnBits } from './entities.js';

export function stepBlade(state, dt, now, aim, view) {
  const { W, H } = view;
  const P = state.P;

  const ox = P.x;
  const oy = P.y;
  walk(state, dt, aim);
  if (P.x !== ox || P.y !== oy) P.f = Math.atan2(P.y - oy, P.x - ox);
  let f = P.f;

  state.spawn -= dt;
  if (state.spawn < 0) {
    state.spawn = Math.max(RULES.spawnMin, RULES.spawnBase - (now - state.t0) / RULES.rampMs);
    const a = Math.random() * Math.PI * 2;
    state.mobs.push({
      x: W / 2 + Math.cos(a) * W * RULES.spawnRadiusFraction,
      y: H / 2 + Math.sin(a) * H * RULES.spawnRadiusFraction,
      hue: Math.random() * 360,
      p: a * RULES.hopPhaseFactor,
      hop: 0,
    });
  }

  state.cool -= dt;
  if (state.cool < 0 && state.firing && state.mobs.length) {
    const t = state.mobs.reduce((a, b) => (
      Math.hypot(a.x - P.x, a.y - P.y) < Math.hypot(b.x - P.x, b.y - P.y) ? a : b
    ));
    if (Math.hypot(t.x - P.x, t.y - P.y) < RULES.meleeTriggerRange) {
      P.f = f = Math.atan2(t.y - P.y, t.x - P.x);
      state.cool = RULES.fireCooldown;
      queueSound(state, 'bladeSwing');
      state.mobs = state.mobs.filter((m) => {
        const d = Math.hypot(m.x - P.x, m.y - P.y);
        const ma = Math.atan2(m.y - P.y, m.x - P.x);
        const df = Math.atan2(Math.sin(ma - f), Math.cos(ma - f));
        if (d > RULES.meleeRadius || Math.abs(df) > RULES.meleeHalfArc) return true;
        state.combo += 1;
        state.score += RULES.score;
        spawnBits(state, m.x, m.y, m.hue, RULES.bits);
        return false;
      });
    }
  }

  state.mobs = state.mobs.filter((m) => {
    const a = Math.atan2(P.y - m.y, P.x - m.x);
    const hop = Math.abs(Math.sin(now / RULES.hopRateMs + m.p));
    m.hop = hop;
    m.x += Math.cos(a) * RULES.foeSpeed * hop * dt;
    m.y += Math.sin(a) * RULES.foeSpeed * hop * dt;
    if (Math.hypot(P.x - m.x, P.y - m.y) > RULES.playerHitRadius) return true;
    state.hp -= 1;
    state.combo = 0;
    queueSound(state, 'hurt');
    return false;
  });

  if (state.score >= PLAYER.winScore) endRun(state, true, now, view);
  else if (state.hp <= 0) endRun(state, false, now, view);
}
