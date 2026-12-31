// Pulse draw: low-poly sun, equalizer skyline, perspective runway, pads, and gem notes.
import {
  COLORS, SURFACES, PULSE as PULSE_TOKENS,
} from '../../theme/tokens.js';
import { palette } from '../../theme/palette.js';
import { PULSE as RULES } from '../../content/config.js';
import {
  pulseLaneWidth, pulseLaneX, pulseLaneAtX, pulseHitY,
} from '../../core/geometry.js';
import {
  snap, shape, strokePoly, line, shadowText,
} from '../draw2d.js';

// Stage fallback for the single frame between portal entry and the first step.
const EMPTY_PULSE = Object.freeze({
  time: 0,
  beatQueue: Object.freeze([]),
  lastBeatAt: -Infinity,
  laneFlashAt: Object.freeze([]),
  laneFlashMiss: Object.freeze([]),
  judgment: null,
});

// Perspective factor across the runway: 0 at the horizon, 1 at the hit line.
function depthScale(u) {
  return PULSE_TOKENS.farScale + (1 - PULSE_TOKENS.farScale) * u;
}

function runwayHalf(laneW, u) {
  return laneW * (RULES.laneCount / 2) * depthScale(u);
}

function drawSun(ctx, t, W, H, horizon, beatPulse) {
  const s = PULSE_TOKENS.sun;
  const R = Math.min(W, H) * s.radiusFraction * (1 + beatPulse * s.pulseScale);
  const cx = snap(W / 2);
  const cy = snap(horizon - R * s.centerLift);
  const rot = t * s.spinRate;
  const pts = [];
  for (let i = 0; i < s.sides; i++) {
    const a = rot + i * Math.PI * 2 / s.sides;
    pts.push([snap(cx + Math.cos(a) * R), snap(cy + Math.sin(a) * R)]);
  }
  for (let i = 0; i < s.sides; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % s.sides];
    ctx.fillStyle = palette.pulseSun(i, t);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.closePath();
    ctx.fill();
  }
  strokePoly(ctx, pts, COLORS.outline, s.outlineWidth);
}

// Low-poly equalizer tower: front, top, and right faces.
function drawTower(ctx, cx, baseY, w, h, seed, t) {
  const s = PULSE_TOKENS.skyline;
  const x1 = cx - w / 2;
  const x2 = cx + w / 2;
  const topY = baseY - h;
  const depth = Math.min(w * s.depthScale, s.depthMax);
  const dx = depth;
  const dy = -depth * s.depthRise;
  shape(ctx, [
    [x2, topY], [x2 + dx, topY + dy], [x2 + dx, baseY + dy], [x2, baseY],
  ], palette.pulseTower(seed, t, 2), s.outlineWidth);
  shape(ctx, [
    [x1, topY], [x2, topY], [x2 + dx, topY + dy], [x1 + dx, topY + dy],
  ], palette.pulseTower(seed, t, 1), s.outlineWidth);
  shape(ctx, [
    [x1, topY], [x2, topY], [x2, baseY], [x1, baseY],
  ], palette.pulseTower(seed, t, 0), s.outlineWidth);
}

function drawSkyline(ctx, t, W, H, horizon, beatPulse) {
  const s = PULSE_TOKENS.skyline;
  const sunR = Math.min(W, H) * PULSE_TOKENS.sun.radiusFraction;
  const inner = sunR * s.sunGap;
  const span = W / 2 - inner;
  const n = s.heights.length;
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const frac = (i + .5) / n;
      const cx = W / 2 + side * (inner + frac * span * s.spanUse);
      const w = Math.max(s.minWidth, W * s.widths[i]);
      const wobble = .5 + .5 * Math.sin(
        t * (s.wobbleBase + i * s.wobbleStep) + i * s.wobblePhase + (side > 0 ? s.sidePhase : 0),
      );
      const h = H * (
        s.heights[i] * (s.heightBase + s.heightWobble * wobble)
        + beatPulse * s.pulse * (s.pulseBase + (i % s.pulseRowMod) * s.pulsePerRow)
      );
      const seed = i + (side > 0 ? n : 0);
      drawTower(ctx, cx, horizon + s.baseDrop, w, h, seed, t);
    }
  }
}

function drawRunway(ctx, p, t, W, H, horizon, hitY, laneW) {
  const far = PULSE_TOKENS.farScale;
  const run = PULSE_TOKENS.runway;

  ctx.fillStyle = SURFACES.pulseGround;
  ctx.fillRect(0, horizon, W, H - horizon);

  const uBottom = (H - horizon) / (hitY - horizon);
  const topHalf = runwayHalf(laneW, 0);
  const bottomHalf = runwayHalf(laneW, uBottom);
  shape(ctx, [
    [W / 2 - topHalf, horizon], [W / 2 + topHalf, horizon],
    [W / 2 + bottomHalf, H], [W / 2 - bottomHalf, H],
  ], SURFACES.pulseRunway, run.strokeWidth);

  // Lane dividers. Boundary b sits to the left of lane b.
  for (let b = 1; b < RULES.laneCount; b++) {
    const offset = (b - RULES.laneCount / 2) * laneW;
    const xTop = W / 2 + offset * far;
    const xBottom = W / 2 + offset * depthScale(uBottom);
    line(ctx, xTop, horizon, xBottom, H,
      palette.pulseLaneLine(RULES.laneHues[b]), run.laneLineWidth);
  }

  // Beat rungs: each scheduled beat reaches the hit line on its beat.
  const rungs = PULSE_TOKENS.rungs;
  const count = Math.min(p.beatQueue.length, rungs.max);
  for (let i = 0; i < count; i++) {
    const u = 1 - (p.beatQueue[i].at - t) / RULES.travelTime;
    if (u <= rungs.minU || u > rungs.maxU) continue;
    const y = horizon + u * (hitY - horizon);
    const half = runwayHalf(laneW, u);
    line(ctx, W / 2 - half, y, W / 2 + half, y, rungs.color, rungs.width);
  }

  // Hit line spans the lane bank and sits behind the pads.
  const hitHalf = runwayHalf(laneW, 1);
  line(ctx, W / 2 - hitHalf, hitY, W / 2 + hitHalf, hitY,
    COLORS.outline, PULSE_TOKENS.hitLine.outlineWidth);
  line(ctx, W / 2 - hitHalf, hitY, W / 2 + hitHalf, hitY,
    COLORS.ink, PULSE_TOKENS.hitLine.width);
}

