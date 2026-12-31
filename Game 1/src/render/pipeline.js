// Frame pipeline: uniforms -> upload fg -> shader -> copy P -> clear fg -> draw 2D scene.
import { createFeedback } from './gl-feedback.js';
import { drawBits, drawReticle } from './draw2d.js';
import { drawHub } from './modes/hub.draw.js';
import { drawTunnel } from './modes/tunnel.draw.js';
import { drawArena } from './modes/arena.draw.js';
import { drawBlade } from './modes/blade.draw.js';
import { drawSwarm } from './modes/swarm.draw.js';
import { drawPulse } from './modes/pulse.draw.js';

export function createPipeline(bgCanvas, fgCanvas) {
  const ctx = fgCanvas.getContext('2d');
  const feedback = createFeedback(bgCanvas);
  let W = 0;
  let H = 0;

  function resize(width, height) {
    W = width;
    H = height;
    fgCanvas.width = W;
    fgCanvas.height = H;
    bgCanvas.width = W;
    bgCanvas.height = H;
    if (feedback) feedback.resize(W, H);
  }

  function drawScene(state, aim, now) {
    ctx.clearRect(0, 0, W, H);
    if (!state.on) return;
    const view = { W, H };
    switch (state.mode) {
      case 'hub': drawHub(ctx, state, now, view); break;
      case 'tunnel': drawTunnel(ctx, state, view, aim); break;
      case 'arena': drawArena(ctx, state, now, view); break;
      case 'blade': drawBlade(ctx, state, now, view); break;
      case 'swarm': drawSwarm(ctx, state, now, view); break;
      case 'pulse': drawPulse(ctx, state, aim, view); break;
      default: break;
    }
    drawBits(ctx, state.bits);
    if (state.mode === 'tunnel') drawReticle(ctx, aim);
  }

  function render({ state, aim, now }) {
    if (feedback) {
      feedback.draw({
        width: W,
        height: H,
        aim,
        z: state.z,
        spin: state.spin,
        heat: state.heat,
        foreground: fgCanvas,
      });
    }
    drawScene(state, aim, now);
  }

  return { resize, render };
}
