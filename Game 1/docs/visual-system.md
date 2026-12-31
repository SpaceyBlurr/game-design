# Synth Tunnel — Visual System Spec (extracted)

Source of truth: `Game 1/synth-tunnel-shooter (1).html` (160 lines, single file).
Companion note: `Game 1/aesthetics.md` (intent only). Gaps and conflicts: `Game 1/docs/aesthetic-gaps.md`.
No game code was changed to produce this spec. All values below are copied from the file; line numbers (L) point to it.

---

## 1. Pipeline at a glance

```
pointer ──► aim (half-res px), firing
                │
loop (rAF, dt ≤ 50 ms):
  1. heat, z, spin integrate
  2. upload previous #fg canvas  ──► texture S (unit 1, Y-flipped)
  3. fullscreen triangle, fragment shader:
        tunnel synth pattern (posterized, 8 steps)
        + self-feedback of texture P (zoom, rotate, ripple, channel-rotate, abs-difference)
        + S over the result (straight alpha)
     ──► drawn to #bg canvas
  4. copy #bg framebuffer ──► texture P (unit 0)
  5. clear #fg, draw current mode in 2D (half-res px)
  6. update DOM HUD
```

- Two stacked full-viewport canvases: `#bg` (WebGL, line 13) under `#fg` (2D, line 13).
- Both backing stores are **half the CSS viewport**: `W = round(innerWidth/2)`, `H = round(innerHeight/2)` (L19). CSS shows them at 100 % with `image-rendering: pixelated` (L8). One *game pixel* = 2 CSS px. `devicePixelRatio` is ignored.
- Resize re-creates both backing stores, resets `aim` to center, and restarts the drawing buffer. Textures `P` and `S` are replaced on the next frame (the first frame after a resize can still read the old-size texture). Player position `P` is not adjusted on resize.
- If WebGL is unavailable, the 2D layer and gameplay still run; the background stays black.
- The `#fg` layer is uploaded **before** it is cleared and drawn, so the copy of the foreground baked into the feedback texture `P` is one frame old. On screen, the current 2D frame sits on top of `#bg`. That is what lets opaque 2D shapes leave trails in the background around them.
- `UNPACK_FLIP_Y_WEBGL = true` for the `S` upload (L57). `P` is copied with `copyTexImage2D(..., RGB, ...)` (L140).

---

## 2. Design tokens

### 2.1 Color tokens (fixed values)

| Token | Value | Used for |
|---|---|---|
| `--bg-page` | `#000` | page background, canvas backdrop |
| `--ink-fg` | `#fff` | body text, HUD text, player shapes, sword fill, reticle, arena cursor, portal labels, swarm counter, sprite `w` |
| `--neon-green` | `#7dff5a` | `h1` fill; arena bullets; tunnel laser; swarm agents; sprite-tint base for link lines `rgba(125,255,90,.6)` |
| `--neon-pink` | `#ff2f92` | `h1` drop shadow only |
| `--hot-red` | `#ff2f55` | swarm rogue agents (also particle hue 350) |
| `--task-yellow` | `#ffd23a` | swarm task squares |
| `--skin` | `#ffc9a0` | sprite `s` |
| `--ink-deep` | `#12001f` | sprite outline `k`; sword outline; (near-black purple, not `#000`) |
| `--ink-outline` | `#000` | polygon and cube strokes, HUD/overlay text shadows |
| `--surface-hub-floor` | `rgba(8,0,24,.88)` | hub: bottom-half violet floor wash |
| `--surface-swarm` | `rgba(4,2,20,.55)` | swarm: full-screen indigo veil |
| `--surface-arena-a` | `rgba(30,20,60,.75)` | arena tile (dark) |
| `--surface-arena-b` | `rgba(60,45,100,.6)` | arena tile (light, checker) |
| `--surface-meadow-a` | `rgba(10,60,70,.72)` | blade meadow tile (dark) |
| `--surface-meadow-b` | `rgba(25,95,70,.55)` | blade meadow tile (light, checker) |

### 2.2 Procedural color recipes (HSL)

All HSL uses space-separated CSS Color 4 syntax. Hue is a free number (wraps at 360).

