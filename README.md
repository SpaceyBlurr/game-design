# Game Design

Game design projects and experiments.

## Game 1 - Synth Tunnel

A modular remake of `synth-tunnel-shooter (1).html` with PS1-style low-poly shapes and video-feedback visuals. It has five portals: Tunnel, Arena, Blade, Swarm, and Pulse, a four-lane rhythm runway.

### Play

The game uses ES modules, so it needs a local web server.

On macOS, double-click `Game 1/play.command`. It serves the game on a random local port and opens the browser.

On other systems, run this from the `Game 1` folder:

    python3 -m http.server 8000

Then open http://127.0.0.1:8000/ in a browser.

### Docs

- `Game 1/aesthetics.md` - original design note.
- `Game 1/docs/visual-system.md` - extracted visual system spec.
- `Game 1/docs/aesthetic-gaps.md` - gaps and design decisions.
- `Game 1/docs/pulse-portal.md` - Pulse rhythm portal design.
- `Game 1/synth-tunnel-shooter (1).html` - untouched single-file reference.
