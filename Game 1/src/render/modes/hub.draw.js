// Hub draw: violet floor, rainbow perspective grid, pillars, portals, labels.
import {
  SURFACES, COLORS, HUB as HUB_TOKENS, TYPE, MOTION,
} from '../../theme/tokens.js';
import { palette } from '../../theme/palette.js';
import { PORTALS } from '../../content/config.js';
import { hubCamera, clipLine } from '../camera.js';
import { line, text } from '../draw2d.js';

export function drawHub(ctx, state, now, view) {
  const { W, H } = view;
  const P = state.P;
  const camera = hubCamera(P, W, H);
  const { focal, cam, scr } = camera;

  ctx.fillStyle = SURFACES.hubFloor;
  ctx.fillRect(0, H * HUB_TOKENS.floorTop, W, H);

  const grid = HUB_TOKENS.grid;
  const drawGridLine = (a, b, col) => {
    const clipped = clipLine(cam(...a), cam(...b), grid.clipZ);
    if (!clipped) return;
    const p = scr(clipped[0], grid.planeHeight);
    const q = scr(clipped[1], grid.planeHeight);
    line(ctx, p[0], p[1], q[0], q[1], col, grid.lineWidth);
  };
  for (let i = grid.min; i <= grid.max; i += grid.step) {
    const col = palette.hubGrid(i, now);
    drawGridLine([i, grid.min], [i, grid.max], col);
    drawGridLine([grid.min, i], [grid.max, i], col);
  }

  const things = [];
  const pil = HUB_TOKENS.pillar;
  for (let i = 0; i < pil.count; i++) {
    const a = i * pil.angleStep;
    const r = pil.radiusBase + (i % 3) * pil.radiusMod;
    things.push({ kind: 'pillar', c: cam(Math.sin(a) * r, Math.cos(a) * r), i });
  }
  PORTALS.forEach((portal, n) => {
    things.push({
      kind: 'portal',
      c: cam(portal.x, portal.z),
      portal,
      n,
    });
  });

  things.sort((a, b) => b.c[1] - a.c[1]);
  const portalTokens = HUB_TOKENS.portal;
  for (const thing of things) {
    const z = thing.c[1];
    const clipZ = thing.kind === 'pillar' ? pil.clipZ : portalTokens.clipZ;
    if (z < clipZ) continue;
    const [X, Y] = scr(thing.c, 0);
    const u = focal / z;

    if (thing.kind === 'pillar') {
      const h = (pil.heightBase + (thing.i % pil.heightModulo) * pil.heightMod) * u;
      ctx.fillStyle = palette.hubPillar(thing.i);
      ctx.beginPath();
      ctx.moveTo(X - pil.baseHalfWidth * u, Y + u);
      ctx.lineTo(X, Y + u - h);
      ctx.lineTo(X + pil.baseHalfWidth * u, Y + u);
      ctx.fill();
      continue;
    }

    const { portal, n } = thing;
    for (let k = portalTokens.ellipseCount; k > 0; k--) {
      ctx.fillStyle = palette.portal(now, k, n);
      ctx.beginPath();
      const rotation = n === portalTokens.wobbleOnlyIndex
        ? Math.sin(now / MOTION.portalWobbleMs + k) * MOTION.portalWobbleAmp
        : 0;
      ctx.ellipse(
        X, Y,
        u * k * portalTokens.radiusX, u * k * portalTokens.radiusY,
        rotation, 0, portalTokens.ellipseEnd,
      );
      ctx.fill();
    }
    const check = state.won[portal.id] ? ' ✓' : '';
    text(
      ctx,
      portal.label + check,
      X, Y - u * portalTokens.labelLift,
      COLORS.ink, TYPE.fontCanvas, 'center',
    );
  }
}