| Element | Recipe |
|---|---|
| Tunnel cube face | `hsl(hue 90% L)` with `L = 30 + d*12 + n*3` % (`hue` random per foe; `d` = sum of face-vertex depth, `n` = sorted face index 0–7) |
| Arena foe (square) | `hsl(hue 70% 50%)` |
| Sprite primary `a` | `hsl(hue 90% 62%)` (hero fixed `hue = 190`) |
| Sprite shade `b` | `hsl(hue+50 80% 38%)` |
| Particles (4×4 px) | `hsl(hue 100% 70%)` |
| Blade swing arc | `hsl(now 100% 70%)` (`now` in ms; hue advances 1000°/s) |
| Hub grid lines | `hsl(i*9 + now/20 100% 55%)`, `i = -20…20` step 2 (hue advances 50°/s) |
| Hub pillars | `hsl(260 + i*12 60% 14 + (i%3)*6%)` |
| Portal ellipses `k = 6…1` | `hsl(now/8 + k*55 + n*90 100% k%2 ? 58% : 10%)` |
| Meadow tile accents | `hsl(150 + q*120 + 40*sin(now/600 + x + y) 80% 55%)`, `q < 2` |
| Meadow bushes `k = 3…1` | `hsl(280 + i*30 + k*25 + now/30 80% 30 + (3-k)*14%)` |
| Shader palette | cosine palette, §5.2 step 13 |

### 2.3 Typography

| Role | Font | Weight / size | Shadow | Color |
|---|---|---|---|---|
| Page / HUD default | `"Courier New", monospace` | 16px, normal (L7); HUD bold (L9) | HUD `text-shadow: 2px 2px #000` | `#fff` |
| Title card `h1` | inherited Courier New | browser-default bold, `42px`, `margin: 0` (L11) | `4px 4px #ff2f92` (replaces the black shadow) | `#7dff5a` |
| Title card body `p` | inherited | 16px normal | `3px 3px #000` (from `#msg`) | `#fff` |
| In-canvas labels | `bold 12px monospace` (generic, not Courier) | bold 12px | none | `#fff`, `textAlign = center`, default baseline |

- Line height: normal (the `font:` shorthand resets it). No letter-spacing, no uppercase transform.
- Title card copy: `h1` "Synth tunnel"; `p` "Hold to walk, slide left or right to turn.<br>Low on the screen backs up."; `p` "Tap to start".

### 2.4 Spacing and layout (CSS px unless noted)

| Token | Value | Where |
|---|---|---|
| HUD inset top | `env(safe-area-inset-top, 0px) + 10px` | `#hud` (L9) |
| HUD inset sides | `14px` left and right | `#hud` (L9) |
| Title card padding | `24px` | `#msg` (L10) |
| Vertex snap grid | `3` game px (`Math.round(v/3)*3`) | `poly` (L75), cube vertices (L69) |
| Sprite pixel unit | `2` game px; sprite origin snapped to 2-px grid | `spr` (L101) |
| Arena tile | `30` game px | (L91) |
| Meadow tile | `24` game px | (L102) |
| Swarm counter inset | `12` game px from bottom, centered | (L131) |
| Touch aim lift | `70` CSS px (`clientY − 70`, then ÷ 2) | `point` (L61) |
| Walk stop dead-zone | `4` game px | `walk` (L74) |
| Viewport meta | `width=device-width, initial-scale=1, viewport-fit=cover` | L3 |

No radius tokens exist (no rounded corners anywhere). No border utility: borders exist only as strokes (§2.5).

### 2.5 Borders, strokes, surfaces

| Item | Surface / fill | Stroke |
|---|---|---|
| `poly()` n-gon (all modes) | `col` param | `#000`, `lineWidth 2`, fill then stroke (L75) |
| Tunnel cube face | `hsl(hue 90% L)` | `#000`, **lineWidth not set in `draw()`** → inherits whatever 2D state was last set (1, 2, or 3); see gaps doc quirk 1. |
| Tunnel laser | none (line) | `#7dff5a`, `lineWidth 3` (L147) |
| Tunnel reticle | none | `#fff`, `lineWidth 2`: circle r 9 + ticks x ±[5, 15] (L156) |
| Arena bullets | `#7dff5a`, 6×6 px rect centered | — |
| Sword | `#fff` quad, reach 26, guard half-width 3, base 9 | `#12001f`, `lineWidth 1` (L113) |
| Sword swing arc | none | `hsl(now 100% 70%)`, `lineWidth 9`, r 32 (L111) |
| Swarm link lines | none | `rgba(125,255,90,.6)`, `lineWidth 1`, drawn when agent distance < 34 (L123) |
| Hub grid lines | none | `lineWidth 1` (L80) |
| Sprites | 2×2 px cells | outline is baked into the bitmap as color `k` `#12001f`; no stroke call |
| HUD / overlay | none (text only) | no border, no panel background, no blur |
| CSS surfaces | page `#000`; canvas full-bleed; no CSS borders, radius, shadows (except text-shadow) | — |

