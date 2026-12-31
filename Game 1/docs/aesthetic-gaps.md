# Synth Tunnel — aesthetic gaps and proposed layout

Inspected files: `Game 1/synth-tunnel-shooter (1).html` (the game) and `Game 1/aesthetics.md` (the creative note). No game code was modified.
Exact extracted values: `Game 1/docs/visual-system.md`.

---

## 1. Conflicts between `aesthetics.md` and the game

| # | What `aesthetics.md` says | What the game actually does | Recommendation |
|---|---|---|---|
| 1 | "Foreground objects are chunky PS1-style low-poly shapes with flat shading, black outlines, snapped wobbly vertices" | Only **tunnel foes** are low-poly 3D (spinning cube-corner shapes made from 8 flat-shaded triangular faces, vertices snapped to a 3-px grid, `#000` stroke). Arena and swarm use flat 2D n-gons; blade adds 2D pixel-art sprites (2×2 px cells). Hub is un-stroked rainbow line art, ellipse portals, and filled triangle spires. | Rewrite the note: "two foreground families — (a) snapped low-poly 3D shapes with flat face shading (tunnel), (b) flat 2D polygons and 2-px pixel sprites (other modes)." |
| 2 | "black outlines" | Sprite outlines and the sword outline are `#12001f` (near-black purple), baked into the bitmap, not a stroke. `poly()` strokes `#000` at 2 px; cubes stroke `#000` at an **inherited** line width (never set in `draw()`); sword strokes `#12001f` at 1 px. | State the two inks: `#000` for polygon strokes, `#12001f` for sprites and the sword. Fix the cube line width in code during the refactor. |
| 3 | "kaleidoscope symmetry" | The tunnel fold is `abs(fract(a*3) − .5)/3`: 3 rotational repeats mirrored inside each → **6 mirror-symmetric 60° wedges**. It is not a general kaleidoscope group. Only the shader background is symmetric; the 2D layer is not. | Say "6-wedge (3-fold, mirrored) fold on the background only." |
| 4 | "near-black" backdrop | Page is `#000`, but each mode washes it with deep violet/indigo/teal: hub floor `rgba(8,0,24,.88)`, swarm veil `rgba(4,2,20,.55)`, arena violets, meadow teals. | Say "pure black base with translucent deep-violet/indigo/teal mode washes." |
| 5 | "zoomed, rotated, rippled and hue-shifted into the next" | True (sample-space scale .93, rotation .04 rad, ripple .006, channel rotate `.brg` .18), but all four amounts **scale with `heat`** (up to .89, .16 rad, .024, .48). Also the hue shift is a channel rotation (B→R→G→B), not an HSL hue rotation. | Add the base values and the heat coupling; name the channel rotation. |
| 6 | "Visuals get more intense as the player or performer does better" | Half true. Gameplay modes: `heat = min(combo/15, 1)`. **Swarm never increments `combo`**, so its `heat` stays 0 and the background never reacts to good play there. Hub: `heat = 0.4 × unlocked modes`, which can reach **1.6** (outside the 0–1 design range) and rises from progress, not from performance. Tunnel difficulty also ramps with time (90 s), independent of skill. | Decide one uniform rule (for example `heat = min(combo/15, 1)` everywhere, hub from unlocks capped at 1) and document it. |
| 7 | "Oscillator-driven color bands, posterized into hard steps" | Bands come from a cosine palette (`0.5 + 0.5*cos(2π*(phase + plasma*.22 + hk*.2 + h*.4))`) and a cell plasma, then `floor(x*7)/7` → 8 levels. There is no audio-rate oscillator or signal modulation of colour; "oscillator" is a metaphor. | Keep "oscillator" as mood; add "8-step posterize, cosine palette." |
| 8 | "so moving objects leave smearing trails" | True, but with a nuance: the 2D layer is drawn on `#fg`, which is uploaded to the shader **before** the current frame is drawn (one frame stale). Trails come from that delayed copy being fed through the feedback pass in `P`. The visible current 2D frame sits above the shader canvas, so trails show around opaque shapes, not on them. | Document the one-frame lag as intended behaviour, or upload `#fg` after drawing to change the look. |
| 9 | "snapped wobbly vertices" | Vertices snap to a 3-px grid (`round(v/3)*3`); "wobble" is quantization jitter as shapes move and rotate. The shader ripple is separate. | Say "3-px vertex snapping (quantization jitter)" and list the ripple separately. |

