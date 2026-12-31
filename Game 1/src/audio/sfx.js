// WebAudio beeps. Gameplay queues named events; this module owns the sound values.
const SOUNDS = Object.freeze({
  portal:       () => ({ freq: 500, dur: .5, type: 'sine' }),
  tunnelShot:   () => ({ freq: 700, dur: .08, type: 'square' }),
  tunnelHit:    (e) => ({ freq: 200 + e.combo * 30, dur: .25, type: 'sawtooth' }),
  arenaShot:    () => ({ freq: 600, dur: .06, type: 'square' }),
  arenaHit:     (e) => ({ freq: 200 + e.combo * 30, dur: .2, type: 'sawtooth' }),
  bladeSwing:   () => ({ freq: 900, dur: .12, type: 'triangle' }),
  swarmCapture: (e) => ({ freq: 500 + e.score * 3, dur: .08, type: 'triangle' }),
  rogue:        () => ({ freq: 160, dur: .3, type: 'sawtooth' }),
  swarmKill:    () => ({ freq: 900, dur: .15, type: 'square' }),
  pulseTick:    () => ({ freq: 130.81, dur: .08, type: 'triangle', gain: .03 }),
  pulseDown:    () => ({ freq: 196, dur: .14, type: 'triangle', gain: .055 }),
  pulsePerfect: () => ({ freq: 880, dur: .11, type: 'square', gain: .055 }),
  pulseGood:    () => ({ freq: 587.33, dur: .09, type: 'triangle', gain: .05 }),
  pulseMiss:    () => ({ freq: 110, dur: .35, type: 'sawtooth', gain: .06 }),
  hurt:         () => ({ freq: 120, dur: .5, type: 'sawtooth' }),
  win:          () => ({ freq: 900, dur: .6, type: 'triangle' }),
});

export function createSfx() {
  let ac = null;

  function unlock() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
    } catch (_) {
      ac = null;
    }
  }

  function beep(freq, dur, type, level) {
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + dur);
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(.001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(t + dur);
  }

  function play(event) {
    if (!ac) return;
    const def = SOUNDS[event.name];
    if (!def) return;
    const { freq, dur, type, gain = .08 } = def(event);
    beep(freq, dur, type, gain);
  }

  return { unlock, play };
}