Surfaces per mode:
- **Hub:** bottom half only, `rgba(8,0,24,.88)`; grid drawn as 21×2 lines over z ∈ [−20, 20] under a perspective camera (`f = min(W,H)*.8`; clip `z < .2`; `scr([x,z],h) = [W/2 + x/z*f, H/2 + h/z*f]`). Horizon = `H/2`. 14 pillars (filled triangles, no stroke: base `X ± 1.5u`, apex `Y + u − h`, `h = (3 + (i%4)*1.5)*u`) ring at angle `i*.449` rad, radius `19 + (i%3)*3`; 4 portals at `(x,z)`: tunnel `(-4, 8)`, arena `(4, 8)`, blade `(-2.5, 13)`, swarm `(2.5, 13)`; each portal is 6 stacked ellipses, k = 6→1, radii `(u*k*.14, u*k*.19)`, only portal `n = 0` (tunnel) wobbles by `sin(now/500 + k)*.3` rad; label at `Y − u*1.3` with ` ✓` when cleared; depth-sorted with pillars by camera z, skip `z < .3`.
- **Arena:** full checker of 30-px tiles; `(x+y) % 60 == 0` → arena-b (lighter), else arena-a (darker).
- **Blade:** full checker of 24-px tiles, `(x/24 + y/24) % 2` → meadow-a else meadow-b; accents for `q = ((x/24)*7 + (y/24)*13) % 5 < 2`; 5 bushes at `[.1,.2] [.88,.16] [.14,.8] [.85,.74] [.52,.1]` of `(W,H)` (stacked 3-gons/4-gons).
- **Swarm:** full-screen `rgba(4,2,20,.55)` veil over the feedback.
- **Tunnel:** no 2D surface; the shader is the backdrop.

---

## 3. Lighting and glow

There are **no CSS glows, blurs, box-shadows, filters, or blend modes**. "Glow" is produced in three ways:

1. **Shader ring bands** — `ring = pow(.5 + .5*sin(hk*2π − z*8), 12)`, added as `ring * vec3(1, .9, 1)` (warm near-white), on top of the palette pattern.
2. **Self-feedback trails** — every frame the previous composite is rotated, magnified, rippled and channel-rotated, then abs-difference blended with the new pattern, so bright shapes smear and echo.
3. **Hard-drop text shadows** — HUD `2px 2px #000`; title card `3px 3px #000`; `h1` is the only chromatic split: green `#7dff5a` with pink `4px 4px #ff2f92` offset behind it.

Supporting facts:
- Palette is full-saturation cosine (`0.5 + 0.5*cos(2π*…)`), then posterized to 8 hard levels.
- No gamma handling, no tone mapping, no dithering. Display of shader output is clamped to [0,1].
- Foreground fills are flat, mostly 70–100 % saturation (hub pillars 60 %); the soft look comes only from the feedback pass underneath, not from the 2D layer.

---

## 4. HUD framing

- **DOM structure** (L13–15): `canvas#bg`, `canvas#fg`, `div#hud > span#sc + span#hp`, `div#msg > h1 + p + p`.
- **HUD bar:** fixed, `left: 14px; right: 14px; top: safe-area + 10px`, flex row `space-between`, bold 16px Courier New, white, `text-shadow: 2px 2px #000`, `pointer-events: none`. No backdrop.
  - Left `#sc`: in hub → `note` once started (`"Pick a portal"`, `"Module unlocked"`, `"Signal lost"`), empty before start; in other modes → `` `Score ${score}/200` ``.
  - Right `#hp`: hub → empty; other modes → `'♥'.repeat(max(hp,0))` (start 3, max 3).
