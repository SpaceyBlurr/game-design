// Visual tokens. CSS mirror: styles/theme.css. Gameplay tunables: src/content/config.js.
export const COLORS = Object.freeze({
  bgPage: '#000',
  ink: '#fff',
  outline: '#000',
  deep: '#12001f',
  green: '#7dff5a',
  pink: '#ff2f92',
  red: '#ff2f55',
  yellow: '#ffd23a',
  skin: '#ffc9a0',
});

export const SURFACES = Object.freeze({
  hubFloor: 'rgba(8,0,24,.88)',
  swarm: 'rgba(4,2,20,.55)',
  arenaA: 'rgba(30,20,60,.75)',
  arenaB: 'rgba(60,45,100,.6)',
  meadowA: 'rgba(10,60,70,.72)',
  meadowB: 'rgba(25,95,70,.55)',
  swarmLink: 'rgba(125,255,90,.6)',
  pulseGround: 'rgba(6,0,24,.74)',
  pulseRunway: 'rgba(30,12,66,.62)',
});

export const TYPE = Object.freeze({
  fontCanvas: 'bold 12px monospace',
});

export const LAYOUT = Object.freeze({
  cssPxPerGamePx: 2,
  touchLiftCss: 70,
  snap: 3,
  spritePx: 2,
  arenaTile: 30,
  meadowTile: 24,
  swarmCounterInset: 12,
});

// Visual timing: rates are per millisecond of page time, as in the reference.
export const MOTION = Object.freeze({
  heroBobStepMs: 120,
  heroBobPx: 2,
  portalWobbleMs: 500,
  portalWobbleAmp: .3,
  meadowAccentMs: 600,
  meadowAccentAmp: 40,
  arenaSquareSpinMs: 300,
  swarmRogueSpinMs: 150,
  swarmPlayerSpinMs: 900,
  hubGridHueMs: 20,
  hubPortalHueMs: 8,
  bushHueMs: 30,
});

export const COMMON = Object.freeze({
  polyTau: 6.283,
  polySidesStroke: 2,
  particleSize: 4,
});

export const HUB = Object.freeze({
  focal: .8,
  floorTop: .5,
  grid: Object.freeze({
    min: -20, max: 20, step: 2, planeHeight: 1, clipZ: .2, lineWidth: 1,
  }),
  pillar: Object.freeze({
    count: 14, angleStep: .449, radiusBase: 19, radiusMod: 3,
    baseHalfWidth: 1.5, heightBase: 3, heightMod: 1.5, heightModulo: 4, clipZ: .3,
  }),
  portal: Object.freeze({
    ellipseCount: 6, radiusX: .14, radiusY: .19, ellipseEnd: 6.283,
    wobbleOnlyIndex: 0, labelLift: 1.3, clipZ: .3,
  }),
});

// Cube geometry and face shading from the reference. F has 8 triangular faces.
export const CUBE = Object.freeze({
  verts: Object.freeze([
    Object.freeze([1, 0, 0]), Object.freeze([-1, 0, 0]),
    Object.freeze([0, 1, 0]), Object.freeze([0, -1, 0]),
    Object.freeze([0, 0, 1]), Object.freeze([0, 0, -1]),
  ]),
  faces: Object.freeze([
    Object.freeze([0, 2, 4]), Object.freeze([2, 1, 4]),
    Object.freeze([1, 3, 4]), Object.freeze([3, 0, 4]),
    Object.freeze([2, 0, 5]), Object.freeze([1, 2, 5]),
    Object.freeze([3, 1, 5]), Object.freeze([0, 3, 5]),
  ]),
  hueSaturation: 90,
  lightBase: 30,
  lightDepth: 12,
  lightOrder: 3,
  strokeWidth: 2,
  laserWidth: 3,
});

export const ARENA = Object.freeze({
  foe: Object.freeze({ radius: 12, sides: 4, hueSaturation: 70, hueLight: 50 }),
  player: Object.freeze({ radius: 11, sides: 3, angle: -1.57 }),
  bullet: Object.freeze({ size: 6 }),
});

