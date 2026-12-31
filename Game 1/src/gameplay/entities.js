// Shared gameplay helpers: walking and particles.
import { PLAYER } from '../content/config.js';

// Walk toward aim. Stops once within the dead zone (up to 4 game px short).
export function walk(state, dt, aim) {
  if (!state.firing) return;
  const P = state.P;
  const dx = aim.x - P.x;
  const dy = aim.y - P.y;
  const dist = Math.hypot(dx, dy);
  if (dist > PLAYER.walkDeadZone) {
    const step = Math.min(PLAYER.walkSpeed * dt, dist) / dist;
    P.x += dx * step;
    P.y += dy * step;
  }
}

export function spawnBits(state, x, y, hue, spec) {
  for (let i = 0; i < spec.count; i++) {
    state.bits.push({
      x,
      y,
      vx: Math.random() * spec.speed * 2 - spec.speed,
      vy: Math.random() * spec.speed * 2 - spec.speed,
      l: spec.life,
      hue,
    });
  }
}

export function stepBits(state, dt) {
  state.bits = state.bits.filter((b) => (b.l -= dt) > 0);
  for (const b of state.bits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }
}
