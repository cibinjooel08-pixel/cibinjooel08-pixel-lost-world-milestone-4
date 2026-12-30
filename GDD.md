# LOST WORLD – GAME DESIGN DOCUMENT

## 1. Game Information
- **Game Name:** LOST WORLD
- **Genre:** 2D Adventure Platformer
- **Platform:** Web Browser (Desktop, Laptop, Tablet, Mobile / GitHub Pages)
- **Technology:** HTML5, CSS3, Vanilla JavaScript, HTML5 Canvas API, Web Audio API
- **Current Milestone:** Milestone 4 (Game Feel, Audio, Accessibility & Playtesting)
- **Target Audience:** Players aged 10+

## 2. Game Concept & Objective
An explorer traverses an ancient five-zone jungle sanctuary, climbs weathered temple ladders, avoids glowing thorn spikes, collects **3 magical crystals**, and awakens the ancient exit portal to escape.

## 3. Visual Assets & Environment
- **`assets/explorer-sprites.webp`**: Sprite sheet powering *Idle, Walk, Run, Jump, Fall, Crouch, Climb, Hurt,* and *Death* animations (excluding the large portrait and embedded text labels).
- **`assets/jungle-background.webp`**: Multi-layer parallax sky/citadel (`0.14×`), mid-ground ruins & waterfalls (`0.36×`), and corner canopy silhouettes with edge-blended mirroring.
- **`assets/crystal-assets.webp`**: Collectible *Azure, Amethyst,* and *Sunburst* floating gems plus decorative crystal clusters and shard outcrops.

## 4. Gameplay Feedback & Game Feel
- **Jump & Landing**: Takeoff dust puffs, smooth launch → apex → fall pose transitions, velocity-scaled landing dust clouds, and brief landing crouch squash (`0.10 s`).
- **Crystal Collection**: Gentle idle bob/tilt, pulsing halo, orbiting motes, and a `0.36 s` spin-bloom-dissolve disappearance animation paired with expanding shockwave ring, spark burst, `+250` popup, subtle colored screen-edge flash, and gentle micro-shake.
- **Waystone & Portal**: Activating the Waystone triggers a mint-emerald ring, burst, `+100` popup, and screen flash. Collecting all 3 crystals awakens the Exit Portal vortex and beacon beam.
- **Damage & Death**: Spike impact applies knockback, hurt pose, invulnerability blink, red screen-edge flash, subtle shake, and `-1 HP` feedback. Lethal damage settles the explorer onto the stone ground to play the Death sequence before transitioning to Game Over.
- **UI Transitions**: Tactile button hover/press response, animated Victory pop-in with glowing high-score badge, and calm Game Over drop-in transition.

## 5. Physics & Extended 5-Zone Level (`4000 × 540` World)
- Delta-time simulation (`requestAnimationFrame`) with ground/air acceleration and deceleration, sprint (`Shift`), crouch (`S`/`↓`), coyote time (`0.11 s`), jump buffering (`0.12 s`), variable jump height, swept landing collisions, solid side collisions, and centered smooth camera-follow (`VIEW_W × 0.48` with gentle directional look-ahead).
- **Zones (with subtle transition banner):**
  1. **Jungle Entrance (`0–760`)**: Safe starting courtyard, arch, banner, torches, and intro jump.
  2. **Ancient Ruins (`760–1480`)**: Ruins encounter with *Moss Beetle* (`+150`) and *Jungle Sprout Slime* (`+150`).
  3. **Crystal Valley (`1480–2400`)**: **Checkpoint #1** (`+100`), Ladder #1, **Azure Sky Crystal** (`+250`), *Amber Ruin Beetle* (`+175`), Ladder #2, and **Amethyst Ruin Crystal** (`+250`).
  4. **Dangerous Bridge (`2400–3480`)**: Stepping pillar, sagging rope bridge with *Vine Bridge Slime* (`+175`), **Checkpoint #2** (`+100`) & spike trap, and carved stone arch bridge with fast *Crimson Temple Beetle* (`+200`).
  5. **Final Portal (`3480–4000`)**: Ladder #3, **Sunburst Temple Crystal** (`+250`), red crystal outcrops, and reactive Exit Portal.

## 5.1 Enemy System & Checkpoint Rules
- **Creatures**: Handcrafted Canvas-drawn *Jungle Ruin Beetles* (moss, amber, crimson) and *Jungle Sprout Slimes* (teal, emerald) with animated legs/hop-squish cycles, blinking eyes, contact shadows, and edge-clamped patrol bounds.
- **Interaction**: Falling onto an enemy stomps and defeats it (squash-fade animation, particle burst, `enemyDefeat` audio, upward bounce, once-only score via `scoredEnemyIds`). Side/underside contact deals 1 heart of damage with knockback, hurt animation, red edge flash, and `1.4 s` invulnerability.
- **Checkpoints**: Activating either Waystone saves respawn position and grants `+100` once. On Game Over with an active checkpoint, **FROM CHECKPOINT** respawns with 3 hearts, resets enemies (no duplicate points), and preserves collected crystals, activated checkpoints, and earned score. **RESTART LEVEL** starts fresh from Zone 1 while preserving `localStorage` high score and settings.

