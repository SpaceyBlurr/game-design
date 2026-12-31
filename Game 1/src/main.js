// Boot, resize, frame loop, and wiring between input, gameplay, render, HUD, and audio.
import { LOOP } from './content/config.js';
import { createState, go, heatTarget } from './core/state.js';
import { createInput } from './core/input.js';
import { createSfx } from './audio/sfx.js';
import { createHud } from './theme/hud.js';
import { createPipeline } from './render/pipeline.js';
import { stepHub } from './gameplay/hub.js';
import { stepTunnel } from './gameplay/tunnel.js';
import { stepArena } from './gameplay/arena.js';
import { stepBlade } from './gameplay/blade.js';
import { stepSwarm } from './gameplay/swarm.js';
import { stepPulse } from './gameplay/pulse.js';
import { stepBits } from './gameplay/entities.js';
import { LAYOUT } from './theme/tokens.js';

const view = { W: 0, H: 0 };
const state = createState();
const sfx = createSfx();
const hud = createHud(document);
const pipeline = createPipeline(document.getElementById('bg'), document.getElementById('fg'));

const input = createInput({
  state,
  onStart() {
    sfx.unlock();
    go(state, 'hub', performance.now(), view);
    hud.hideTitle();
  },
});

function resize() {
  const W = Math.round(innerWidth / LAYOUT.cssPxPerGamePx);
  const H = Math.round(innerHeight / LAYOUT.cssPxPerGamePx);
  view.W = W;
  view.H = H;
  pipeline.resize(W, H);
  input.centerAim(W, H);
}
window.addEventListener('resize', resize);
resize();

function stepMode(dt, now) {
  switch (state.mode) {
    case 'hub': stepHub(state, dt, now, input.aim, view); break;
    case 'tunnel': stepTunnel(state, dt, now, input.aim, view); break;
    case 'arena': stepArena(state, dt, now, input.aim, view); break;
    case 'blade': stepBlade(state, dt, now, input.aim, view); break;
    case 'swarm': stepSwarm(state, dt, now, input.aim, view); break;
    case 'pulse': stepPulse(state, dt, now, input.aim, view); break;
    default: break;
  }
}

function tick(dt, now) {
  state.heat += (heatTarget(state) - state.heat) * dt * LOOP.heatRate;
  state.z += dt * (LOOP.driftBase + state.heat * LOOP.driftHeat);
  state.spin += dt * (LOOP.spinBase + state.heat * LOOP.spinHeat);
  state.shotFlash = false;

  if (state.on) stepMode(dt, now);
  state.tap = false;
  stepBits(state, dt);

  for (const event of state.events) sfx.play(event);
  state.events.length = 0;

  pipeline.render({ state, aim: input.aim, now });
  hud.update(state);
}

let last = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000 || 0, LOOP.dtClamp);
  last = now;
  tick(dt, now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