---

## 2. Visual details in the game that are missing from `aesthetics.md`

**Typography and UI**
- UI font `16px "Courier New", monospace`; HUD bold; canvas text `bold 12px monospace`; `h1` 42px.
- HUD: fixed top bar, 14px side insets, `safe-area + 10px` top, flex space-between, `text-shadow: 2px 2px #000`; left = score `Score {n}/200` or hub note; right = `♥` hearts (3).
- Title card: centered flex overlay, 24px padding, `text-shadow: 3px 3px #000`; `h1` green `#7dff5a` with pink `4px 4px #ff2f92` shadow; copy "Synth tunnel", control hints, "Tap to start"; hidden by `display:none` on first pointer press.
- Hub portal labels and the swarm counter as in-canvas 12px bold monospace text.
- No panels, borders, radii, blur, or filters. No CSS animation at all.

**Resolution and pixel treatment**
- Half-resolution backing stores (`round(innerWidth/2) × round(innerHeight/2)`) shown at 100 % with `image-rendering: pixelated`; no `devicePixelRatio` handling.
- Game-pixel grid: 2 CSS px per game px; 3-px vertex snapping; 2-px sprite cells with 2-px origin snapping.

**Feedback shader (all constants missing from the note)**
- Pointer parallax `m * .15` on both the tunnel center and the feedback offset.
- 6-wedge fold; hexagonal cells via `cos((a − .0833)·2π)`; cell frequencies `w = a*36`, `v = hk*4`.
- Grid bands, 12th-power rings tinted `(1, .9, 1)`, per-cell orbs, alternating zone step.
- 8-level posterize; contrast `1.12` around 0.5; center fade `smoothstep(0, .3, d)`.
- Feedback values: rotation `.04 + .12h + sin(z*1.7)*.04`, scale `.93 − .04h`, ripple `.006*(1+3h)` at freq 18, channel rotate `.18 + .3h`, difference blend `.3 + .2h`.
- Drivers: `z` rate `.35 + .6h` (mod 100), spin `.02 + .18h` (mod 1), heat rate `3/s`, targets `combo/15` and `unlocked*0.4`, `dt` clamp 50 ms.

**Colour and surfaces**
- Full fixed palette and HSL recipes (see spec §2.1–2.2): `#7dff5a`, `#ff2f92`, `#ff2f55`, `#ffd23a`, `#ffc9a0`, `#12001f`.
- Mode washes: hub violet floor + rainbow perspective grid (21×2 lines, 50°/s hue drift), 14 pillars, 4 portals (6 stacked ellipses each; only the tunnel portal wobbles), checkmark on cleared portals.
- Arena 30-px violet checker; meadow 24-px teal checker with diamond accents and 5 bush stacks; swarm indigo veil; particles `hsl(hue 100% 70%)` 4×4 px.
- Sprite palette `k/w/s/a/b` and the three fixed sprite maps (hero, slime, bat).

**Motion**
- No named easing: linear integration plus one exponential approach for `heat` (`+= (target − heat)·dt·3`).
- Timed linear ramps for spawn intervals and tunnel descent; cooldowns; sine oscillators with angular rates 1/500, 1/600, 1/180 rad/ms (periods ≈3.14 s, ≈3.77 s, ≈1.13 s); hero bob 120 ms steps; blade 2.8-rad sweep in 0.2 s; speed values (walk 110, arena 45, blade 55·hop, rogue 38, agent cap 85, tunnel descent `1.1 + 1.4·ramp`).
- Audio beeps exist (oscillator pitch down to 40 Hz, gain .08 → .001) and are out of scope for the visual note.

---

## 3. Implementation quirks to settle during the refactor (not conflicts with the note, but affect visuals or behaviour)

