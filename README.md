# LOST WORLD

## Project Description
**LOST WORLD** is a 2D Jungle Ruins Adventure Platformer built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and the **HTML5 Canvas API**. It requires no frameworks, no external CDNs, and no build step, and works directly on **GitHub Pages** using relative asset paths.

## Game Objective
Explore the **5-zone ancient jungle ruins** (`4000×540` world), stomp patrolling jungle creatures, avoid glowing spike traps (3 hearts), activate Waystone checkpoints, collect all **3 magical crystals** (Azure, Amethyst, and Sunburst), and step through the awakened exit portal.

## Key Features
- **Full Sprite-Sheet Character Animation**: Individual frames from `assets/explorer-sprites.webp` for *Idle, Walk, Run, Jump, Fall, Crouch, Climb, Hurt,* and *Death* with priority-based transitions, horizontal flipping, and boot-to-platform alignment.
- **Multi-Layer Parallax Jungle Environment**: Built from `assets/jungle-background.webp` with mirrored seamless scrolling, warm god-rays, drifting mist, swaying vines, flickering torches, falling leaves, fireflies, and foreground canopy silhouettes.
- **Visual Game Feel & Feedback**:
  - Jump launch and velocity-scaled landing dust puffs plus landing squash pose.
  - Crystal glow, gentle bob/tilt, smooth collection spin-and-dissolve animation, shockwave ring, color-matched spark burst, `+250` floating text, and subtle edge flash.
  - Damage knockback, hurt pose, invulnerability blink, red edge flash, and subtle screen shake.
  - Animated button hover/press feedback and smooth Victory / Game Over overlay transitions.
- **Expanded 5-Zone Adventure Level (`4000×540` World)**:
  1. **Zone 1 – Jungle Entrance**: Safe intro platforms, archway, banner, and torches.
  2. **Zone 2 – Ancient Ruins**: First patrolling enemy encounters (*Moss Beetle* and *Jungle Sprout Slime*).
  3. **Zone 3 – Crystal Valley**: Checkpoint #1, ladders, *Amber Ruin Beetle*, **Azure Sky Crystal**, and **Amethyst Ruin Crystal**.
  4. **Zone 4 – Dangerous Bridge**: Long rope bridge, carved stone arch bridge, Checkpoint #2, spikes, *Vine Bridge Slime*, and fast *Crimson Temple Beetle*.
  5. **Zone 5 – Final Portal**: Ladder balcony, **Sunburst Temple Crystal**, red crystal sanctuary, and reactive Exit Portal.
- **Jungle Creature Enemy System**: 5 Canvas-drawn patrolling enemies (3 horned ruin beetles + 2 sprouting jelly slimes) strictly bounded inside their platforms with animated legs/squish-hop cycles, blinking eyes, stomp-from-above defeat animations + particle bursts + bounce physics, and forgiving side-contact player damage (3 hearts, knockback, invulnerability).
- **Hidden Crystal Exploration & Interactive Bushes**: The 3 main crystals are concealed behind different environmental layers (a white-blossom bush, a cracked stone ruin facade, and dense golden ferns) with subtle glow/sparkle clues that reveal smoothly as you approach or enter. Interactive foliage sways with spring physics, sheds rustling leaf particles, plays a soft rustle sound, and turns semi-translucent so players and hidden gems stay readable.
- **Functional Crouch, Secret Passages & Stealth**: Holding `S`/`↓` reduces the explorer's collision height from `62 px` to `38 px` (feet pinned identically to the ground), slows movement to `112 px/s`, animates a low crouch-walk cycle from the sprite sheet, and prevents standing up inside solid low ceilings (`48 px` clearance). Two crouch-only **secret ruin passages** conceal optional bonus relics (`+300` each).
- **Enemy Stealth Detection**: Patrolling creatures have directional sight cones (`patrol` → `?` suspicion meter → `!` investigate last seen position → back to `patrol`). Running speeds up detection; crouching lowers it; crouching inside a bush displays **`HIDDEN`** and strongly cuts detection range.
- **Checkpoints & Fair Respawn**: Two Waystone checkpoints (`+100` each once only). On Game Over after reaching a checkpoint, choose **FROM CHECKPOINT** (full 3 hearts, preserves collected crystals, secret relics, activated checkpoints, and score; resets enemies without allowing duplicate score) or **RESTART LEVEL** (fresh run preserving saved `localStorage` high score and settings).
- **Audio Manager with Graceful Fallback**: Uses files in `assets/audio/` automatically when present, with synthesized Web Audio API sound effects and ambient jungle breeze fallback if any audio file is unavailable. Includes cooldowns, voice overlap caps, autoplay unlock, and pause/resume/tab-visibility ambient handling.
- **Persistent Progression & Settings (`localStorage`)**: Saves high score, best time, total clears, volume sliders, mute state, Reduced Motion preference, and Touch Pad mode.
- **Reliable Game State Machine**: Single `gameState` variable (`menu`, `playing`, `paused`, `won`, `lost`) with clean Pause/Resume (`P` or `Esc`).

## Technology Stack
- **HTML5** & **HTML5 Canvas API**
- **CSS3** (responsive layout, focus indicators, Reduced Motion media query, animations)
- **Vanilla JavaScript (ES6+)**
- **Web Audio API** & HTML5 Audio
- **`localStorage`** persistence

