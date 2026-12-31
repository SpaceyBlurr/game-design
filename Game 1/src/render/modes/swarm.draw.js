// Swarm draw: indigo veil, link lines, steering agents, tasks, rogues, player, counter.
import {
  SURFACES, COLORS, SWARM as SWARM_TOKENS, TYPE, MOTION, LAYOUT,
} from '../../theme/tokens.js';
import { SWARM as RULES } from '../../content/config.js';
import { poly, line, text, rect } from '../draw2d.js';

export function drawSwarm(ctx, state, now, view) {
  const { W, H } = view;
  const P = state.P;

  rect(ctx, 0, 0, W, H, SURFACES.swarm);

  state.shots.forEach((a, i) => {
    state.shots.forEach((b, j) => {
      if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < SWARM_TOKENS.linkRange) {
        line(ctx, a.x, a.y, b.x, b.y, SURFACES.swarmLink, SWARM_TOKENS.linkWidth);
      }
    });
    poly(ctx, a.x, a.y, SWARM_TOKENS.agent.radius, SWARM_TOKENS.agent.sides, Math.atan2(a.vy, a.vx), COLORS.green);
  });

  for (const m of state.mobs) {
    if (!m.bad) {
      poly(ctx, m.x, m.y, SWARM_TOKENS.task.radius, SWARM_TOKENS.task.sides, SWARM_TOKENS.task.angle, COLORS.yellow);
    } else {
      poly(ctx, m.x, m.y, SWARM_TOKENS.rogue.radius, SWARM_TOKENS.rogue.sides, now / MOTION.swarmRogueSpinMs, COLORS.red);
    }
  }

  poly(ctx, P.x, P.y, SWARM_TOKENS.player.radius, SWARM_TOKENS.player.sides, now / MOTION.swarmPlayerSpinMs, COLORS.ink);

  const bad = state.mobs.filter((m) => m.bad).length;
  text(
    ctx,
    `Agents ${state.shots.length}  Rogue ${bad}/${RULES.maxRogues}`,
    W / 2, H - LAYOUT.swarmCounterInset,
    COLORS.ink, TYPE.fontCanvas, 'center',
  );
}