1. **Cube outline width is state-dependent.** `draw()` sets `strokeStyle = '#000'` but never `lineWidth`; it inherits 1, 2, or 3 from the last primitive drawn. Decide a fixed width per mode.
2. **Swarm never raises `combo`.** Heat stays 0 in swarm; the "more intense as you do better" promise fails there.
3. **Hub heat can reach 1.6** (4 modes × 0.4), above the nominal 0–1 range. All heat-coupled shader terms extrapolate linearly.
4. **Texture wrap is always `CLAMP_TO_EDGE`.** `MIRRORED_REPEAT` is listed twice but the ternary always picks `CLAMP_TO_EDGE`. The feedback rotation `t` (up to ≈0.23 rad at hub heat 1.6) and the ripple (up to ±.024) push samples outside [0,1], so edge pixels clamp and smear. If mirrored edges are wanted, fix the call; if clamped is wanted, delete the misleading constant.
5. **Restart lockout is dead code.** `overAt` is initialized to 0 and never updated, so after the first 700 ms of page load the gate is always open. Either wire it into `end()` or remove it.
6. **`#fg` in feedback is one frame late** (uploaded before clear/draw). Keep as a deliberate "trail" effect, or move the upload after drawing.
7. **Resize does not repair `P`** (player position) and resets `aim` to center, which snaps the shader parallax center.
8. **No WebGL fallback layer.** Without WebGL the background is plain black; the 2D layer still runs. Decide whether that is acceptable.
9. **`hsl(… now …)` hues depend on page uptime**, so colour phase is not reset per run; `now` is milliseconds while once-per-frame values mix ms and seconds-implied constants (`now/300` rad, `now/900` rad, `now/150`, `now/120` frame steps).
10. **`aim` and positions are in half-res pixels.** All 2D sizes are half-res pixels; HUD values are CSS pixels. Keep the unit naming explicit in code.
11. **No reduced-motion mode**, no visibility pause (rAF throttles in background tabs, `dt` clamps at 50 ms so motion resumes without a jump).
12. **`h1` copy is "Synth tunnel"** while `<title>` is "Synth Tunnel". Pick one casing.
13. **Resets on `end()`:** `end()` → `go('hub')` resets score, combo, hp, spawn, firing; `won` and `note` persist. Keep this contract in the state module.

---

## 4. Proposed directory layout

Goal: gameplay logic never touches canvas/WebGL/DOM/colour; rendering and theme code hold every visual value. No build step required — plain ES modules plus one classic `<script type="module">` entry. The current single file stays untouched until the refactor is approved.

```
Game 1/
├── index.html                  # shell only: meta, canvases #bg/#fg, #hud, #msg, module entry
├── styles/
│   └── theme.css               # :root tokens + html/body/canvas/#hud/#msg/h1 rules
├── shaders/
│   └── feedback.frag.js        # fragment shader source exported as a string
├── src/
│   ├── main.js                 # boot, resize, rAF loop, dt clamp, wiring
│   ├── core/
│   │   ├── input.js            # pointer -> aim/firing; touch lift; start gate
│   │   └── state.js            # mode machine (hub/tunnel/arena/blade/swarm), won, note, resets
│   ├── gameplay/               # pure simulation: reads config + input, returns state; NO canvas/gl/DOM/color
│   │   ├── hub.js              # walk/turn, portal proximity
│   │   ├── tunnel.js           # foes[], shots, hits, ramp
│   │   ├── arena.js
│   │   ├── blade.js
│   │   ├── swarm.js
│   │   └── entities.js         # particles/bits, shared hit helpers
│   ├── render/
│   │   ├── pipeline.js         # frame order: uniforms -> upload fg -> shader -> copy P -> clear fg -> draw
│   │   ├── gl-feedback.js      # program, fullscreen triangle, textures, uniform locations
│   │   ├── draw2d.js           # snap, poly, spr, line, rect, text primitives
│   │   ├── camera.js           # project(), hub cam()/scr(), clipping
│   │   └── modes/              # sim state -> draw calls, one file per mode
│   │       ├── hub.draw.js
│   │       ├── tunnel.draw.js
│   │       ├── arena.draw.js
│   │       ├── blade.draw.js
│   │       └── swarm.draw.js
│   ├── theme/
│   │   ├── tokens.js           # JS mirror of theme.css tokens (colours, type, spacing, motion)
│   │   ├── palette.js          # hsl helpers, cosine palette, sprite colour map
│   │   ├── shader-consts.js    # every constant in spec §8 (palette phases, heat couplings, ...)
│   │   └── hud.js              # DOM HUD/title-card text and visibility
│   ├── content/
│   │   ├── sprites.js          # HERO / SLIME / BAT maps
│   │   └── config.js           # gameplay tunables: speeds, spawns, cooldowns, scores, bounds
│   └── audio/
│       └── sfx.js              # WebAudio beeps
├── docs/
│   ├── aesthetic.md            # creative direction — moved/renamed from Game 1/aesthetics.md; keep the old name if you prefer
│   ├── visual-system.md        # extracted spec (this round)
│   └── aesthetic-gaps.md       # this file
└── synth-tunnel-shooter (1).html   # untouched reference build until the refactor lands
```

