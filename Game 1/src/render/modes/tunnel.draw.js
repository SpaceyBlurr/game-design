// Tunnel draw: laser flash, depth-sorted low-poly cubes, reticle (reticle in pipeline).
import { COLORS, CUBE } from '../../theme/tokens.js';
import { palette } from '../../theme/palette.js';
import { snap } from '../draw2d.js';
import { projectTunnelFoe } from '../camera.js';

function drawFoe(ctx, foe, W, H) {
  const p = projectTunnelFoe(foe, W, H);
  const c = Math.cos(foe.a);
  const n = Math.sin(foe.a);

  const verts = CUBE.verts.map(([x, y, q]) => {
    const X = x * c - q * n;
    const Z = x * n + q * c;
    const Y = y * c - Z * n;
    const D = y * n + Z * c;
    return [
      snap(p.x + X * p.r),
      snap(p.y + Y * p.r),
      D,
    ];
  });

  const faces = CUBE.faces
    .map((indices) => ({
      indices,
      depth: indices.reduce((sum, j) => sum + verts[j][2], 0),
    }))
    .sort((a, b) => a.depth - b.depth);

  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = CUBE.strokeWidth;
  faces.forEach((face, order) => {
    ctx.fillStyle = palette.tunnelFace(foe.hue, face.depth, order);
    ctx.beginPath();
    for (const j of face.indices) ctx.lineTo(verts[j][0], verts[j][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

export function drawTunnel(ctx, state, view, aim) {
  const { W, H } = view;

  if (state.shotFlash) {
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = CUBE.laserWidth;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(aim.x, aim.y);
    ctx.moveTo(W, H);
    ctx.lineTo(aim.x, aim.y);
    ctx.stroke();
  }

  const foes = state.foes.slice().sort((a, b) => b.d - a.d);
  for (const foe of foes) drawFoe(ctx, foe, W, H);
}
