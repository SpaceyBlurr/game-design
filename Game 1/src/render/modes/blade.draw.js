// Blade draw: teal checker meadow, bush stacks, pixel foes, swing arc, hero, sword.
import {
  SURFACES, COLORS, LAYOUT, BLADE as BLADE_TOKENS, MOTION,
} from '../../theme/tokens.js';
import { palette } from '../../theme/palette.js';
import { BLADE as RULES } from '../../content/config.js';
import { HERO, SLIME, BAT } from '../../content/sprites.js';
import { poly, spr, rect } from '../draw2d.js';

function drawMeadow(ctx, W, H, now) {
  const tile = LAYOUT.meadowTile;
  const { x: qx, y: qy, div } = BLADE_TOKENS.tileQ;
  const accent = BLADE_TOKENS.accent;
  for (let x = 0; x < W; x += tile) {
    for (let y = 0; y < H; y += tile) {
      const q = ((x / tile) * qx + (y / tile) * qy) % div;
      const odd = (x / tile + y / tile) % 2;
      rect(ctx, x, y, tile, tile, odd ? SURFACES.meadowA : SURFACES.meadowB);
      if (q < BLADE_TOKENS.accentCount) {
        ctx.fillStyle = palette.meadowAccent(q, x, y, now);
        ctx.beginPath();
        ctx.moveTo(x + accent.side, y + accent.top);
        ctx.lineTo(x + accent.lower, y + accent.side + q * accent.midQ);
        ctx.lineTo(x + accent.side, y + accent.lower);
        ctx.lineTo(x + accent.top, y + accent.side + q * accent.midQ);
        ctx.fill();
      }
    }
  }

  const bush = BLADE_TOKENS.bush;
  BLADE_TOKENS.bushes.forEach(([a, b], i) => {
    const x = a * W;
    const y = b * H;
    for (let k = bush.layers; k > 0; k--) {
      poly(
        ctx,
        x, y - k * bush.yStep + bush.yDrop,
        k * bush.radiusStep + bush.radiusBase,
        i % 2 ? 3 : 4,
        bush.angle,
        palette.bush(i, k, now),
      );
    }
  });
}

export function drawBlade(ctx, state, now, view) {
  const { W, H } = view;
  const P = state.P;
  const f = P.f ?? RULES.initialFacing;

  drawMeadow(ctx, W, H, now);

  const mobTokens = BLADE_TOKENS.mob;
  for (const m of state.mobs) {
    const map = m.hue < mobTokens.slimeHueMax ? SLIME : BAT;
    spr(
      ctx,
      map,
      m.x,
      m.y + mobTokens.yOffset - m.hop * mobTokens.hopLift,
      m.hue,
      m.hop > mobTokens.flipAbove,
    );
  }

  const arc = BLADE_TOKENS.arc;
  if (state.cool > arc.visibleAbove) {
    const start = f + arc.startOffset;
    const end = start + (RULES.fireCooldown - state.cool) * arc.sweepSpeed;
    ctx.strokeStyle = palette.bladeArc(now);
    ctx.lineWidth = arc.lineWidth;
    ctx.beginPath();
    ctx.arc(P.x, P.y, arc.radius, start, end);
    ctx.stroke();
  }

  const hero = BLADE_TOKENS.hero;
  spr(
    ctx,
    HERO,
    P.x,
    P.y + hero.yOffset - (state.firing ? Math.floor(now / MOTION.heroBobStepMs) % 2 * MOTION.heroBobPx : 0),
    hero.hue,
    Math.cos(f) < 0,
  );

  if (state.cool <= arc.visibleAbove) {
    const sword = BLADE_TOKENS.sword;
    const c = Math.cos(f);
    const s = Math.sin(f);
    ctx.fillStyle = COLORS.ink;
    ctx.strokeStyle = COLORS.deep;
    ctx.lineWidth = sword.lineWidth;
    ctx.beginPath();
    ctx.moveTo(P.x + c * sword.reach, P.y + s * sword.reach);
    ctx.lineTo(P.x + c * sword.cross - s * sword.guard, P.y + s * sword.cross + c * sword.guard);
    ctx.lineTo(P.x + c * sword.base, P.y + s * sword.base);
    ctx.lineTo(P.x + c * sword.cross + s * sword.guard, P.y + s * sword.cross - c * sword.guard);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