**Lean alternative** (if 18 source files feels heavy for a 160-line game): `index.html`, `styles/theme.css`, `src/theme.js` (tokens + palette + shader constants), `src/render.js` (pipeline + 2D primitives + per-mode draw functions), `src/game.js` (play loop + input + state), `src/content.js` (sprites + tunables), `src/sfx.js`, `shaders.js`. Start lean; split a file out only when it grows past one clear job.

**Separation rules**
- `gameplay/*` imports only `content/config.js` and `core/*`. It never imports `render/*`, `theme/*`, or DOM APIs. It exposes functions that mutate/return plain state (`{ mode, P, foes, mobs, shots, bits, score, hp, combo, heat, t0, ... }`).
- `render/*` and `theme/*` are the only places that name a colour, a font, a size, or a shader constant. `draw2d.js` takes colours from `theme/palette.js`; shader constants come from `theme/shader-consts.js` into `shaders/feedback.frag.js` via template placeholders or a uniform/defines step.
- `main.js` owns the loop: `dt` clamp → `input` → `gameplay.step(mode, dt, now)` → `pipeline.render(state, aim, now)` → `hud.update(state)`.
- `core/state.js` owns the `heat` target formula in one place, so the swarm gap (item 2 above) has a single fix point.
- One owner per value: colours, fonts, sizes, shader constants and per-mode draw constants live in `theme/*`; speeds, spawns, cooldowns and scores live in `content/config.js`; `render/modes/*.draw.js` contains no literals.
- CSS tokens in `styles/theme.css` match `theme/tokens.js`; keep one list and a comment pointing at the other.

**Suggested refactor order (after approval)**
1. Freeze behaviour with the existing file; add the docs.
2. Extract `theme/tokens.js`, `theme/shader-consts.js`, `shaders/feedback.frag.js`, `render/gl-feedback.js`, `render/pipeline.js`; confirm the background is pixel-identical.
3. Extract `render/draw2d.js`, `camera.js`, `render/modes/*`; confirm every mode is pixel-identical.
4. Extract `gameplay/*` + `core/state.js`; confirm gameplay is identical.
5. Then apply the design decisions (cube line width, swarm heat, hub heat cap, wrap mode, `overAt`, fg upload order) as separate, reviewable changes.

---

## 5. Decisions applied in the modular build (`index.html`)

- Cube strokes use a fixed 2-px width.
- Swarm increments `combo` on captures and rogue kills, so its heat follows performance like the other modes.
- A rogue that catches an agent now adds its new rogue to the swarm (the reference appended to the array being filtered, so the new rogue was lost). Rogue conversion chance and speed are tuned to 10% and 28 px/s (reference: 14% and 38 px/s) so Swarm keeps the reference's survival rates while the 12-rogue loss is reachable.
- Heat in the hub is 0.4 per unlock and capped at 1.6 (`LOOP.heatHubPerUnlock` / `LOOP.heatHubMax`). The reference driver reached 1.6 with four modes; with the fifth (Pulse) portal the cap keeps the shader inside its documented range.
- Pulse adds a one-frame tap edge in `core/input.js` and a per-run clock that advances by clamped `dt`, so a hidden tab pauses instead of skipping beats. Existing modes ignore `tap` and keep using held-pointer firing.
- Texture wrap is explicitly `CLAMP_TO_EDGE` on both axes.
- The dead `overAt` restart lockout is removed; the first press always starts.
- `#fg` is still uploaded before the current frame is drawn (deliberate one-frame trail).
- Mode changes reset the fire cooldown (`cool = 0`) for a predictable first shot.