## Controls
| Action | Keyboard (PC) | Touch Controls (Mobile) |
|--------|---------------|-------------------------|
| Move Left | `A` or `←` | Diamond D-pad `◀` (slideable) |
| Move Right | `D` or `→` | Diamond D-pad `▶` (slideable) |
| Jump | `Space` / `W` / `↑` | Large `JUMP` arc button (bottom-right) |
| Run Faster | `Shift` + Move | `RUN` arc button (hold with Move) |
| Crouch / Hide / Climb Down | `S` or `↓` | `CROUCH` arc button or D-pad `▼` |
| Climb Up (on ladder) | `W` or `↑` | `CLIMB` (ladder) arc button or D-pad `▲` |
| Pause / Resume | `P` or `Esc` | Top-right Pause circle (`⏸`) |
| In-Game Settings | Main Menu / Pause | Top-right Settings gear (`⚙`) |
| Navigate Menus | `Tab` / `Enter` / `Space` / `Esc` | Tap |

## Audio Settings
Open **Settings** from the Main Menu (or use quick toggles in Pause / HUD):
- **Master Volume** (`0–100%`)
- **Music & Ambience Volume** (`0–100%`)
- **Sound Effects Volume** (`0–100%`)
- **Mute / Unmute** toggle (also accessible on the menu bar, gameplay HUD, and Pause screen)
- **Test Sound** button to preview SFX level immediately

### Optional Audio Files
Place any of the following optional files inside `assets/audio/` and the game will automatically use them instead of the built-in Web Audio fallback:
- `assets/audio/jungle-ambient.mp3`
- `assets/audio/player-jump.wav`
- `assets/audio/player-land.wav`
- `assets/audio/crystal-collect.wav`
- `assets/audio/button-click.wav`
- `assets/audio/enemy-defeat.wav`
- `assets/audio/bush-rustle.wav`
- `assets/audio/enemy-alert.wav`
- `assets/audio/level-complete.wav`
- `assets/audio/game-over.wav`

## Accessibility Features
- **Keyboard-friendly UI**: All buttons, sliders, and panels work via keyboard navigation; gameplay shortcuts never hijack focused buttons or range sliders (`Esc` closes open menu panels or toggles Pause; `P` toggles Pause except in text inputs).
- **High-visibility Focus Indicators**: Bold gold `:focus-visible` outlines on every interactive control.
- **ARIA & Screen Reader Support**: Proper labels, `aria-expanded`, `aria-pressed`, `aria-valuetext`, and a polite live announcer (`#sr-announcer`) for crystal pickup, damage, Waystone, pause/resume, victory, and game over.
- **Reduced Motion**: Automatically follows system `prefers-reduced-motion` and provides an explicit **Reduced Motion** toggle in both Settings and Pause (disables screen shake, screen-edge flashes, drifting leaves/fireflies, and non-essential UI animations while keeping core gameplay animations clear).
- **Automatic PC & Mobile Adaptation**: Automatically detects desktop/laptop vs. Android/iOS mobile devices (including iPadOS), updates dynamically on resize/orientation change, keeps touchscreen laptops with a fine mouse pointer in desktop mode, and requires no manual device selection.
  - **PC / Laptop**: Original desktop HUD and keyboard controls bar only — all mobile HUD elements, settings overlay, and touch buttons are completely hidden (`display: none !important`).
  - **Mobile / Tablet**: Reference-style dark translucent jungle-green mobile gaming UI with glowing light-green borders — explorer portrait & 3-heart pill (top-left), crystal counter `0 / 3` + Pause + in-game Settings gear modal (top-right), 4-way thumb-slideable diamond D-pad (bottom-left), and curved action arc with **Climb**, **Crouch**, **Run**, and large **Jump** button (bottom-right). Multi-touch safe, scroll/zoom prevented during play, non-blocking portrait rotate tip, floating corner controls in landscape, and non-overlapping below-canvas controls in portrait.
  - **Mobile Performance & Audio**: Cached screen-space gradients, `alpha: false` 2D context, no costly `shadowBlur` on mobile sparks, scaled ambient particle count, and iOS Safari `interrupted` audio/app-switch unlock handling.

## Project Structure
```text
LOST-WORLD/
├── assets/
│   ├── explorer-sprites.webp
│   ├── jungle-background.webp
│   ├── crystal-assets.webp
│   └── audio/              (optional; falls back to Web Audio if absent)
├── index.html
├── style.css
├── game.js
├── README.md
├── GDD.md
└── PLAYTEST.md
```

## How to Run the Game
1. Download or clone the repository.
2. Open the folder in VS Code and launch [index.html](index.html) with **Live Server** (recommended for full browser audio and persistence support), or double-click `index.html` directly.
3. For online play, deploy the folder directly via **GitHub Pages** (`Settings → Pages → main / root`).

## Playtesting
Use [PLAYTEST.md](PLAYTEST.md) to collect real-world feedback from at least 3 players. It includes a blank summary table, device/browser fields, ratings, accessibility notes, bug tracking, and all seven standardized tester questions. No playtest results are recorded until real players complete the sessions.