export const BLADE = Object.freeze({
  accentCount: 2,
  accent: Object.freeze({ top: 7, side: 12, lower: 17, midQ: 5 }),
  tileQ: Object.freeze({ x: 7, y: 13, div: 5 }),
  bushes: Object.freeze([
    Object.freeze([.1, .2]), Object.freeze([.88, .16]), Object.freeze([.14, .8]),
    Object.freeze([.85, .74]), Object.freeze([.52, .1]),
  ]),
  bush: Object.freeze({ layers: 3, yStep: 9, yDrop: 14, radiusBase: 4, radiusStep: 5, angle: -1.57 }),
  hero: Object.freeze({ hue: 190, yOffset: 13 }),
  mob: Object.freeze({ yOffset: 11, hopLift: 7, flipAbove: .5, slimeHueMax: 180 }),
  arc: Object.freeze({ radius: 32, lineWidth: 9, startOffset: -1.4, sweepSpeed: 14, visibleAbove: .15 }),
  sword: Object.freeze({ reach: 26, cross: 13, guard: 3, base: 9, lineWidth: 1 }),
});

export const SWARM = Object.freeze({
  linkRange: 34,
  linkWidth: 1,
  agent: Object.freeze({ radius: 6, sides: 3 }),
  task: Object.freeze({ radius: 6, sides: 4, angle: 0 }),
  rogue: Object.freeze({ radius: 9, sides: 3 }),
  player: Object.freeze({ radius: 13, sides: 8 }),
});

// Pulse stage: low-poly sun, equalizer towers, runway, pads, and faceted gem notes.
export const PULSE = Object.freeze({
  horizonFraction: .36,
  farScale: .30,
  beatPulseSeconds: .30,
  sun: Object.freeze({
    radiusFraction: .17, centerLift: .42, sides: 12, spinRate: .32,
    pulseScale: .035, outlineWidth: 2,
    hueStep: 30, hueSpin: 36, saturation: 92, lightA: 56, lightB: 40,
  }),
  skyline: Object.freeze({
    heights: Object.freeze([.12, .075, .17, .095, .14]),
    widths: Object.freeze([.055, .04, .065, .05, .058]),
    sunGap: .86, spanUse: .94, minWidth: 8, baseDrop: 3,
    depthScale: .4, depthRise: .55, depthMax: 9, outlineWidth: 2,
    wobbleBase: 1.7, wobbleStep: .41, wobblePhase: 1.9, sidePhase: 1.3,
    heightBase: .7, heightWobble: .3,
    pulse: .06, pulseBase: .45, pulseRowMod: 3, pulsePerRow: .25,
    frontLight: 29, topLight: 43, sideLight: 18,
    hueBase: 248, hueStep: 17, hueSpeed: 18, saturation: 66,
  }),
  runway: Object.freeze({ strokeWidth: 2, laneLineWidth: 1 }),
  rungs: Object.freeze({ max: 5, width: 1, minU: .01, maxU: 1, color: 'rgba(255,255,255,.24)' }),
  hitLine: Object.freeze({ outlineWidth: 5, width: 2 }),
  pad: Object.freeze({
    halfWidth: .40, farHalfWidth: .27, halfDepth: .12,
    pulseScale: .035, activeScale: .05, flashScale: .10, flashSeconds: .22,
    outlineWidth: 2, activeMarker: .14, markerWidth: .7, markerOutline: 1,
  }),
  note: Object.freeze({
    radiusScale: .30, radiusMax: 22, farScale: .36, overshoot: 1.1,
    aspectX: .74, aspectY: 1.15, outlineWidth: 2.5, facetWidth: 1.5,
  }),
  judgment: Object.freeze({
    font: 'bold 16px monospace', shadow: 2, yLift: .95, rise: 10, seconds: .55,
  }),
  combo: Object.freeze({ font: 'bold 12px monospace', inset: 12, shadow: 2, minCombo: 2 }),
  hint: Object.freeze({
    text: 'TAP A LANE ON THE LINE', font: 'bold 12px monospace', inset: 12, shadow: 2, seconds: 4.5,
  }),
});

export const RETICLE = Object.freeze({
  radius: 9,
  arcEnd: 7,
  tickInner: 5,
  tickOuter: 15,
  lineWidth: 2,
});
