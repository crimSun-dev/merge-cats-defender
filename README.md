# Merge Cats Defender 🐾

A lane-based tower-defense game (Plants-vs-Zombies style) built with **Phaser 4** and
**plain vanilla JavaScript** — **no build step, no bundler, no TypeScript**. Phaser is
bundled locally and everything loads through classic `<script>` tags in `index.html`.

Deploy a squad of cartoon cats across five lanes to stop waves of invaders from reaching
your base, across a 5-stage campaign with boss milestones, unit unlocks, and an in-battle
coin economy.

## How to run

This project uses **no build step**. Serve the folder as static files:

```bash
npx serve .            # recommended — multi-threaded, handles all requests
# or
npx http-server .
```

Then open the served URL (e.g. `http://localhost:3000`).

> **Note:** prefer `npx serve`. Python's `python -m http.server` is **single-threaded**
> and can stall partway through loading (the loading bar sits near 100% forever) because
> it can't keep up with the browser's parallel keep-alive requests. If you must use
> Python, use a threaded server:
> `python -c "from http.server import HTTPServer,SimpleHTTPRequestHandler; from socketserver import ThreadingMixIn;`
> `T=type('T',(ThreadingMixIn,HTTPServer),{}); T(('',8000),SimpleHTTPRequestHandler).serve_forever()"`
>
> Opening `index.html` directly via `file://` will **not** work — browsers block asset
> loading over `file://` (CORS). Always use a local server.

## Stack

| Piece          | This project uses                                     |
| -------------- | ----------------------------------------------------- |
| Engine         | Phaser 4 (bundled UMD build at `src/lib/phaser.js`)   |
| Language       | Plain JS (not TypeScript)                              |
| Bundler        | None — no Vite, webpack, or Parcel                     |
| Module system  | Classic `<script>` tags, loaded in dependency order   |
| Build step     | None — edit a file, refresh the browser               |

## Architecture (4-Layer under `src/`)

```
src/
├── lib/phaser.js            # Bundled engine (no npm import)
├── ASSETS/                  # Pre-sliced sprite frames + UI + areas + frames.json
├── Data/                    # Config, Units, Enemies, Waves  (pure data)
├── Core/                    # Save (localStorage), Audio (WebAudio SFX), Display (scale/safe-rect)
├── Rendering/               # Assets (loader + animation registration + texture-limit guard)
├── Interface/
│   ├── UIKit.js             # Buttons, labels, helpers
│   ├── SettingsPanel.js     # Shared settings modal (audio, vibration, display mode)
│   ├── Entities/            # Unit, Enemy, Projectile classes
│   └── Scenes/              # Boot, Preload, Landing, LevelMap, SquadSelect, Battle
└── main.js                  # Phaser.Game bootstrap (applies persisted display mode)

tools/                       # Zero-dependency asset toolchain (Node built-ins only)
├── png.js                   # Minimal PNG codec (built-in zlib)
├── repack-sheets.js         # Repack oversized strips into mobile-safe grids
├── validate-sheets.js       # Texture-budget + frame-geometry validator
└── test/                    # Unit tests (save migration, viewport, death-FX)
```

## Gameplay features

- **Five-lane battlefield** registered to the CraftPix area art: **15 tower positions**
  (3 columns × 5 rows behind the fortified wall — two painted-slot columns plus the
  cardboard-box stack) hold ranged cats, and **5 frontline positions** (one per lane,
  in front of the wall) hold melee/defensive blockers.
- **17 deployable units, each a distinct sidegrade** — 15 ranged cats with individual
  identities (single-target, pierce, splash, armor-shredders, snipers, nukes), plus the
  Cat Guardian frontline shield and the Cat Boxing frontline brawler. Balance is
  data-driven; see the change artifacts' `BALANCE.csv` / `BALANCE.md`. Reusable combat
  fields include damage, cadence, pierce, splash, and **armorPierce**. Ranged shots
  originate from each cat's visible muzzle via a data-driven offset.
- **Drag-to-trash disposal** — drag any deployed defender onto the trash bin painted into
  the map to remove it (no refund); invalid drops safely restore it.
- **Frontline defense** — Boxing and the Guardian visibly block a lane in front of the
  wall; enemies stop and fight the blocker, then resume toward the wall once it falls.
