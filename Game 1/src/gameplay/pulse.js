// Pulse: four-lane rhythm runway. Tap the lane of each gem as it hits the line.
import { PULSE as RULES, PLAYER } from '../content/config.js';
import { endRun, queueSound } from '../core/state.js';
import { pulseLaneAtX, pulseLaneX, pulseHitY } from '../core/geometry.js';
import { spawnBits } from './entities.js';

function beatIntervalAt(beatTime) {
  const span = RULES.beatStart - RULES.beatMin;
  return Math.max(RULES.beatMin, RULES.beatStart - Math.max(0, beatTime) * span / RULES.beatRampSeconds);
}

function initPulse() {
  return {
    time: 0,
    nextBeatAt: RULES.firstBeat,
    nextInterval: beatIntervalAt(RULES.firstBeat),
    chartIndex: 0,
    beatQueue: [],
    lastBeatAt: -Infinity,
    laneFlashAt: new Array(RULES.laneCount).fill(-Infinity),
    laneFlashMiss: new Array(RULES.laneCount).fill(false),
    judgment: null,
  };
}

export function stepPulse(state, dt, now, aim, view) {
  const { W, H } = view;
  if (!state.pulse) state.pulse = initPulse();
  const p = state.pulse;

  // Own clock: rAF timestamps can jump when a tab is hidden.
  p.time += dt;
  const t = p.time;

  // Schedule beat ticks and notes one travel time ahead.
  while (p.nextBeatAt <= t + RULES.travelTime) {
    const beatAt = p.nextBeatAt;
    const lane = RULES.pattern[p.chartIndex % RULES.pattern.length];
    if (lane !== null) state.notes.push({ lane, hitAt: beatAt });
    p.beatQueue.push({ at: beatAt, index: p.chartIndex });
    p.chartIndex += 1;
    p.nextBeatAt = beatAt + p.nextInterval;
    p.nextInterval = beatIntervalAt(p.nextBeatAt);
  }

  // Audible beat clock. Rests keep ticking so the pulse never stops.
  while (p.beatQueue.length && p.beatQueue[0].at <= t) {
    const beat = p.beatQueue.shift();
    p.lastBeatAt = beat.at;
    queueSound(state, beat.index % RULES.laneCount === 0 ? 'pulseDown' : 'pulseTick');
  }

  // A press edge hits the nearest gem in the tapped lane.
  if (state.tap) {
    const lane = pulseLaneAtX(aim.x, W, H);
    let target = null;
    let best = RULES.goodWindow + 1;
    for (const note of state.notes) {
      if (note.lane !== lane) continue;
      const delta = Math.abs(note.hitAt - t);
      if (delta <= RULES.goodWindow && delta < best) {
        target = note;
        best = delta;
      }
    }
    if (target) {
      state.notes.splice(state.notes.indexOf(target), 1);
      const perfect = best <= RULES.perfectWindow;
      const kind = perfect ? 'perfect' : 'good';
      state.combo += 1;
      state.score += perfect ? RULES.perfectScore : RULES.goodScore;
      p.judgment = { kind, text: perfect ? 'PERFECT' : 'GOOD', at: t };
      p.laneFlashAt[lane] = t;
      p.laneFlashMiss[lane] = false;
      queueSound(state, perfect ? 'pulsePerfect' : 'pulseGood');
      spawnBits(state, pulseLaneX(lane, W, H), pulseHitY(H), RULES.laneHues[lane], RULES.bits);
    }
  }

  // Gems that pass the late window are missed: lose a heart and the combo.
  state.notes = state.notes.filter((note) => {
    if (t - note.hitAt <= RULES.goodWindow) return true;
    state.hp -= 1;
    state.combo = 0;
    p.judgment = { kind: 'miss', text: 'MISS', at: t };
    p.laneFlashAt[note.lane] = t;
    p.laneFlashMiss[note.lane] = true;
    queueSound(state, 'pulseMiss');
    return false;
  });

  if (state.score >= PLAYER.winScore) endRun(state, true, now, view);
  else if (state.hp <= 0) endRun(state, false, now, view);
}