- **Title card `#msg`:** fixed full-screen flex column, centered, `text-align: center`, `padding: 24px`, `text-shadow: 3px 3px #000`, `pointer-events: none`. Hidden with inline `display: none` at the first `pointerdown` after start (L63). It is a DOM overlay, not canvas text.
- **In-canvas text:** `bold 12px monospace`, white, centered — hub portal labels at `(X, Y − u*1.3)` and swarm counter `` `Agents ${shots.length}  Rogue ${bad}/12` `` at `(W/2, H−12)`.
- **Reticle:** drawn only in `tunnel` mode, at `aim`, in `#fg` (so it is also captured by the feedback pass on the next frame).
- Start gate: first `pointerdown` unlocks audio, sets `on = true`, calls `go('hub')`, hides `#msg`. No button, no keyboard path.

---

## 5. WebGL feedback pass (exact)

### 5.1 Uniforms and setup (L24–58, L137–140)

| Uniform | Type | Value per frame |
|---|---|---|
| `r` | `vec2` | `(W, H)` half-res px |
| `m` | `vec2` | `(aim.x/W − .5, .5 − aim.y/H)` → range ±0.5, +y up |
| `z` | `float` | `z mod 100` |
| `s` | `float` | `spin mod 1` |
| `h` | `float` | `heat` (nominally 0–1; up to 1.6 in hub, see §7) |
| `P` | `sampler2D` (unit 0) | previous composite frame, `copyTexImage2D` RGB, Y not flipped |
| `S` | `sampler2D` (unit 1) | previous `#fg` canvas, RGBA, `UNPACK_FLIP_Y_WEBGL` |

- Geometry: one triangle `[-1,-1, 3,-1, -1,3]`, vertex shader `gl_Position = vec4(a, 0, 1)`.
- Mediump float precision.
- Texture params: `LINEAR` filter; **wrap is `CLAMP_TO_EDGE` on S and T** even though the code lists `MIRRORED_REPEAT`, because the ternary always picks `CLAMP_TO_EDGE` for non-filter params (L58).
- No `gl.clear` on `#bg`; every pixel is overwritten by the triangle.
- Output alpha is forced to 1.

### 5.2 Fragment shader, step by step (L25–50)

The shader uses `h` raw, with no clamp; the hub can push it to 1.6.

**Tunnel pattern**
1. `p = (fragCoord − .5*r) / min(r.x, r.y)` → aspect-fit coordinates on the short axis.
2. `p −= m * .15` → pointer parallax moves the tunnel center by up to ±0.075 units.
3. `d = length(p) + .001`; `a = atan(p.y, p.x) / 2π` (−.5…+.5); `k = .25/d + z`.
4. `a += s + k*(.06 + h*.2) + sin(k*2)*.08` → spiral twist that grows toward the center (`k = .25/d` rises as `d → 0`), plus whole-turn spin.
5. `a = abs(fract(a*3) − .5) / 3` → 3 periods folded with a mirror → **6 mirrored 60° wedges** (not a full kaleidoscope group).
6. `hk = .25 / (d * cos((a − .0833)*2π)) + z`; `v = hk*4`; `w = a*36`. (`a − .0833` centers the wedge; `cos` stays in [.866, 1], so no singularity.) This makes hexagonal cells in log-polar space.
7. `cell = fract(vec2(w, v)) − .5`.
8. `plasma = sin(w*2 + sin(v*3 + z*4)*2) + sin(v*5 − w + sin(w*3 − z*6)*(1 + h*3))` (range ≈ ±2).
9. `grid = smoothstep(.38, .5, max(|cell.x|, |cell.y|))` → square cell borders, outer 24 % band.
10. `ring = pow(.5 + .5*sin(hk*2π − z*8), 12)` → thin bright rings.
11. `orb = smoothstep(.06, 0, |length(cell) − .25 − .12*sin(v + z*5)|)` → ring/orb inside each cell.
12. `zone = step(0, sin(floor(v)*1.7))` → alternating rows by step.
13. `pal = .5 + .5*cos(2π*(vec3(0, .33, .67) + plasma*.22 + hk*.2 + h*.4))` → RGB phase offsets 0 / .33 / .67.
14. `c = pal * mix(smoothstep(.2, .9, |sin(plasma*4)|), orb + .15, zone)`.
15. `c += grid*(1 − pal) + ring*vec3(1, .9, 1)`.
16. `c = floor(clamp(c, 0, 1) * 7) / 7` → **8 posterize levels**.