## 5.2 Hidden Exploration, Interactive Bushes, Crouch & Stealth
- **4 Hiding Styles**:
  1. **Large Jungle Bush**: *Azure Sky Crystal* concealed behind a white-blossom bush on `P6` (`1965, 230`) with peeking cyan sparkles.
  2. **Ancient Stone Ruins**: *Amethyst Ruin Crystal* behind a cracked mossy stone facade on `P7b` (`2235, 186`) glowing faintly through the crack.
  3. **Dense Platform Vegetation**: *Sunburst Temple Crystal* hidden in golden ferns on `P13` (`3612, 242`) with warm rising motes.
  4. **Low-Height Secret Passages**: Two optional secret relics (`+300` each) inside `48 px`-clearance stone vaults behind hibiscus/purple bushes (`P2` at `958, 416` and `P4` at `1672, 396`), marked with glowing downward crouch-arrow clues.
- **Functional Crouch (`S` / `↓`)**: Hitbox shrinks from `62 px` to `38 px` with `feetY` locked; crouch-walk moves at `112 px/s` using `crouch[0..2]` sprite frames (`1 ↔ 2` while crawling); `canStandUp()` prevents standing inside low ceilings so the player never clips or gets stuck.
- **Interactive Foliage**: 10 bushes and 8 background trees across all 5 zones. Bushes sit in front of hidden crystals/player, sway on entry with spring damping, emit rustling leaf particles, play `bushRustle`, and fade translucent when entered/approached.
- **Enemy Stealth AI**: Enemies patrol (`patrol`), fill a `?` suspicion meter when the player enters their directional sight cone, transition to `!` `investigate` toward `lastSeenX` (clamped inside platform bounds), and return to `patrol` when the player slips away. Crouching inside a bush marks the player `HIDDEN` and cuts detection range to `0.22×`.

## 6. Sound Design (`AudioManager`)
- Dedicated `AudioManager` module inside `game.js` supporting optional assets under `assets/audio/`:
  - `jungle-ambient.mp3` (looping background ambience)
  - `player-jump.wav`
  - `player-land.wav`
  - `crystal-collect.wav`
  - `button-click.wav`
  - `enemy-defeat.wav`
  - `bush-rustle.wav`
  - `enemy-alert.wav`
  - `level-complete.wav`
  - `game-over.wav`
- **Resilience & Controls**:
  - Graceful synthesized Web Audio API fallback for every SFX and subtle procedural jungle wind/chime ambience when files are missing.
  - Per-sound cooldowns and voice concurrency caps prevent rapid repeats and excessive overlap.
  - Respects browser autoplay restrictions (unlocks on first user gesture).
  - Automatically pauses background ambience when paused or tab is hidden, and resumes cleanly when returning.
  - Real-time independent **Master**, **Music & Ambience**, and **Sound Effects** volume sliders plus **Mute / Unmute**, persisted in `localStorage`.

## 7. Accessibility & Reduced Motion
- **Keyboard Accessibility**: Full `Tab` / `Enter` / `Space` / `Esc` menu navigation; high-contrast gold `:focus-visible` outlines; gameplay shortcuts do not hijack focused sliders or buttons (`P` still toggles Pause except in text inputs).
- **Screen Reader Support**: Semantic landmarks, live `aria-label` updates for hearts and crystal counter, `aria-expanded` / `aria-pressed` / `aria-valuetext` states, and `#sr-announcer` live announcements.
- **Reduced Motion**: Honors system `prefers-reduced-motion` and provides a persisted **Reduced Motion** override in Settings and Pause. Disables screen shake, edge flashes, drifting leaves/fireflies, UI bounces, and excessive particles while preserving core movement and feedback.
- **Automatic PC & Mobile Responsive Controls**: `DeviceManager` automatically switches between `device-pc` (keyboard controls only, desktop 16:9 layout) and `device-mobile` (Android/iOS/iPadOS detection, orientation-aware responsive 16:9 viewport with safe-area insets, non-blocking portrait rotate hint, and transparent floating corner touch controls in landscape / below-canvas controls in portrait). Keyboard (`keyboardKeys`) and multi-touch (`touchKeys` with thumb-slide Left↔Right D-pad) states are tracked independently with zero conflicts or stuck inputs. Mobile optimizations include `alpha: false` Canvas context, cached gradients, skipped `shadowBlur` on sparks, tuned ambient density, and iOS Safari `interrupted` audio/app-switch recovery.

## 8. Scoring, States & Persistence
- **Scoring**: Main crystals (`+250` each = `750`), Secret relics (`+300` each = `600`), Enemies (`+150` to `+200` each = `850`, once-only via `scoredEnemyIds`), Checkpoints (`+100` each = `200`, once-only), Clear (`+500`), Speed bonus (up to `+480`), Hearts bonus (`+100` each).
- **Single State Machine (`gameState`)**: `menu`, `playing`, `paused`, `won`, `lost`.
- **Saved to `localStorage` (`lost_world_save_v1`)**: `highScore`, `bestTime`, `completions`, and `settings` (`muted`, `masterVolume`, `musicVolume`, `sfxVolume`, `reducedMotion`, `touchMode`). Backward-compatible with Milestone 3's `soundEnabled` flag.

## 9. Controls
| Key | Action |
|-----|--------|
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |
| `Space` / `W` / `↑` | Jump |
| `Shift` + Move | Run Faster |
| `S` / `↓` | Crouch / Climb Down |
| `W` / `↑` (on ladder) | Climb Up |
| `P` / `Esc` | Pause / Resume (or close menu panels) |

## 10. Playtesting Plan
Structured blank testing template maintained in **`PLAYTEST.md`** for collecting feedback from at least 3 real players across device types, difficulty balance, controls, audio clarity, visual clarity, and accessibility. No playtest results are fabricated.
