// Hub perspective camera and near-plane clipping. Tunnel projection is shared via core.
import { HUB as HUB_TOKENS } from '../theme/tokens.js';
export { projectTunnelFoe } from '../core/geometry.js';

export function hubCamera(P, W, H) {
  const f = Math.min(W, H) * HUB_TOKENS.focal;
  const sn = Math.sin(P.a);
  const cs = Math.cos(P.a);
  return {
    focal: f,
    cam(x, z) {
      const dx = x - P.x;
      const dz = z - P.z;
      return [dx * cs - dz * sn, dx * sn + dz * cs];
    },
    scr([x, z], h) {
      return [W / 2 + x / z * f, H / 2 + h / z * f];
    },
  };
}

// Clip a camera-space segment against the near plane (z >= minZ).
export function clipLine(a, b, minZ = HUB_TOKENS.grid.clipZ) {
  let p = a;
  let q = b;
  if (p[1] < minZ && q[1] < minZ) return null;
  const cut = (u, v) => {
    const t = (minZ - u[1]) / (v[1] - u[1]);
    return [u[0] + (v[0] - u[0]) * t, minZ];
  };
  if (p[1] < minZ) p = cut(p, q);
  else if (q[1] < minZ) q = cut(q, p);
  return [p, q];
}