**Self-feedback**
17. `uv = fragCoord / r`; `asp = vec2(r.x/r.y, 1)`; `o = .5 + m*.15`; `q = (uv − o) * asp`.
18. `t = .04 + h*.12 + sin(z*1.7)*.04` rad → base rotation 0.04 + up to 0.12 from heat + 0.04 sine.
19. `q = rot2(t) * q * (.93 − h*.04)` → sample-space scale .93 → .89 (screen magnification ≈ 1.075× → 1.124× per frame).
20. `q += .006*(1 + h*3) * vec2(sin(q.y*18 + z*9), cos(q.x*18 − z*7))` → ripple, amplitude .006 → .024.
21. `old = texture(P, q/asp + o).rgb`.
22. `old = mix(old, old.brg, .18 + h*.3)` → channel rotation B→R, R→G, G→B; fed back each frame.
23. `col = mix(old, abs(c * smoothstep(0, .3, d) − old), .3 + h*.2)` → the tunnel pattern fades in from the center over radius 0.3, then abs-difference blend.
24. `col = clamp((col − .5)*1.12 + .5, 0, 1)` → contrast 1.12 about mid-gray.
25. `sp = texture(S, uv)`; out `= mix(col, sp.rgb, sp.a)` with alpha 1 → previous 2D layer over the result in straight alpha.

### 5.3 Per-frame driver values (L134–136)

```
dt      = min((now − last)/1000, .05)                 // 50 ms clamp
heat   += (target − heat) * dt * 3                    // exponential approach, rate 3/s
target  = hub ? Object.keys(won).length * .4          // 0 → 1.6 with 4 modes (exceeds 1)
               : min(combo / 15, 1)                   // gameplay modes
z       += dt * (.35 + heat * .6)                     // drift speed .35 → .95/s (hub max 1.31/s)
spin    += dt * (.02 + heat * .18)                    // spin speed .02 → .20/s
```

`z` is passed as `z % 100`, `spin` as `spin % 1`.

### 5.4 Heat coupling table (every place `h` enters)

| # | Expression | at h=0 | at h=1 | at hub max h=1.6 |
|---|---|---|---|---|
| 1 | twist `k*(.06 + .2h)` | .06 | .26 | .38 |
| 2 | plasma inner `*(1 + 3h)` | 1 | 4 | 5.8 |
| 3 | palette phase `+.4h` turns | 0 | .4 | .64 |
| 4 | feedback rotation `t` rad | .04 ± .04 | .16 ± .04 | .232 ± .04 |
| 5 | feedback sample scale | .93 | .89 | .866 |
| 6 | ripple amplitude | .006 | .024 | .0348 |
| 7 | channel-rotate mix | .18 | .48 | .66 |
| 8 | difference-blend mix | .30 | .50 | .62 |
| — | drift speed `z` /s (`.35 + .6h`) | .35 | .95 | 1.31 |
| — | spin speed `s` /s (`.02 + .18h`) | .02 | .20 | .308 |

---

## 6. 2D render layer

