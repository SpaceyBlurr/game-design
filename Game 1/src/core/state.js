// Mode machine and shared run state. No DOM, canvas, colour, or audio APIs.
import { PLAYER, BLADE, LOOP, SPAWN } from '../content/config.js';

export function createState() {
  return {
    on: false,
    mode: 'hub',
    P: null,
    foes: [],
    mobs: [],
    shots: [],
    notes: [],
    pulse: null,
    bits: [],
    score: 0,
    hp: PLAYER.maxHp,
    combo: 0,
    heat: 0,
    cool: 0,
    spawn: SPAWN.initialDelay,
    z: 0,
    spin: 0,
    t0: 0,
    note: 'Pick a portal',
    won: {},
    firing: false,
    tap: false,
    shotFlash: false,
    events: [],
  };
}

export function queueSound(state, name) {
  state.events.push({ name, combo: state.combo, score: state.score });
}

// Enter a mode (or return to the hub). Progress in `won` and the hub note persist.
export function go(state, mode, now, view) {
  state.mode = mode;
  state.foes = [];
  state.bits = [];
  state.mobs = [];
  state.shots = [];
  state.notes = [];
  state.pulse = null;
  state.score = 0;
  state.combo = 0;
  state.hp = PLAYER.maxHp;
  state.spawn = SPAWN.initialDelay;
  state.cool = 0;
  state.firing = false;
  state.tap = false;
  state.shotFlash = false;
  state.P = mode === 'hub'
    ? { x: 0, z: 0, a: 0 }
    : { x: view.W / 2, y: view.H * PLAYER.startYFraction, f: BLADE.initialFacing };
  state.t0 = now;
}

export function endRun(state, win, now, view) {
  if (win) {
    state.won[state.mode] = true;
    queueSound(state, 'win');
  }
  state.note = win ? 'Module unlocked' : 'Signal lost';
  go(state, 'hub', now, view);
}

export function heatTarget(state) {
  if (state.mode === 'hub') {
    return Math.min(Object.keys(state.won).length * LOOP.heatHubPerUnlock, LOOP.heatHubMax);
  }
  return Math.min(state.combo / LOOP.heatComboDivisor, 1);
}
