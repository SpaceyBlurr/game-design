// Arena: top-down auto-aim shooter. Foes close in from the screen edges.
import { PLAYER, ARENA as RULES } from '../content/config.js';
import { endRun, queueSound } from '../core/state.js';
import { walk, spawnBits } from './entities.js';

export function stepArena(state, dt, now, aim, view) {
  const { W, H } = view;
  const P = state.P;
  walk(state, dt, aim);

  state.spawn -= dt;
  if (state.spawn < 0) {
    state.spawn = Math.max(RULES.spawnMin, RULES.spawnBase - (now - state.t0) / RULES.rampMs);
    const side = Math.random() < .5;
    state.mobs.push({
      x: side ? (Math.random() < .5 ? 0 : W) : Math.random() * W,
      y: side ? Math.random() * H : (Math.random() < .5 ? 0 : H),
      hue: Math.random() * 360,
    });
  }

  state.cool -= dt;
  if (state.cool < 0 && state.firing && state.mobs.length) {
    state.cool = RULES.fireCooldown;
    const t = state.mobs.reduce((a, b) => (
      Math.hypot(a.x - P.x, a.y - P.y) < Math.hypot(b.x - P.x, b.y - P.y) ? a : b
    ));
    const a = Math.atan2(t.y - P.y, t.x - P.x);
    state.shots.push({
      x: P.x,
      y: P.y,
      vx: Math.cos(a) * RULES.bulletSpeed,
      vy: Math.sin(a) * RULES.bulletSpeed,
      l: RULES.bulletLife,
    });
    queueSound(state, 'arenaShot');
  }

  state.shots = state.shots.filter((s) => {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.l -= dt;
    const h = state.mobs.find((m) => Math.hypot(m.x - s.x, m.y - s.y) < RULES.bulletHitRadius);
    if (!h) return s.l > 0;
    state.mobs.splice(state.mobs.indexOf(h), 1);
    state.combo += 1;
    state.score += RULES.score;
    queueSound(state, 'arenaHit');
    spawnBits(state, h.x, h.y, h.hue, RULES.bits);
    return false;
  });

  state.mobs = state.mobs.filter((m) => {
    const a = Math.atan2(P.y - m.y, P.x - m.x);
    m.x += Math.cos(a) * RULES.foeSpeed * dt;
    m.y += Math.sin(a) * RULES.foeSpeed * dt;
    if (Math.hypot(P.x - m.x, P.y - m.y) > RULES.playerHitRadius) return true;
    state.hp -= 1;
    state.combo = 0;
    queueSound(state, 'hurt');
    return false;
  });

  if (state.score >= PLAYER.winScore) endRun(state, true, now, view);
  else if (state.hp <= 0) endRun(state, false, now, view);
}
