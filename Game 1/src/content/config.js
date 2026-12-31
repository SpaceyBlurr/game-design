// Gameplay tunables. Rendering constants live in src/theme/*.
export const PLAYER = Object.freeze({
  maxHp: 3,
  winScore: 200,
  startYFraction: .75,
  walkSpeed: 110,
  walkDeadZone: 4,
});

export const PORTALS = Object.freeze([
  Object.freeze({ id: 'tunnel', label: 'Tunnel', x: -4, z: 8 }),
  Object.freeze({ id: 'arena', label: 'Arena', x: 4, z: 8 }),
  Object.freeze({ id: 'blade', label: 'Blade', x: -2.5, z: 13 }),
  Object.freeze({ id: 'swarm', label: 'Swarm', x: 2.5, z: 13 }),
  Object.freeze({ id: 'pulse', label: 'Pulse', x: 0, z: 16.5 }),
]);

export const HUB = Object.freeze({
  speed: 3,
  turnRate: 2,
  turnDeadZone: .12,
  backUpFraction: .78,
  bounds: 18,
  portalRadius: 1.1,
});

export const TUNNEL = Object.freeze({
  rampMs: 90000,
  spawnBase: 1.2,
  spawnRamp: .75,
  fireCooldown: .16,
  descentBase: 1.1,
  descentRamp: 1.4,
  foeSpin: 2.5,
  spawnDistance: 6,
  spawnRadiusBase: .3,
  spawnRadiusRange: .7,
  impactDistance: .5,
  aimAssist: 10,
  score: 10,
  scoreComboStep: 5,
  projection: Object.freeze({ center: .5, radius: .09 }),
  bits: Object.freeze({ count: 14, speed: 100, life: .5 }),
});

export const ARENA = Object.freeze({
  rampMs: 60000,
  spawnBase: 1,
  spawnMin: .35,
  fireCooldown: .22,
  foeSpeed: 45,
  bulletSpeed: 260,
  bulletLife: 1,
  bulletHitRadius: 13,
  playerHitRadius: 15,
  score: 10,
  bits: Object.freeze({ count: 10, speed: 80, life: .5 }),
});

export const BLADE = Object.freeze({
  rampMs: 60000,
  spawnBase: 1.1,
  spawnMin: .45,
  spawnRadiusFraction: .6,
  fireCooldown: .35,
  hopRateMs: 180,
  hopPhaseFactor: 3,
  foeSpeed: 55,
  meleeTriggerRange: 44,
  meleeRadius: 46,
  meleeHalfArc: 1.4,
  playerHitRadius: 14,
  initialFacing: -1.57,
  score: 10,
  bits: Object.freeze({ count: 10, speed: 80, life: .6 }),
});

export const SWARM = Object.freeze({
  spawnInterval: .7,
  seedAgents: 6,
  maxAgents: 10,
  agentCap: 24,
  agentSpeedCap: 85,
  pullPlayer: 120,
  pullTarget: 180,
  jitter: 500,
  captureRadius: 9,
  captureScore: 5,
  cloneEvery: 2,
  rogueChance: .1,
  rogueSpeed: 28,
  rogueCatchRadius: 8,
  rogueSpawnOffset: 14,
  rogueHitRadius: 17,
  rogueScore: 10,
  maxRogues: 12,
  particleHue: 350,
  bits: Object.freeze({ count: 8, speed: 80, life: .5 }),
});

// Pulse: four-lane rhythm runway. Notes hit the line on the beat; tap their lane.
export const PULSE = Object.freeze({
  laneCount: 4,
  laneWFrac: .22,
  laneHFrac: .28,
  hitLineFrac: .80,
  laneHues: Object.freeze([140, 190, 320, 45]),
  travelTime: 1.6,
  firstBeat: 2,
  beatStart: .62,
  beatMin: .38,
  beatRampSeconds: 75,
  perfectWindow: .065,
  goodWindow: .14,
  perfectScore: 10,
  goodScore: 5,
  pattern: Object.freeze([
    0, 1, 2, 3,   3, 2, 1, 0,   0, 0, 2, 3,   1, null, 2, 1,
    3, 2, 0, 1,   2, 3, null, 1, 0, 3, 1, 2,  1, 0, 3, null,
    2, 1, 0, 3,   3, 3, 1, 2,   1, 2, null, 0, 0, 2, 3, 1,
  ]),
  bits: Object.freeze({ count: 10, speed: 90, life: .45 }),
});

export const LOOP = Object.freeze({
  dtClamp: .05,
  heatRate: 3,
  heatComboDivisor: 15,
  heatHubPerUnlock: .4,
  heatHubMax: 1.6,
  driftBase: .35,
  driftHeat: .6,
  spinBase: .02,
  spinHeat: .18,
});

export const SPAWN = Object.freeze({
  initialDelay: 1,
});