- **Embedded wall health gauge** — base health is a bottom-anchored vertical fill inside
  the wall art (no separate top HP bar).
- **15 enemies** — 8 regular walkers (scout, brute, swarm, armored…) and 7 bosses.
- **5-stage campaign**, in-battle economy (coin drip + bounties + no-refund sinks), squad
  select, unit unlocks on stage clears, dual currency, all saved to `localStorage`.
- **Juice** — muzzle flash, explosions, screen shake, hit flashes, floating bounty text,
  and mute-aware WebAudio blips (the asset pack ships no audio).

## Display modes & mobile presentation

The game renders a fixed **1280 × 720** logical view; display scaling is an explicit,
persisted player choice (in **Settings**, reachable from the landing screen and the battle
pause overlay), owned by `src/Core/Display.js` (`PD.Display`):

- **Fit Entire Game** (`Phaser.Scale.FIT`, default) — the whole board stays visible and
  centered; non-16:9 viewports get proportional letterbox bars. Compatibility default for
  existing saves and any unknown stored value.
- **Fill Screen** (`Phaser.Scale.ENVELOP`) — proportional cover with no distortion; only
  decorative background is cropped. Critical HUD/menu controls are anchored to the computed
  **safe rectangle** (`PD.Display.safeRect()`), which also respects device safe-area insets
  (notches/rounded corners) via `viewport-fit=cover`.

Both modes preserve source aspect ratio — the canvas is never stretched. Render
resolution/quality is intentionally **not** exposed (no measurable benefit; see the change's
`findings.md`). Viewport/orientation changes are debounced into a single layout update, and
scene subscriptions auto-clean on shutdown, so nothing accumulates across scene restarts.

**Portrait battles:** a lane-defense battle needs landscape. When a battle viewport becomes
too narrow (aspect < 1.0), a full-viewport rotate-device guard appears, pauses the
simulation while preserving all battle state, and still exposes Settings and Quit. Landscape
return resumes automatically unless you had paused manually.

## Assets & mobile texture budget

Art is from the CraftPix *Cartoon Cat Defense* kit
(`craftpix-net-397030-free-cartoon-cat-defense-game-asset-kit`). The long PNG frame
sequences were sub-sampled and packed into per-animation spritesheets in `src/ASSETS/`
with a `sheets.json` manifest (key → frame size + count) that the loader reads to build
all animations, keeping the game to ~100 HTTP requests.

**Texture budget:** every shipped spritesheet is kept within **4096 px** on each axis so it
loads on common mobile WebGL renderers; the death **explosion** targets a stricter **2048 px**
ceiling. Originally several sheets were single horizontal strips that blew past these limits
(the 10240 × 512 explosion strip rendered as black boxes on mobile). They are repacked, in
source frame order, into compact grids — the explosion into ordered **multipart** textures
(`explosion_fx` + `explosion_fx_b`) concatenated back into the one `explosion_fx` animation.
At preload the loader compares each texture against the live renderer's
`MAX_TEXTURE_SIZE` and, if a part is unsupported, skips it and plays a small **transparent
procedural burst** instead — death, rewards, audio, and wave progression never depend on the
effect. Pooled effects fully reset (animation/frame/transform/alpha/tint/flip/depth and
completion listener) before every reuse, so a reused object can't inherit a prior effect.

### Asset toolchain (zero-dependency, Node built-ins only)

```bash
node tools/validate-sheets.js   # verify every sheet vs the 4096/2048 budgets + frame geometry
node tools/repack-sheets.js     # (re)generate mobile-safe grids from oversized strips
node tools/test/run.js          # unit tests: save migration, viewport math, death-FX pooling
```

`tools/png.js` is a minimal built-in-`zlib` PNG codec so the asset pipeline needs no npm
package. Original oversized strips are preserved under `tools/_orig_backup/` (outside the
load path) for comparison. Physical-device QA steps are tracked in the change's
`qa-matrix.md`.

## Controls

- Tap a cat card in the dock, then tap a **tower** box (ranged cats) or a **frontline**
  slot (Boxing/Guardian) to deploy it; type-mismatched or occupied slots are rejected.
- **Drag** a deployed cat onto the **trash bin painted into the map** to remove it (no refund).
- **ESC** or the **II** button pauses.
- Stop every wave before enemies breach the wall. Bosses need focused, armor-piercing fire.
