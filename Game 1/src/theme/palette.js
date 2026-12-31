// Procedural colour recipes from the reference (HSL, space-separated CSS Color 4).
import { COLORS, CUBE, ARENA, MOTION, PULSE as PULSE_TOKENS } from './tokens.js';

export function hsl(h, s, l) {
  return `hsl(${h} ${s}% ${l}%)`;
}

export const palette = Object.freeze({
  tunnelFace(hue, depthSum, order) {
    return hsl(hue, CUBE.hueSaturation, CUBE.lightBase + depthSum * CUBE.lightDepth + order * CUBE.lightOrder);
  },
  arenaFoe(hue) {
    return hsl(hue, ARENA.foe.hueSaturation, ARENA.foe.hueLight);
  },
  sprite(hue) {
    return {
      k: COLORS.deep,
      w: COLORS.ink,
      s: COLORS.skin,
      a: hsl(hue, 90, 62),
      b: hsl(hue + 50, 80, 38),
    };
  },
  particle(hue) {
    return hsl(hue, 100, 70);
  },
  bladeArc(nowMs) {
    return hsl(nowMs, 100, 70);
  },
  hubGrid(i, nowMs) {
    return hsl(i * 9 + nowMs / MOTION.hubGridHueMs, 100, 55);
  },
  hubPillar(i) {
    return hsl(260 + i * 12, 60, 14 + (i % 3) * 6);
  },
  portal(nowMs, k, portalIndex) {
    // First four portals keep the reference 90-degree steps; the fifth gets a 45-degree offset.
    const offset = portalIndex * 90 + (portalIndex > 3 ? 45 : 0);
    return hsl(nowMs / MOTION.hubPortalHueMs + k * 55 + offset, 100, k % 2 ? 58 : 10);
  },
  meadowAccent(q, x, y, nowMs) {
    return hsl(150 + q * 120 + MOTION.meadowAccentAmp * Math.sin(nowMs / MOTION.meadowAccentMs + x + y), 80, 55);
  },
  bush(i, k, nowMs) {
    return hsl(280 + i * 30 + k * 25 + nowMs / MOTION.bushHueMs, 80, 30 + (3 - k) * 14);
  },
  pulseSun(wedge, seconds) {
    const s = PULSE_TOKENS.sun;
    return hsl(wedge * s.hueStep + seconds * s.hueSpin, s.saturation, wedge % 2 ? s.lightA : s.lightB);
  },
  pulseTower(index, seconds, face) {
    const s = PULSE_TOKENS.skyline;
    const light = face === 1 ? s.topLight : face === 2 ? s.sideLight : s.frontLight;
    return hsl(s.hueBase + index * s.hueStep + seconds * s.hueSpeed, s.saturation, light);
  },
  pulseLaneLine(hue) {
    return hsl(hue, 85, 38);
  },
  pulsePad(hue, active, flash, miss) {
    if (miss) return hsl(350, 100, 36 + flash * 38);
    return hsl(hue, 100, Math.min(90, (active ? 55 : 34) + flash * 34));
  },
  pulseNote(hue) {
    return {
      base: hsl(hue, 100, 61),
      light: hsl(hue, 100, 82),
      dark: hsl(hue + 45, 85, 36),
    };
  },
});
