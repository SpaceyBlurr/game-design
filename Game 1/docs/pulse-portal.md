# Pulse portal — rhythm runway

The fifth hub portal, **Pulse**, opens a four-lane rhythm game. It is the only mode with no enemies or shooting: read gems down a low-poly runway and tap each lane on the beat. It uses the same half-resolution canvas, 3-px snapping, black 2-px outlines, flat shading, palette, and WebGL feedback pass as the other modes.

## Entry and controls

- Hub position: `(x 0, z 16.5)`, centered beyond Blade and Swarm. Walking straight ahead from spawn reaches it. The hub walk still works as before; the title card copy is unchanged.
- Move the pointer or finger across the lane bank to select a lane. The selected pad turns brighter and shows a white diamond marker.
- **Tap** (pointer down) to strike. Only the press edge counts; holding does not hit. `core/input.js` sets `state.tap = true` on pointer down, main clears it after one tick.
- Pointer `y` is ignored in this mode, so touch lift and mouse height do not matter.

## Rules

- Four lanes at the hit line, equal columns. Lane width = `min(W * .22, H * .28)`; hit line at `80%` of height. Geometry is shared by hit tests and rendering through `src/core/geometry.js`.
- Gems appear at the horizon `travelTime = 1.6 s` before their beat and reach the hit line exactly on it. A white beat rung travels with every beat, including rests.
- Chart: a repeating 48-beat pattern of lanes `0..3` and `null` rests in `PULSE.pattern`. First beat at `2 s`; beat interval ramps from `.62 s` to `.38 s` over `75 s`.
- Timing, measured against the nearest gem in the tapped lane:
  - `PERFECT`: within `.065 s`, `+10` score.
  - `GOOD`: within `.14 s`, `+5` score.
  - Tapping an empty or wrong lane is ignored (no penalty). A gem that passes the `.14 s` late window is a `MISS`: lose one heart, reset combo.
- Three hearts. Score `200` wins (`Module unlocked`, portal shows `✓`); zero hearts loses (`Signal lost`).
- A full-perfect run takes 20 hits, about 13 s. With `GOOD` hits it takes up to 40.
- Combo raises heat by `min(combo / 15, 1)` as in the other action modes. The hub heat target is `0.4` per unlocked portal, capped at `1.6`.

## Feel and look

- Stage layout from `src/render/modes/pulse.draw.js`: horizon at `36%` height; a 12-wedge faceted sun (spins and breathes on the beat) rises behind a 10-tower equalizer skyline (5 per side, prism front/top/side faces, heights pump with the beat); ground wash; perspective runway with colored lane dividers and beat rungs; white hit line; four trapezoid pads; faceted gem notes.
- Each gem is four flat triangles with a thick black outline and 3-px-snapped corners. Its base color is the lane hue (`140, 190, 320, 45`), with a light upper-left facet and a dark, hue-shifted lower-right facet.
- Pad fills brighten when selected, grow and flash on hit (lane hue) or miss (red), and pulse on each beat. Combo and sun/tower hues cycle with run time.
- Screen text: judgment word above the hit line (`PERFECT` yellow, `GOOD` green, `MISS` red; 16px bold monospace with hard 2-px black shadow), control hint `TAP A LANE ON THE LINE` for the first 4.5 s at the bottom, then `COMBO n` in yellow for streaks of 2 or more.
- Hit bursts use the shared 4×4 px particle bits in the lane hue. The DOM HUD shows `Score n/200` and hearts as in the other modes.
- Pulse has no reticle and no 2D surface covering the full screen, so the feedback background stays visible around the runway and through its translucent fills.

## Audio

`audio/sfx.js` adds five WebAudio beeps. The oscillator and pitch/gain envelopes match existing sounds; pulse beat ticks set a lower `gain` (the `beep` helper now accepts a level, default `.08` so old events are unchanged):

| Event | Freq / dur / type / gain | When |
|---|---|---|
| `pulseDown` | 196 Hz, .14 s, triangle, .055 | Every 4th beat |
| `pulseTick` | 130.81 Hz, .08 s, triangle, .03 | Other beats (rests too) |
| `pulsePerfect` | 880 Hz, .11 s, square, .055 | Perfect tap |
| `pulseGood` | 587.33 Hz, .09 s, triangle, .05 | Good tap |
| `pulseMiss` | 110 Hz, .35 s, sawtooth, .06 | Missed gem |

## Files

- `src/gameplay/pulse.js` — pure simulation: pulse clock, scheduler (beats, notes, rungs), tap judging, misses, win/loss.
- `src/render/modes/pulse.draw.js` — all Pulse drawing.
- `src/core/geometry.js` — `pulseLaneWidth`, `pulseLaneX`, `pulseLaneAtX`, `pulseHitY`.
- `src/content/config.js` — `PORTALS` entry, `PULSE` rules/pattern, `LOOP.heatHubMax`.
- `src/core/state.js` — `notes`, `pulse`, `tap` fields; reset on `go`; capped hub heat. If the `pulse` object does not exist yet (the portal-entry frame), the renderer draws a static stage with an `EMPTY_PULSE` fallback so there is no blank frame.
- `src/core/input.js` — pointer-down tap edge.
- `src/theme/tokens.js`, `src/theme/palette.js` — `SURFACES.pulse*`, all `PULSE` visual tokens (including hint/judgment durations), `pulseSun`, `pulseTower`, `pulseLaneLine`, `pulsePad`, `pulseNote`. The fifth hub portal also gets a 45° hue offset in `portal()` so it does not match Tunnel's portal colours.
- `src/render/draw2d.js` — `shape` (snapped polygon with optional stroke), `strokePoly`, and `shadowText`.
- `src/main.js`, `src/render/pipeline.js` — mode wiring; `tap` cleared after each tick.
- `src/audio/sfx.js` — pulse beeps and optional gain.

## Tuning notes

- The simulation clock is `pulse.time`, not `now - t0`; it advances by the clamped `dt`, so throttled background tabs pause instead of dumping a burst of misses on return. Rendering uses the same clock, keeping visuals and hit tests aligned.
- Perfect is about ±4 frames at 60 fps; Good is about ±8 frames. The nearest eligible gem in the lane is chosen, so a double tap cannot steal the next beat.
- `?debug` test hooks and harness files used during verification were removed. Normal page load has no test code.
