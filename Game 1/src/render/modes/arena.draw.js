// Arena draw: violet checker, bullets, spinning square foes, white triangle player.
import { SURFACES, COLORS, LAYOUT, ARENA as ARENA_TOKENS, MOTION } from '../../theme/tokens.js';
import { palette } from '../../theme/palette.js';
import { poly, rect } from '../draw2d.js';

export function drawArena(ctx, state, now, view) {
  const { W, H } = view;
  const tile = LAYOUT.arenaTile;
  for (let x = 0; x < W; x += tile) {
    for (let y = 0; y < H; y += tile) {
      rect(ctx, x, y, tile, tile, (x + y) % (tile * 2) ? SURFACES.arenaA : SURFACES.arenaB);
    }
  }

  const bullet = ARENA_TOKENS.bullet;
  for (const s of state.shots) {
    rect(ctx, s.x - bullet.size / 2, s.y - bullet.size / 2, bullet.size, bullet.size, COLORS.green);
  }

  for (const m of state.mobs) {
    poly(ctx, m.x, m.y, ARENA_TOKENS.foe.radius, ARENA_TOKENS.foe.sides, now / MOTION.arenaSquareSpinMs, palette.arenaFoe(m.hue));
  }

  const P = state.P;
  poly(ctx, P.x, P.y, ARENA_TOKENS.player.radius, ARENA_TOKENS.player.sides, ARENA_TOKENS.player.angle, COLORS.ink);
}
