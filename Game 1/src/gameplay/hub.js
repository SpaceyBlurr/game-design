// Hub: first-person walking between portals.
import { HUB as RULES, PORTALS } from '../content/config.js';
import { go, queueSound } from '../core/state.js';

export function stepHub(state, dt, now, aim, view) {
  const P = state.P;
  if (state.firing) {
    const turn = (aim.x - view.W / 2) / (view.W / 2);
    const dir = aim.y > view.H * RULES.backUpFraction ? -1 : 1;
    if (Math.abs(turn) > RULES.turnDeadZone) P.a += turn * RULES.turnRate * dt;
    P.x += Math.sin(P.a) * RULES.speed * dir * dt;
    P.z += Math.cos(P.a) * RULES.speed * dir * dt;
    const dist = Math.hypot(P.x, P.z);
    if (dist > RULES.bounds) {
      P.x *= RULES.bounds / dist;
      P.z *= RULES.bounds / dist;
    }
  }

  for (const portal of PORTALS) {
    if (Math.hypot(P.x - portal.x, P.z - portal.z) < RULES.portalRadius) {
      go(state, portal.id, now, view);
      queueSound(state, 'portal');
      return;
    }
  }
}
