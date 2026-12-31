// 2D primitives: snapped polygons, pixel sprites, lines, text, particles, reticle.
import {
  COLORS, LAYOUT, COMMON, RETICLE,
} from '../theme/tokens.js';
import { palette } from '../theme/palette.js';

export function snap(value) {
  return Math.round(value / LAYOUT.snap) * LAYOUT.snap;
}

// Regular n-gon. Every vertex snaps to the 3-px grid; fill, then black 2-px stroke.
export function poly(ctx, x, y, radius, sides, angle, col) {
  ctx.fillStyle = col;
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = COMMON.polySidesStroke;
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const t = angle + i * COMMON.polyTau / sides;
    ctx.lineTo(snap(x + Math.cos(t) * radius), snap(y + Math.sin(t) * radius));
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// Pixel map sprite: 2-px cells, origin snapped to the 2-px grid, bottom-center anchor.
export function spr(ctx, map, x, y, hue, flip) {
  const cols = map[0].length;
  const cell = LAYOUT.spritePx;
  const x0 = Math.round(x / cell) * cell - cols;
  const y0 = Math.round(y / cell) * cell - map.length;
  const colors = palette.sprite(hue);
  for (let j = 0; j < map.length; j++) {
    const row = map[j];
    for (let i = 0; i < cols; i++) {
      const key = row[flip ? cols - 1 - i : i];
      if (key === '.') continue;
      ctx.fillStyle = colors[key];
      ctx.fillRect(x0 + i * cell, y0 + j * cell, cell, cell);
    }
  }
}

// Trace a closed snapped polygon from [x, y] pairs.
function trace(ctx, pts) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = snap(pts[i][0]);
    const y = snap(pts[i][1]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

// Snapped polygon outline.
export function strokePoly(ctx, pts, col, width) {
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  trace(ctx, pts);
  ctx.stroke();
}

// Snapped convex polygon: fill, then black stroke unless strokeWidth is 0.
export function shape(ctx, pts, col, strokeWidth = COMMON.polySidesStroke) {
  ctx.fillStyle = col;
  trace(ctx, pts);
  ctx.fill();
  if (strokeWidth > 0) strokePoly(ctx, pts, COLORS.outline, strokeWidth);
}

export function line(ctx, x1, y1, x2, y2, col, width) {
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function rect(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, h);
}

export function text(ctx, str, x, y, col, font, align = 'center') {
  ctx.fillStyle = col;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

// Canvas text with a hard offset shadow, matching the DOM HUD text shadow.
export function shadowText(ctx, str, x, y, col, font, offset, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillStyle = COLORS.outline;
  ctx.fillText(str, x + offset, y + offset);
  ctx.fillStyle = col;
  ctx.fillText(str, x, y);
}

export function drawBits(ctx, bits) {
  const size = COMMON.particleSize;
  for (const b of bits) {
    ctx.fillStyle = palette.particle(b.hue);
    ctx.fillRect(b.x, b.y, size, size);
  }
}

export function drawReticle(ctx, aim) {
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = RETICLE.lineWidth;
  ctx.beginPath();
  ctx.arc(aim.x, aim.y, RETICLE.radius, 0, RETICLE.arcEnd);
  ctx.moveTo(aim.x - RETICLE.tickOuter, aim.y);
  ctx.lineTo(aim.x - RETICLE.tickInner, aim.y);
  ctx.moveTo(aim.x + RETICLE.tickInner, aim.y);
  ctx.lineTo(aim.x + RETICLE.tickOuter, aim.y);
  ctx.stroke();
}