Common primitives:
- `poly(x, y, r, n, a, col)`: regular n-gon, angle `a`, radius `r` game px, every vertex snapped to the 3-px grid; fill `col`, stroke `#000` 2 px (L75).
- `spr(map, x, y, hue, flip)`: pixel map of `n` columns × rows; each cell is a 2×2 px rect; top-left at `(round(x/2)*2 − n, round(y/2)*2 − rows)`; characters `.` skip, `k #12001f`, `w #fff`, `s #ffc9a0`, `a hsl(hue 90% 62%)`, `b hsl(hue+50 80% 38%)` (L101). Maps: `HERO` 11×13 (22×26 px), `SLIME` 11×11, `BAT` 11×9 (L98–100).
- Particles `bits`: 4×4 px rects, `hsl(hue 100% 70%)`, velocity random in ±100 (tunnel, 14 spawned) or ±80 (arena 10 / blade 10 / swarm 8), life .5 s (blade .6 s), no drag.
- Projection for tunnel foes: `s = min(W,H)`, `k = 1/d`, `x = W/2 + f.x*s*k*.5`, `y = H/2 + f.y*s*k*.5`, `r = s*.09*k` (L67).
- Cube (tunnel foe): 8 cube-corner vertices and 8 triangular faces (two 4-triangle fans, one per z side; there are no side quads); spin angle `f.a` advances `2.5 rad/s`; vertex transform `X = x*c − q*n; Z = x*n + q*c; Y = y*c − Z*n; D = y*n + Z*c`; screen `(round((px + X*r)/3)*3, round((py + Y*r)/3)*3)`; faces painter-sorted by sum of vertex `D` ascending; fill `hsl(foeHue 90% 30 + d*12 + n*3 %)`, stroke `#000` width 2 (L66–70, 145).
- Tunnel aim: crossroads circle + ticks listed in §2.5, drawn last.
- Arena: player triangle `r 11`, `#fff`, angle −1.57 (L96); shots 6×6 `#7dff5a`; foes squares `r 12`, `hsl(hue 70% 50%)`, rotation `now/300` rad (L94–95).
- Blade: hero `HERO` at `(P.x, P.y + 13 − (firing ? floor(now/120)%2*2 : 0))`, hue 190, flip `cos(f) < 0` (L112); foes `SLIME` if `hue < 180` else `BAT` at `(m.x, m.y + 11 − hop*7)` with `hop = |sin(now/180 + m.p)|`, flip `hop > .5` (L110); sword shown while `cool ≤ .15` (L113); swing arc while `cool > .15`, from `f − 1.4` to `f − 1.4 + (.35 − cool)*14` rad (L111).
- Swarm: veil; agents green triangles `r 6`, angle `atan2(vy, vx)` (L125); tasks yellow squares `r 6` (L126); rogue red triangles `r 9`, rotation `now/150` (L129); player white octagon `r 13`, rotation `now/900` (L130); links < 34 px (L123); counter text (L131).
- Hub: grid, pillars, portals, labels per §2.5 and §2.2.

Draw order in `loop` (L141–157): clear `#fg` → active mode draws its surface and entities → tunnel foes (always iterated, empty outside tunnel) → particles → reticle (tunnel only) → DOM HUD text. The DOM HUD is above both canvases.

---

## 7. Animation and easing

There are **no CSS transitions, no CSS keyframes, no `cubic-bezier`, no `steps()`**. All motion is integrated per animation frame from `dt` (clamped to 50 ms). The only easing-like curve in the whole program is one exponential approach.

| Curve | Formula | Character |
|---|---|---|
| Heat fade (only eased value) | `heat += (target − heat) * dt * 3` | Exponential approach; time constant 1/3 s (63 % of the gap closed in ~0.33 s, 95 % in ~1.0 s). Explicit Euler (frame-rate dependent); the per-frame factor is `3*dt` (≈ 5 % at 60 fps, ≈ 10 % at 30 fps). |
| Tunnel drift | `z += dt * (.35 + .6*heat)` | linear |
| Tunnel spin | `spin += dt * (.02 + .18*heat)` | linear |
| Tunnel foe spin | `f.a += dt * 2.5` | linear, 2.5 rad/s |
| Walk (arena/blade/swarm) | `min(110*dt, dist)` toward aim, dead-zone 4 px | linear, 110 px/s; stops once within 4 px of aim (can stop up to 4 px short) |
| Hub walk | `P.x += sin(a)*3*dir*dt; P.z += cos(a)*3*dir*dt` | linear, 3 world units/s; turn `P.a += t*2*dt` rad/s, dead-zone `|t| ≤ .12`, back up when `aim.y > .78H` |
| Walk/run sprite bob | `floor(now/120) % 2 * 2` px (hero, while firing) | 2-frame step, 120 ms per frame |
| Hop (slime/bat) | `hop = |sin(now/180 + m.p)|`; speed × `hop`; y offset `11 − 7*hop`; flip when `hop > .5` | sine angular rate 1/180 rad/ms (≈5.56 rad/s), period ≈1.13 s; 2-frame flip |
| Blade swing | cooldown `.35 s` linear; arc angle `f − 1.4 + (.35 − cool)*14`; arc visible while `cool > .15` | linear sweep of 2.8 rad in 0.2 s |
| Portal wobble (tunnel portal only) | rotation `sin(now/500 + k) * .3` rad | sine angular rate 1/500 rad/ms (≈2 rad/s), period ≈3.14 s |
| Meadow accents | hue `+ 40*sin(now/600 + x + y)` | sine angular rate 1/600 rad/ms (≈1.67 rad/s), period ≈3.77 s |
| Colour cycling | grid hue `+ now/20`, portals hue `+ now/8 + k*55 + n*90`, arc hue `now`, bushes `+ now/30`, square spin `now/300`, etc. | linear in ms (`now` is ms) |
| Particles | position += velocity·dt; life −= dt (no gravity, no drag) | linear |
| Enemy approach (linear) | arena 45 px/s; blade 55·hop px/s; swarm rogue 38 px/s; swarm agent cap 85 px/s; tunnel `d −= dt*(1.1 + 1.4*ramp)` | linear |
| Timed ramps | tunnel `ramp = min((now − t0)/90000, 1)`, spawn `1.2 − .75*ramp` s; arena spawn `max(.35, 1 − elapsed/60000)` s; blade spawn `max(.45, 1.1 − elapsed/60000)` s; swarm spawn `.7` s | linear in elapsed ms |
| Cooldowns | tunnel fire `.16` s; arena fire `.22` s; blade swing `.35` s; arena bullet life 1 s; particles .5/.6 s | linear countdown |
| Start lockout | `performance.now() − overAt > 700` ms (`overAt` is never updated — see gaps doc) | constant gate |

