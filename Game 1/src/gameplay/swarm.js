// Swarm: steering agents collect yellow tasks. Some turn rogue.
import { PLAYER, SWARM as RULES } from '../content/config.js';
import { endRun, queueSound } from '../core/state.js';
import { walk, spawnBits } from './entities.js';

export function stepSwarm(state, dt, now, aim, view) {
  const { W, H } = view;
  const P = state.P;
  walk(state, dt, aim);

  if (!state.shots.length && !state.score) {
    for (let i = 0; i < RULES.seedAgents; i++) {
      state.shots.push({ x: P.x, y: P.y, vx: 0, vy: 0, done: 0 });
    }
  }

  state.spawn -= dt;
  if (state.spawn < 0) {
    state.spawn = RULES.spawnInterval;
    if (state.mobs.filter((m) => !m.bad).length < RULES.maxAgents) {
      state.mobs.push({
        x: Math.random() * W,
        y: 40 + Math.random() * (H - 60),
        bad: false,
      });
    }
  }

  // Snapshot of targets; captured tasks disappear from state.mobs immediately.
  const tasks = state.mobs.filter((m) => !m.bad);
  state.shots.slice().forEach((a) => {
    let target = null;
    let best = 1e9;
    for (const m of tasks) {
      const d = Math.hypot(m.x - a.x, m.y - a.y);
      if (d < best) { best = d; target = m; }
    }

    const steer = (x, y, k) => {
      const d = Math.hypot(x - a.x, y - a.y) || 1;
      a.vx += (x - a.x) / d * k * dt;
      a.vy += (y - a.y) / d * k * dt;
    };
    steer(P.x, P.y, RULES.pullPlayer);
    if (target) steer(target.x, target.y, RULES.pullTarget);
    a.vx += (Math.random() - .5) * RULES.jitter * dt;
    a.vy += (Math.random() - .5) * RULES.jitter * dt;
    const speed = Math.hypot(a.vx, a.vy);
    if (speed > RULES.agentSpeedCap) {
      a.vx *= RULES.agentSpeedCap / speed;
      a.vy *= RULES.agentSpeedCap / speed;
    }
    a.x += a.vx * dt;
    a.y += a.vy * dt;

    if (target && best < RULES.captureRadius && state.mobs.includes(target)) {
      state.mobs.splice(state.mobs.indexOf(target), 1);
      state.score += RULES.captureScore;
      state.combo += 1;
      a.done += 1;
      queueSound(state, 'swarmCapture');
      if (a.done % RULES.cloneEvery === 0 && state.shots.length < RULES.agentCap) {
        state.shots.push({ x: a.x, y: a.y, vx: -a.vx, vy: -a.vy, done: 0 });
      }
      if (Math.random() < RULES.rogueChance) {
        state.shots.splice(state.shots.indexOf(a), 1);
        state.mobs.push({ x: a.x, y: a.y, bad: true });
        queueSound(state, 'rogue');
      }
    }
  });

  // New rogues are appended after the filter so a catch is not lost.
  const newRogues = [];
  state.mobs = state.mobs.filter((m) => {
    if (!m.bad) return true;
    let target = null;
    let best = 1e9;
    for (const a of state.shots) {
      const d = Math.hypot(a.x - m.x, a.y - m.y);
      if (d < best) { best = d; target = a; }
    }
    if (target) {
      m.x += (target.x - m.x) / (best || 1) * RULES.rogueSpeed * dt;
      m.y += (target.y - m.y) / (best || 1) * RULES.rogueSpeed * dt;
      if (best < RULES.rogueCatchRadius) {
        state.shots.splice(state.shots.indexOf(target), 1);
        newRogues.push({ x: target.x + RULES.rogueSpawnOffset, y: target.y, bad: true });
      }
    }
    if (Math.hypot(P.x - m.x, P.y - m.y) > RULES.rogueHitRadius) return true;
    state.score += RULES.rogueScore;
    state.combo += 1;
    queueSound(state, 'swarmKill');
    spawnBits(state, m.x, m.y, RULES.particleHue, RULES.bits);
    return false;
  });
  state.mobs.push(...newRogues);

  if (state.score >= PLAYER.winScore) endRun(state, true, now, view);
  else if (!state.shots.length || state.mobs.filter((m) => m.bad).length >= RULES.maxRogues) {
    endRun(state, false, now, view);
  }
}
