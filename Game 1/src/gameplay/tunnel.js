// Tunnel: shoot approaching low-poly foes. Difficulty ramps over 90 s.
import { PLAYER, TUNNEL as RULES } from '../content/config.js';
import { endRun, queueSound } from '../core/state.js';
import { projectTunnelFoe } from '../core/geometry.js';
import { spawnBits } from './entities.js';

export function stepTunnel(state, dt, now, aim, view) {
  const { W, H } = view;
  const ramp = Math.min((now - state.t0) / RULES.rampMs, 1);

  state.spawn -= dt;
  if (state.spawn < 0) {
    state.spawn = RULES.spawnBase - ramp * RULES.spawnRamp;
    const a = Math.random() * Math.PI * 2;
    const r = RULES.spawnRadiusBase + Math.random() * RULES.spawnRadiusRange;
    state.foes.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      d: RULES.spawnDistance,
      a: 0,
      hue: Math.random() * 360,
    });
  }

  for (const f of state.foes) {
    f.d -= dt * (RULES.descentBase + ramp * RULES.descentRamp);
    f.a += dt * RULES.foeSpin;
  }

  state.cool -= dt;
  if (state.cool < 0 && state.firing) {
    state.cool = RULES.fireCooldown;
    state.shotFlash = true;
    queueSound(state, 'tunnelShot');

    const hit = state.foes
      .filter((f) => {
        const p = projectTunnelFoe(f, W, H);
        return Math.hypot(p.x - aim.x, p.y - aim.y) < p.r + RULES.aimAssist;
      })
      .sort((a, b) => a.d - b.d)[0];

    if (hit) {
      const p = projectTunnelFoe(hit, W, H);
      state.foes.splice(state.foes.indexOf(hit), 1);
      state.combo += 1;
      state.score += RULES.score * (1 + Math.floor(state.combo / RULES.scoreComboStep));
      queueSound(state, 'tunnelHit');
      spawnBits(state, p.x, p.y, hit.hue, RULES.bits);
    }
  }

  state.foes = state.foes.filter((f) => {
    if (f.d > RULES.impactDistance) return true;
    state.hp -= 1;
    state.combo = 0;
    queueSound(state, 'hurt');
    return false;
  });

  if (state.score >= PLAYER.winScore) endRun(state, true, now, view);
  else if (state.hp <= 0) endRun(state, false, now, view);
}
