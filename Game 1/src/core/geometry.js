// Pure geometry shared by gameplay hit tests and rendering.
import { TUNNEL, PULSE } from '../content/config.js';

export function projectTunnelFoe(foe, W, H) {
  const s = Math.min(W, H);
  const k = 1 / foe.d;
  return {
    x: W / 2 + foe.x * s * k * TUNNEL.projection.center,
    y: H / 2 + foe.y * s * k * TUNNEL.projection.center,
    r: s * TUNNEL.projection.radius * k,
  };
}

// Pulse lanes: four equal columns at the hit line, sized to fit any view.
export function pulseLaneWidth(W, H) {
  return Math.min(W * PULSE.laneWFrac, H * PULSE.laneHFrac);
}

export function pulseHitY(H) {
  return H * PULSE.hitLineFrac;
}

export function pulseLaneX(lane, W, H) {
  return W / 2 + (lane - (PULSE.laneCount - 1) / 2) * pulseLaneWidth(W, H);
}

export function pulseLaneAtX(x, W, H) {
  const lw = pulseLaneWidth(W, H);
  const start = W / 2 - lw * PULSE.laneCount / 2;
  const lane = Math.floor((x - start) / lw);
  return Math.max(0, Math.min(PULSE.laneCount - 1, lane));
}