function drawPads(ctx, p, t, W, H, hitY, laneW, activeLane, beatPulse) {
  const s = PULSE_TOKENS.pad;
  for (let lane = 0; lane < RULES.laneCount; lane++) {
    const x = pulseLaneX(lane, W, H);
    const age = t - p.laneFlashAt[lane];
    const flash = age >= 0 && age < s.flashSeconds ? 1 - age / s.flashSeconds : 0;
    const active = lane === activeLane;
    const miss = flash > 0 && p.laneFlashMiss[lane];
    const scale = 1 + (active ? s.activeScale : 0) + flash * s.flashScale + beatPulse * s.pulseScale;
    const fw = laneW * s.farHalfWidth * scale;
    const bw = laneW * s.halfWidth * scale;
    const d = laneW * s.halfDepth * scale;
    shape(ctx, [
      [x - fw, hitY - d], [x + fw, hitY - d],
      [x + bw, hitY + d], [x - bw, hitY + d],
    ], palette.pulsePad(RULES.laneHues[lane], active, flash, miss), s.outlineWidth);
    if (active) {
      const m = laneW * s.activeMarker;
      shape(ctx, [
        [x, hitY - m], [x + m * s.markerWidth, hitY], [x, hitY + m], [x - m * s.markerWidth, hitY],
      ], COLORS.ink, s.markerOutline);
    }
  }
}

// Faceted gem: four flat triangles with a black outline.
function drawGem(ctx, x, y, r, colors) {
  const s = PULSE_TOKENS.note;
  const top = [snap(x), snap(y - r * s.aspectY)];
  const right = [snap(x + r * s.aspectX), snap(y)];
  const bottom = [snap(x), snap(y + r * s.aspectY)];
  const left = [snap(x - r * s.aspectX), snap(y)];
  const mid = [snap(x), snap(y)];
  const outline = [top, right, bottom, left];
  shape(ctx, outline, colors.base, 0);
  shape(ctx, [top, left, mid], colors.light, s.facetWidth);
  shape(ctx, [bottom, right, mid], colors.dark, s.facetWidth);
  strokePoly(ctx, outline, COLORS.outline, s.outlineWidth);
}

function drawNotes(ctx, state, t, W, H, horizon, hitY, laneW) {
  const s = PULSE_TOKENS.note;
  const notes = state.notes.slice().sort((a, b) => b.hitAt - a.hitAt);
  for (const note of notes) {
    const u = 1 - (note.hitAt - t) / RULES.travelTime;
    if (u < 0) continue;
    const du = Math.min(u, s.overshoot);
    const y = horizon + du * (hitY - horizon);
    const x = W / 2 + (note.lane - (RULES.laneCount - 1) / 2) * laneW * depthScale(du);
    const su = Math.min(u, 1);
    const r = Math.min(laneW * s.radiusScale, s.radiusMax) * (s.farScale + (1 - s.farScale) * su);
    drawGem(ctx, x, y, r, palette.pulseNote(RULES.laneHues[note.lane]));
  }
}

export function drawPulse(ctx, state, aim, view) {
  const p = state.pulse || EMPTY_PULSE;
  const { W, H } = view;
  const t = p.time;
  const horizon = H * PULSE_TOKENS.horizonFraction;
  const hitY = pulseHitY(H);
  const laneW = pulseLaneWidth(W, H);
  const beatPulse = p.lastBeatAt === -Infinity
    ? 0
    : Math.max(0, 1 - (t - p.lastBeatAt) / PULSE_TOKENS.beatPulseSeconds);
  const activeLane = pulseLaneAtX(aim.x, W, H);

  drawSun(ctx, t, W, H, horizon, beatPulse);
  drawSkyline(ctx, t, W, H, horizon, beatPulse);
  drawRunway(ctx, p, t, W, H, horizon, hitY, laneW);
  drawPads(ctx, p, t, W, H, hitY, laneW, activeLane, beatPulse);
  drawNotes(ctx, state, t, W, H, horizon, hitY, laneW);

  // Judgment word above the line.
  const jt = PULSE_TOKENS.judgment;
  const j = p.judgment;
  if (j && t - j.at <= jt.seconds) {
    const age = Math.max(0, t - j.at);
    const progress = age / jt.seconds;
    const col = j.kind === 'perfect' ? COLORS.yellow
      : j.kind === 'good' ? COLORS.green : COLORS.red;
    const y = hitY - laneW * jt.yLift - progress * jt.rise;
    shadowText(ctx, j.text, W / 2, y, col, jt.font, jt.shadow);
  }

  // Bottom line: control hint first, then the combo count.
  const hint = PULSE_TOKENS.hint;
  const combo = PULSE_TOKENS.combo;
  if (t < hint.seconds) {
    shadowText(ctx, hint.text, W / 2, H - hint.inset, COLORS.ink, hint.font, hint.shadow);
  } else if (state.combo >= combo.minCombo) {
    shadowText(ctx, `COMBO ${state.combo}`, W / 2, H - combo.inset, COLORS.yellow, combo.font, combo.shadow);
  }
}