Audio (not visual, listed for completeness): `beep(freq, dur, type)` uses `exponentialRampToValueAtTime(40, now + dur)` on pitch and `.08 → .001` on gain (L60). Types used: `square`, `sawtooth`, `triangle`, `sine`. Starting `freq`: 120, 160, 200 + 30·combo, 500, 500 + 3·score, 600, 700, 900.

---

## 8. Reusable token sheet (copy-paste)

```css
:root {
  /* color — fixed */
  --bg-page: #000;
  --ink-fg: #fff;
  --ink-outline: #000;
  --ink-deep: #12001f;
  --neon-green: #7dff5a;
  --neon-pink: #ff2f92;
  --hot-red: #ff2f55;
  --task-yellow: #ffd23a;
  --skin: #ffc9a0;

  /* surfaces */
  --surface-hub-floor: rgba(8, 0, 24, .88);
  --surface-swarm: rgba(4, 2, 20, .55);
  --surface-arena-a: rgba(30, 20, 60, .75);
  --surface-arena-b: rgba(60, 45, 100, .6);
  --surface-meadow-a: rgba(10, 60, 70, .72);
  --surface-meadow-b: rgba(25, 95, 70, .55);

  /* type */
  --font-ui: 16px "Courier New", monospace;
  --font-canvas: bold 12px monospace;
  --size-h1: 42px;
  --size-hud: 16px;
  --size-canvas: 12px;

  /* spacing / framing */
  --hud-top-gap: 10px;
  --hud-side: 14px;
  --msg-pad: 24px;
  --tile-arena: 30px;   /* game px (half-res) */
  --tile-meadow: 24px;  /* game px */
  --snap: 3px;          /* game px */
  --sprite-px: 2px;     /* game px */

  /* shadows (hard, no blur) */
  --shadow-hud: 2px 2px #000;
  --shadow-msg: 3px 3px #000;
  --shadow-h1: 4px 4px #ff2f92;

  /* motion */
  --heat-rate: 3;       /* 1/s exponential approach */
  --dt-clamp: .05;      /* s */
  --walk-speed: 110px;  /* game px / s */
}
```

Shader constants to keep in one module (canonical list; §5 gives the formulas): palette phases `(0, .33, .67)`; palette gain `.22` (plasma), `.2` (hk), `.4` (heat); posterize levels `8`; contrast `1.12`; center fade radius `.3`; tunnel radial `.25/d`, twist rate `.06/.2`, wave `sin(k*2)*.08`, fold count `3`, wedge offset `.0833`, cell scales `w = a*36`, `v = hk*4`; ring power `12`, ring frequency `8`, ring tint `(1, .9, 1)`; orb radius `.25`, orb wobble `.12`, orb width `.06`; grid smoothstep `.38 → .5`; parallax `.15`; feedback rotation `.04/.12/.04`, scale `.93/.04`, ripple `.006`, ripple freq `18`, ripple drift `9/7`; channel mix `.18/.3`; difference mix `.3/.2`; drift `.35/.6`; spin `.02/.18`.
