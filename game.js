/* ============================================================
   LOST WORLD – Milestone 4 Engine
   Visual Game Feel • Audio Manager • Accessibility • Persistence
   Pure Vanilla JS + HTML5 Canvas API | Relative Assets Only
   ============================================================ */

(() => {
    "use strict";

    // ========================================================
    // 1. Constants & Configuration
    // ========================================================

    const VIEW_W = 960;
    const VIEW_H = 540;
    const WORLD_WIDTH = 4000;
    const STORAGE_KEY = "lost_world_save_v1";

    const ASSET_PATHS = {
        explorer: "assets/explorer-sprites.webp",
        background: "assets/jungle-background.webp",
        crystals: "assets/crystal-assets.webp"
    };

    const AUDIO_PATHS = {
        ambient: "assets/audio/jungle-ambient.mp3",
        jump: "assets/audio/player-jump.wav",
        land: "assets/audio/player-land.wav",
        crystal: "assets/audio/crystal-collect.wav",
        click: "assets/audio/button-click.wav",
        enemyDefeat: "assets/audio/enemy-defeat.wav",
        bushRustle: "assets/audio/bush-rustle.wav",
        alert: "assets/audio/enemy-alert.wav",
        win: "assets/audio/level-complete.wav",
        gameOver: "assets/audio/game-over.wav"
    };

    const GAME_STATES = Object.freeze({
        MENU: "menu",
        PLAYING: "playing",
        PAUSED: "paused",
        WON: "won",
        LOST: "lost"
    });

    const PHYSICS = {
        gravity: 1480,          // px/s²
        maxFallSpeed: 860,      // px/s
        walkSpeed: 220,         // px/s
        runSpeed: 335,          // px/s
        crouchSpeed: 112,       // px/s (stealth crawl speed)
        groundAccel: 1800,      // px/s²
        groundDecel: 1950,      // px/s²
        airAccel: 1150,         // px/s²
        airDecel: 420,          // px/s²
        jumpVelocity: -585,     // px/s (apex ≈ 115.6px)
        jumpCutFactor: 0.52,    // variable jump height on release
        climbSpeed: 155,        // px/s
        coyoteTime: 0.11,       // seconds after walking off ledge
        jumpBufferTime: 0.12,   // seconds before landing
        hurtDuration: 0.42,     // seconds
        invulnDuration: 1.4,    // seconds
        deathDelay: 0.9,        // seconds before LOST overlay
        landingSquashTime: 0.1, // seconds
        standHeight: 62,
        crouchHeight: 38
    };

    const SPRITE_SCALE = 0.49;
    const MAX_HP = 3;

    // Exact source rectangles extracted from assets/explorer-sprites.webp (2000x666)
    const EXPLORER_LABEL_MASKS = [
        { x: 420, y: 250, w: 28, h: 57 },
        { x: 1060, y: 250, w: 30, h: 57 }
    ];

    const EXPLORER_ANIMS = {
        idle: {
            fps: 6,
            loop: true,
            frames: [
                { x: 454, y: 27, w: 87, h: 150, anchorX: 39, footY: 150 },
                { x: 549, y: 27, w: 88, h: 150, anchorX: 39, footY: 150 },
                { x: 647, y: 27, w: 85, h: 150, anchorX: 37, footY: 150 },
                { x: 741, y: 26, w: 87, h: 151, anchorX: 39, footY: 151 }
            ]
        },
        walk: {
            fps: 10,
            loop: true,
            frames: [
                { x: 1016, y: 32, w: 101, h: 147, anchorX: 49, footY: 146 },
                { x: 1124, y: 31, w: 105, h: 148, anchorX: 53, footY: 147 },
                { x: 1239, y: 31, w: 100, h: 148, anchorX: 47, footY: 147 },
                { x: 1346, y: 31, w: 103, h: 148, anchorX: 51, footY: 147 },
                { x: 1457, y: 30, w: 87, h: 149, anchorX: 50, footY: 148 }
            ]
        },
        run: {
            fps: 12,
            loop: true,
            frames: [
                { x: 428, y: 256, w: 103, h: 131, anchorX: 60, footY: 130 },
                { x: 549, y: 256, w: 108, h: 131, anchorX: 61, footY: 130 },
                { x: 675, y: 255, w: 110, h: 132, anchorX: 66, footY: 131 },
                { x: 799, y: 258, w: 116, h: 129, anchorX: 64, footY: 128 }
            ]
        },
        jump: {
            fps: 10,
            loop: false,
            frames: [
                { x: 1067, y: 300, w: 87, h: 88, anchorX: 43, footY: 87 },
                { x: 1174, y: 261, w: 66, h: 127, anchorX: 32, footY: 126 },
                { x: 1262, y: 224, w: 81, h: 113, anchorX: 40, footY: 112 },
                { x: 1341, y: 280, w: 98, h: 108, anchorX: 59, footY: 107 }
            ]
        },
        fall: {
            fps: 8,
            loop: true,
            frames: [
                { x: 1600, y: 270, w: 73, h: 117, anchorX: 36, footY: 117 },
                { x: 1691, y: 246, w: 75, h: 120, anchorX: 35, footY: 119 },
                { x: 1786, y: 260, w: 66, h: 128, anchorX: 33, footY: 127 }
            ]
        },
        crouch: {
            fps: 10,
            loop: false,
            frames: [
                { x: 375, y: 503, w: 97, h: 105, anchorX: 49, footY: 104 },
                { x: 483, y: 513, w: 94, h: 95, anchorX: 47, footY: 94 },
                { x: 589, y: 521, w: 90, h: 87, anchorX: 45, footY: 86 }
            ]
        },
        climb: {
            fps: 8,
            loop: true,
            frames: [
                { x: 863, y: 434, w: 62, h: 187, anchorX: 35, footY: 183 },
                { x: 955, y: 434, w: 60, h: 187, anchorX: 34, footY: 171 },
                { x: 1050, y: 434, w: 56, h: 187, anchorX: 30, footY: 169 },
                { x: 1143, y: 434, w: 54, h: 187, anchorX: 28, footY: 163 }
            ]
        },
        hurt: {
            fps: 10,
            loop: false,
            frames: [
                { x: 1298, y: 508, w: 99, h: 102, anchorX: 53, footY: 101 },
                { x: 1408, y: 503, w: 99, h: 107, anchorX: 51, footY: 106 },
                { x: 1517, y: 521, w: 92, h: 88, anchorX: 46, footY: 88 }
            ]
        },
        death: {
            fps: 6,
            loop: false,
            frames: [
                { x: 1630, y: 538, w: 102, h: 71, anchorX: 57, footY: 70 },
                { x: 1737, y: 564, w: 113, h: 44, anchorX: 65, footY: 44 },
                { x: 1859, y: 567, w: 136, h: 41, anchorX: 69, footY: 40 }
            ]
        }
    };

    const CRYSTAL_SPRITES = {
        clusterBlue:   { x: 3,    y: 75,  w: 378, h: 355 },
        clusterPurple: { x: 430,  y: 84,  w: 345, h: 346 },
        clusterRed:    { x: 838,  y: 82,  w: 334, h: 347 },
        clusterGold:   { x: 1214, y: 89,  w: 317, h: 344 },
        gemBlue:       { x: 113,  y: 505, w: 119, h: 229 },
        gemPurple:     { x: 350,  y: 505, w: 110, h: 228 },
        gemRed:        { x: 584,  y: 505, w: 115, h: 228 },
        gemGold:       { x: 824,  y: 504, w: 114, h: 229 },
        shardsBlue:    { x: 1019, y: 641, w: 212, h: 85  },
        shardsPurple:  { x: 1282, y: 616, w: 218, h: 115 }
    };

    // ========================================================
    // 2. Extended 5-Zone Level Layout (4000 x 540 World Units)
    //    Physics check: Max jump height ≈ 115.6px, walk gap ≈ 173px.
    //    Every mandatory step-up ≤ 60px, every gap ≤ 95px.
    // ========================================================

    const ZONES = [
        { id: 1, name: "Jungle Entrance",  startX: 0,    endX: 760 },
        { id: 2, name: "Ancient Ruins",    startX: 760,  endX: 1480 },
        { id: 3, name: "Crystal Valley",   startX: 1480, endX: 2400 },
        { id: 4, name: "Dangerous Bridge", startX: 2400, endX: 3480 },
        { id: 5, name: "Final Portal",     startX: 3480, endX: 4000 }
    ];

    const PLATFORMS = [
        // Zone 1: Jungle Entrance (safe intro)
        { x: 0,    y: 452, width: 470, height: 120, style: "ruin" },
        { x: 550,  y: 410, width: 170, height: 38,  style: "floating" },

        // Zone 2: Ancient Ruins (first enemy encounters)
        { x: 800,  y: 440, width: 320, height: 130, style: "ruin" },
        { x: 1190, y: 392, width: 240, height: 38,  style: "floating" },

        // Zone 3: Crystal Valley (Checkpoint #1, ladders, Crystals #1 & #2)
        { x: 1500, y: 420, width: 250, height: 150, style: "ruin" },
        { x: 1830, y: 375, width: 215, height: 36,  style: "floating" },
        { x: 1845, y: 265, width: 225, height: 28,  style: "oneway", oneWay: true },
        { x: 2115, y: 440, width: 245, height: 130, style: "ruin" },
        { x: 2165, y: 225, width: 210, height: 28,  style: "oneway", oneWay: true },

        // Zone 4: Dangerous Bridge (rope & stone bridges, Checkpoint #2, multiple enemies)
        { x: 2430, y: 380, width: 120, height: 190, style: "pillar" },
        { x: 2605, y: 360, width: 270, height: 22,  style: "bridge", oneWay: true },
        { x: 2935, y: 390, width: 220, height: 180, style: "ruin" },
        { x: 3215, y: 352, width: 235, height: 34,  style: "stonebridge" },

        // Zone 5: Final Portal (Crystal #3 & Exit Portal Sanctuary)
        { x: 3510, y: 392, width: 145, height: 36,  style: "floating" },
        { x: 3490, y: 278, width: 175, height: 28,  style: "oneway", oneWay: true },
        { x: 3715, y: 422, width: 285, height: 150, style: "ruin" },

        // Low-height solid ruin beams creating crouch-only secret passages (48px clearance!)
        // Standing (62px) is blocked; crouching (38px) slides cleanly underneath.
        // Also jumpable over the top (94-96px < 115.6px max jump apex).
        { x: 885,  y: 344, width: 135, height: 48,  style: "lowbeam", isLowCeiling: true }, // on P2 (floor 440 -> 48px gap)
        { x: 1615, y: 326, width: 105, height: 46,  style: "lowbeam", isLowCeiling: true }  // on P4 (floor 420 -> 48px gap)
    ];

    // Background painted-style jungle trees matching the supplied foliage palette
    const TREES = [
        { type: "banyan",  x: 185,  y: 452, scale: 0.95 },
        { type: "palm",    x: 410,  y: 452, scale: 0.85 },
        { type: "autumn",  x: 1030, y: 440, scale: 0.82 },
        { type: "canopy",  x: 1560, y: 420, scale: 0.92 },
        { type: "banyan",  x: 2180, y: 440, scale: 0.88 },
        { type: "palm",    x: 3115, y: 390, scale: 0.80 },
        { type: "autumn",  x: 3760, y: 422, scale: 0.90 },
        { type: "canopy",  x: 3920, y: 422, scale: 0.84 }
    ];

    // Interactive bushes drawn in front of player & hidden crystals (rustle + reveal alpha)
    function createInitialBushes() {
        return [
            { id: "b-1",  style: "green",    x: 335,  y: 452, w: 96,  h: 64, sway: 0, swayVel: 0, alpha: 1, inside: false },
            { id: "b-2",  style: "hibiscus", x: 878,  y: 440, w: 94,  h: 62, sway: 0, swayVel: 0, alpha: 1, inside: false }, // hides Secret Passage #1 entrance
            { id: "b-3",  style: "jasmine",  x: 1280, y: 392, w: 92,  h: 58, sway: 0, swayVel: 0, alpha: 1, inside: false }, // stealth vs Slime
            { id: "b-4",  style: "purple",   x: 1618, y: 420, w: 86,  h: 56, sway: 0, swayVel: 0, alpha: 1, inside: false }, // hides Secret Passage #2 entrance
            { id: "b-5",  style: "jasmine",  x: 1965, y: 265, w: 108, h: 72, sway: 0, swayVel: 0, alpha: 1, inside: false, hidesCrystalId: 0 }, // hides Azure Crystal #1
            { id: "b-6",  style: "golden",   x: 2175, y: 440, w: 88,  h: 56, sway: 0, swayVel: 0, alpha: 1, inside: false }, // stealth vs Amber Beetle
            { id: "b-7",  style: "fern",     x: 2690, y: 360, w: 88,  h: 52, sway: 0, swayVel: 0, alpha: 1, inside: false }, // stealth on Rope Bridge
            { id: "b-8",  style: "hibiscus", x: 3320, y: 352, w: 92,  h: 58, sway: 0, swayVel: 0, alpha: 1, inside: false }, // stealth vs Crimson Beetle
            { id: "b-9",  style: "fern",     x: 3612, y: 278, w: 104, h: 68, sway: 0, swayVel: 0, alpha: 1, inside: false, hidesCrystalId: 2 }, // hides Sunburst Crystal #3
            { id: "b-10", style: "green",    x: 3772, y: 422, w: 86,  h: 56, sway: 0, swayVel: 0, alpha: 1, inside: false }
        ];
    }

    // Ancient stone ruin foreground facade concealing Crystal #2 (parts/fades as player approaches!)
    function createInitialRuinCovers() {
        return [
            {
                id: "rc-1",
                x: 2235,
                y: 225,
                w: 88,
                h: 80,
                alpha: 1,
                hidesCrystalId: 1,
                glowColor: "rgba(200, 112, 255, 0.55)"
            }
        ];
    }

    // Optional secret bonus relics tucked inside low crouch-only passages (+300 each, not required for portal)
    function createInitialSecretRelics() {
        return [
            {
                id: "sec-1",
                name: "Hidden Crimson Shard",
                sprite: "gemRed",
                x: 958,
                y: 416,
                baseY: 416,
                color: "#ff6b6b",
                glow: "rgba(255, 107, 107, 0.6)",
                points: 300,
                collected: false,
                collectAnim: 0,
                phase: 0.8
            },
            {
                id: "sec-2",
                name: "Secret Alcove Relic",
                sprite: "gemRed",
                x: 1672,
                y: 396,
                baseY: 396,
                color: "#ff9b54",
                glow: "rgba(255, 155, 84, 0.6)",
                points: 300,
                collected: false,
                collectAnim: 0,
                phase: 2.5
            }
        ];
    }

    const LADDERS = [
        { x: 1860, y: 265, width: 32, height: 110 }, // Crystal Valley: P5 -> P6 (Azure)
        { x: 2295, y: 225, width: 32, height: 215 }, // Crystal Valley: P7 -> P7b (Amethyst)
        { x: 3540, y: 278, width: 32, height: 114 }  // Final Portal:   P12 -> P13 (Sunburst)
    ];

    const HAZARDS = [
        { x: 3078, y: 372, width: 42, height: 18 }   // Bridge Watch spikes (clear of Checkpoint #2)
    ];

    const CHECKPOINTS = [
        { id: "cp-1", name: "Ancient Ruins Waystone", x: 1555, y: 420, bonus: 100 },
        { id: "cp-2", name: "Bridge Watch Waystone",  x: 2985, y: 390, bonus: 100 }
    ];

    const PORTAL = { x: 3865, y: 358, radiusX: 36, radiusY: 56, groundY: 422 };

    const TORCHES = [
        { x: 145,  y: 452 },
        { x: 405,  y: 452 },
        { x: 845,  y: 440 },
        { x: 1085, y: 440 },
        { x: 1525, y: 420 },
        { x: 2150, y: 440 },
        { x: 2955, y: 390 },
        { x: 3748, y: 422 },
        { x: 3955, y: 422 }
    ];

    const PROPS = [
        { type: "arch", x: 55, y: 452, w: 120, h: 160 },
        { type: "banner", x: 255, y: 452 },
        { type: "crate", x: 212, y: 452 },
        { type: "arch", x: 910, y: 440, w: 104, h: 132 },
        { type: "banner", x: 1310, y: 392 },
        { type: "crate", x: 1645, y: 420 },
        { type: "shardsBlue", x: 1945, y: 375, scale: 0.25 },
        { type: "clusterBlue", x: 2015, y: 265, scale: 0.16 },
        { type: "shardsPurple", x: 2210, y: 440, scale: 0.25 },
        { type: "clusterPurple", x: 2305, y: 225, scale: 0.15 },
        { type: "crate", x: 3022, y: 390 },
        { type: "clusterGold", x: 3555, y: 278, scale: 0.16 },
        { type: "clusterRed", x: 3790, y: 422, scale: 0.18 },
        { type: "clusterRed", x: 3930, y: 422, scale: 0.18, flip: true }
    ];

    const VINES = [
        { x: 240,  y: 0,   len: 120, phase: 0.2 },
        { x: 640,  y: 448, len: 42,  phase: 1.0 },
        { x: 1265, y: 430, len: 44,  phase: 1.7 },
        { x: 1875, y: 293, len: 52,  phase: 1.4 },
        { x: 2025, y: 293, len: 42,  phase: 2.3 },
        { x: 2195, y: 253, len: 62,  phase: 2.7 },
        { x: 2345, y: 253, len: 48,  phase: 1.1 },
        { x: 2660, y: 382, len: 38,  phase: 0.8 },
        { x: 2820, y: 382, len: 48,  phase: 1.9 },
        { x: 3325, y: 386, len: 44,  phase: 2.1 },
        { x: 3570, y: 306, len: 48,  phase: 0.4 },
        { x: 3825, y: 0,   len: 95,  phase: 1.5 }
    ];

    function createInitialCrystals() {
        return [
            {
                id: 0,
                name: "Azure Sky Crystal",
                sprite: "gemBlue",
                slotId: "slot-0",
                x: 1965,
                y: 230, // nestled cleanly behind the large white-blossom bush on P6 (y=265)
                baseY: 230,
                color: "#4be8ff",
                glow: "rgba(75, 232, 255, 0.55)",
                flashColor: "rgba(75, 232, 255, 1)",
                points: 250,
                collected: false,
                collectAnim: 0,
                discovered: false,
                hidingHint: "bush",
                phase: 0
            },
            {
                id: 1,
                name: "Amethyst Ruin Crystal",
                sprite: "gemPurple",
                slotId: "slot-1",
                x: 2235,
                y: 186, // tucked behind the cracked stone ruin facade on P7b (y=225)
                baseY: 186,
                color: "#c870ff",
                glow: "rgba(200, 112, 255, 0.55)",
                flashColor: "rgba(200, 112, 255, 1)",
                points: 250,
                collected: false,
                collectAnim: 0,
                discovered: false,
                hidingHint: "ruin",
                phase: 2.1
            },
            {
                id: 2,
                name: "Sunburst Temple Crystal",
                sprite: "gemGold",
                slotId: "slot-2",
                x: 3612,
                y: 242, // nestled inside the dense fern vegetation on P13 (y=278)
                baseY: 242,
                color: "#ffd34e",
                glow: "rgba(255, 211, 78, 0.6)",
                flashColor: "rgba(255, 211, 78, 1)",
                points: 250,
                collected: false,
                collectAnim: 0,
                discovered: false,
                hidingHint: "fern",
                phase: 4.2
            }
        ];
    }

    function createInitialEnemies() {
        // Patrol ranges are strictly bounded inside each host platform
        // Each enemy supports stealth states: "patrol" -> "investigate" -> "patrol"
        return [
            {
                id: "en-1",
                species: "beetle",
                variant: "moss",
                name: "Moss Beetle",
                x: 960,
                y: 440 - 26,
                width: 38,
                height: 26,
                minX: 820,
                maxX: 1066,
                speed: 68,
                detectRange: 210,
                dir: -1,
                points: 150,
                phase: 0.3,
                defeated: false,
                defeatTimer: 0,
                aiState: "patrol",
                awareness: 0,
                lastSeenX: 960,
                investigateTimer: 0
            },
            {
                id: "en-2",
                species: "slime",
                variant: "teal",
                name: "Jungle Sprout Slime",
                x: 1290,
                y: 392 - 28,
                width: 36,
                height: 28,
                minX: 1208,
                maxX: 1378,
                speed: 60,
                detectRange: 185,
                dir: 1,
                points: 150,
                phase: 1.4,
                defeated: false,
                defeatTimer: 0,
                aiState: "patrol",
                awareness: 0,
                lastSeenX: 1290,
                investigateTimer: 0
            },
            {
                id: "en-3",
                species: "beetle",
                variant: "amber",
                name: "Amber Ruin Beetle",
                x: 2170,
                y: 440 - 26,
                width: 38,
                height: 26,
                minX: 2130,
                maxX: 2248,
                speed: 82,
                detectRange: 215,
                dir: 1,
                points: 175,
                phase: 2.2,
                defeated: false,
                defeatTimer: 0,
                aiState: "patrol",
                awareness: 0,
                lastSeenX: 2170,
                investigateTimer: 0
            },
            {
                id: "en-4",
                species: "slime",
                variant: "emerald",
                name: "Vine Bridge Slime",
                x: 2720,
                y: 360 - 28,
                width: 36,
                height: 28,
                minX: 2624,
                maxX: 2822,
                speed: 90,
                detectRange: 190,
                dir: -1,
                points: 175,
                phase: 0.9,
                defeated: false,
                defeatTimer: 0,
                aiState: "patrol",
                awareness: 0,
                lastSeenX: 2720,
                investigateTimer: 0
            },
            {
                id: "en-5",
                species: "beetle",
                variant: "crimson",
                name: "Crimson Temple Beetle",
                x: 3320,
                y: 352 - 26,
                width: 38,
                height: 26,
                minX: 3234,
                maxX: 3396,
                speed: 102,
                detectRange: 225,
                dir: -1,
                points: 200,
                phase: 3.0,
                defeated: false,
                defeatTimer: 0,
                aiState: "patrol",
                awareness: 0,
                lastSeenX: 3320,
                investigateTimer: 0
            }
        ];
    }

    // ========================================================
    // 3. DOM References
    // ========================================================

    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d", { alpha: false }) || canvas.getContext("2d");

    // Static cached screen-space gradients (avoid per-frame allocations on mobile)
    const cachedGradients = { sky: null, vignette: null };

    function initCachedGradients() {
        const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        sky.addColorStop(0, "#1c4a46");
        sky.addColorStop(0.5, "#153d31");
        sky.addColorStop(1, "#071610");
        cachedGradients.sky = sky;

        const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.48, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.68);
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(1, "rgba(3, 12, 8, 0.42)");
        cachedGradients.vignette = vig;
    }

    const dom = {
        srAnnouncer: document.getElementById("sr-announcer"),
        mainMenu: document.getElementById("main-menu"),
        gameScreen: document.getElementById("game-screen"),
        loadingOverlay: document.getElementById("loading-overlay"),
        loadingBar: document.getElementById("loading-bar"),
        loadingDetail: document.getElementById("loading-detail"),
        loadingStatus: document.getElementById("loading-status"),
        btnRetryLoad: document.getElementById("btn-retry-load"),
        assetErrorBanner: document.getElementById("asset-error-banner"),

        menuHighScore: document.getElementById("menu-high-score"),
        menuBestTime: document.getElementById("menu-best-time"),
        menuCompletions: document.getElementById("menu-completions"),
        btnStart: document.getElementById("btn-start"),
        btnHow: document.getElementById("btn-how"),
        btnSettings: document.getElementById("btn-settings"),
        btnMenuSound: document.getElementById("btn-menu-sound"),
        instructions: document.getElementById("instructions"),
        controlsPc: document.getElementById("controls-pc"),
        controlsMobile: document.getElementById("controls-mobile"),
        settingsPanel: document.getElementById("settings-panel"),

        sliderMaster: document.getElementById("slider-master"),
        valMaster: document.getElementById("val-master"),
        sliderMusic: document.getElementById("slider-music"),
        valMusic: document.getElementById("val-music"),
        sliderSfx: document.getElementById("slider-sfx"),
        valSfx: document.getElementById("val-sfx"),
        btnSettingsMute: document.getElementById("btn-settings-mute"),
        btnTestSfx: document.getElementById("btn-test-sfx"),
        btnReducedMotion: document.getElementById("btn-reduced-motion"),
        motionHint: document.getElementById("motion-hint"),

        rotateBanner: document.getElementById("rotate-banner"),
        btnDismissRotate: document.getElementById("btn-dismiss-rotate"),
        touchControls: document.getElementById("touch-controls"),
        touchDpad: document.getElementById("touch-dpad"),
        canvasWrapper: document.getElementById("canvas-wrapper"),

        crystalHud: document.getElementById("crystal-hud"),
        crystalCount: document.getElementById("crystal-count"),
        hudScore: document.getElementById("hud-score"),
        hudBest: document.getElementById("hud-best"),
        hudTime: document.getElementById("hud-time"),
        heartsDisplay: document.getElementById("hearts-display"),
        btnSound: document.getElementById("btn-sound"),
        btnPause: document.getElementById("btn-pause"),

        mobileHud: document.getElementById("mobile-hud"),
        mobileHeartsDisplay: document.getElementById("mobile-hearts-display"),
        mobileCrystalHud: document.getElementById("mobile-crystal-hud"),
        mobileCrystalCount: document.getElementById("mobile-crystal-count"),
        btnMobilePause: document.getElementById("btn-mobile-pause"),
        btnMobileSettings: document.getElementById("btn-mobile-settings"),

        mobileSettingsOverlay: document.getElementById("mobile-settings-overlay"),
        mSliderMaster: document.getElementById("m-slider-master"),
        mValMaster: document.getElementById("m-val-master"),
        mSliderMusic: document.getElementById("m-slider-music"),
        mValMusic: document.getElementById("m-val-music"),
        mSliderSfx: document.getElementById("m-slider-sfx"),
        mValSfx: document.getElementById("m-val-sfx"),
        btnMsetMute: document.getElementById("btn-mset-mute"),
        btnMsetMotion: document.getElementById("btn-mset-motion"),
        btnMsetClose: document.getElementById("btn-mset-close"),

        pauseOverlay: document.getElementById("pause-overlay"),
        pauseCrystals: document.getElementById("pause-crystals"),
        pauseScore: document.getElementById("pause-score"),
        pauseTime: document.getElementById("pause-time"),
        btnPauseMute: document.getElementById("btn-pause-mute"),
        btnPauseMotion: document.getElementById("btn-pause-motion"),
        btnResume: document.getElementById("btn-resume"),
        btnPauseRestart: document.getElementById("btn-pause-restart"),
        btnPauseMenu: document.getElementById("btn-pause-menu"),

        gameMessage: document.getElementById("game-message"),
        resultCard: document.querySelector(".result-card"),
        resultBadge: document.getElementById("result-badge"),
        messageEyebrow: document.getElementById("message-eyebrow"),
        messageTitle: document.getElementById("message-title"),
        messageSubtitle: document.getElementById("message-subtitle"),
        resultScore: document.getElementById("result-score"),
        resultBest: document.getElementById("result-best"),
        resultCrystals: document.getElementById("result-crystals"),
        resultTime: document.getElementById("result-time"),
        resultBonus: document.getElementById("result-bonus"),
        btnCheckpoint: document.getElementById("btn-checkpoint"),
        btnRestart: document.getElementById("btn-restart"),
        btnMenu: document.getElementById("btn-menu")
    };

    // ========================================================
    // 3.5 Automatic PC / Mobile Device & Orientation Manager
    // ========================================================

    const DeviceManager = (() => {
        const coarseNoHoverQuery = window.matchMedia
            ? window.matchMedia("(pointer: coarse) and (hover: none)")
            : null;
        const finePointerQuery = window.matchMedia
            ? window.matchMedia("(pointer: fine)")
            : null;

        let mobile = false;
        let orientation = "landscape";
        let rotateDismissed = false;
        let hasApplied = false;

        function detectMobile() {
            // 1. Modern Chromium UA Client Hints
            if (navigator.userAgentData && typeof navigator.userAgentData.mobile === "boolean") {
                if (navigator.userAgentData.mobile) return true;
            }

            // 2. Classic Android / iPhone / iPod / iPad UA (+ iPadOS 13+ reporting MacIntel with touch)
            const ua = navigator.userAgent || "";
            const isMobileUA = /Android|webOS|iPhone|iPod|iPad|BlackBerry|IEMobile|Opera Mini/i.test(ua);
            const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
            if (isMobileUA || isIPadOS) return true;

            // 3. Touch-primary devices with no mouse hover (e.g. tablets / mobile dev tools)
            if (coarseNoHoverQuery && coarseNoHoverQuery.matches) return true;

            // 4. Compact touch-only viewport with no fine pointer (keeps touchscreen laptops in PC mode)
            const hasTouch = (navigator.maxTouchPoints || 0) > 0 || ("ontouchstart" in window);
            const hasFine = Boolean(finePointerQuery && finePointerQuery.matches);
            const shortSide = Math.min(window.innerWidth || 0, window.innerHeight || 0);
            if (hasTouch && !hasFine && shortSide <= 820) return true;

            return false;
        }

        function detectOrientation() {
            return window.innerWidth >= window.innerHeight ? "landscape" : "portrait";
        }

        function apply() {
            const prevMobile = mobile;
            const prevOrient = orientation;

            mobile = detectMobile();
            orientation = detectOrientation();

            document.body.classList.toggle("device-mobile", mobile);
            document.body.classList.toggle("device-pc", !mobile);
            document.body.classList.toggle("orientation-landscape", orientation === "landscape");
            document.body.classList.toggle("orientation-portrait", orientation === "portrait");

            if (dom.controlsPc && dom.controlsMobile) {
                dom.controlsPc.classList.toggle("hidden", mobile);
                dom.controlsMobile.classList.toggle("hidden", !mobile);
            }

            // Non-blocking rotate suggestion shown ONLY on mobile portrait when not dismissed
            if (dom.rotateBanner) {
                const showRotate = mobile && orientation === "portrait" && !rotateDismissed;
                dom.rotateBanner.classList.toggle("hidden", !showRotate);
            }

            // Optimize Canvas image scaling quality for mid-range mobile GPUs
            ctx.imageSmoothingEnabled = true;
            if ("imageSmoothingQuality" in ctx) {
                ctx.imageSmoothingQuality = mobile ? "medium" : "high";
            }

            // Clear stuck touch inputs if orientation or device class changed after initial mount
            if (hasApplied && (prevMobile !== mobile || prevOrient !== orientation)) {
                clearTouchInputs();
                // If switching from mobile to PC while mobile settings overlay is open, show the desktop pause card instead
                if (prevMobile && !mobile && gameState === GAME_STATES.PAUSED &&
                    dom.mobileSettingsOverlay && !dom.mobileSettingsOverlay.classList.contains("hidden")) {
                    dom.mobileSettingsOverlay.classList.add("hidden");
                    dom.pauseOverlay.classList.remove("hidden");
                    dom.pauseCrystals.textContent = `${crystals.filter(c => c.collected).length} / 3`;
                    dom.pauseScore.textContent = String(score);
                    dom.pauseTime.textContent = formatTime(elapsedTime);
                    dom.btnResume.focus();
                }
                if (gameState === GAME_STATES.PAUSED || gameState === GAME_STATES.PLAYING) {
                    if (assets.loaded) draw();
                }
            }
            hasApplied = true;
        }

        function dismissRotateBanner() {
            rotateDismissed = true;
            if (dom.rotateBanner) dom.rotateBanner.classList.add("hidden");
        }

        function bindListeners() {
            let resizeTimer = null;
            const onChange = () => {
                if (resizeTimer) cancelAnimationFrame(resizeTimer);
                resizeTimer = requestAnimationFrame(() => {
                    resizeTimer = null;
                    apply();
                });
            };
            window.addEventListener("resize", onChange, { passive: true });
            window.addEventListener("orientationchange", () => {
                // Allow mobile browsers a brief beat to settle final innerWidth/innerHeight
                window.setTimeout(apply, 120);
                window.setTimeout(apply, 320);
            }, { passive: true });

            if (coarseNoHoverQuery && typeof coarseNoHoverQuery.addEventListener === "function") {
                coarseNoHoverQuery.addEventListener("change", apply);
            }
            if (finePointerQuery && typeof finePointerQuery.addEventListener === "function") {
                finePointerQuery.addEventListener("change", apply);
            }
        }

        return {
            init: () => {
                apply();
                bindListeners();
            },
            apply,
            isMobile: () => mobile,
            isPortrait: () => orientation === "portrait",
            dismissRotateBanner
        };
    })();

    // ========================================================
    // 4. Persistent Save Data & Accessibility Preferences
    // ========================================================

    const reducedMotionQuery = window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const DEFAULT_SAVE = {
        highScore: 0,
        bestTime: null,
        completions: 0,
        settings: {
            muted: false,
            masterVolume: 0.85,
            musicVolume: 0.45,
            sfxVolume: 0.75,
            reducedMotion: null, // null = follow system preference; boolean = explicit override
            touchMode: "auto"    // "auto" | "on" | "off"
        }
    };

    function clamp01(val, fallback) {
        return Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : fallback;
    }

    function cloneDefaultSave() {
        return {
            highScore: DEFAULT_SAVE.highScore,
            bestTime: DEFAULT_SAVE.bestTime,
            completions: DEFAULT_SAVE.completions,
            settings: { ...DEFAULT_SAVE.settings }
        };
    }

    function loadSaveData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return cloneDefaultSave();
            const parsed = JSON.parse(raw);
            const s = parsed && parsed.settings && typeof parsed.settings === "object"
                ? parsed.settings
                : {};

            // Seamless migration from Milestone 3's settings.soundEnabled boolean
            let muted = DEFAULT_SAVE.settings.muted;
            if (typeof s.muted === "boolean") {
                muted = s.muted;
            } else if (typeof s.soundEnabled === "boolean") {
                muted = !s.soundEnabled;
            }

            const reducedMotion = typeof s.reducedMotion === "boolean" ? s.reducedMotion : null;
            const touchMode = ["auto", "on", "off"].includes(s.touchMode) ? s.touchMode : "auto";

            return {
                highScore: Number.isFinite(parsed.highScore) ? Math.max(0, Math.floor(parsed.highScore)) : 0,
                bestTime: Number.isFinite(parsed.bestTime) && parsed.bestTime > 0 ? parsed.bestTime : null,
                completions: Number.isFinite(parsed.completions) ? Math.max(0, Math.floor(parsed.completions)) : 0,
                settings: {
                    muted,
                    masterVolume: clamp01(s.masterVolume, DEFAULT_SAVE.settings.masterVolume),
                    musicVolume: clamp01(s.musicVolume, DEFAULT_SAVE.settings.musicVolume),
                    sfxVolume: clamp01(s.sfxVolume, DEFAULT_SAVE.settings.sfxVolume),
                    reducedMotion,
                    touchMode
                }
            };
        } catch (_err) {
            return cloneDefaultSave();
        }
    }

    let saveData = loadSaveData();

    function persistSaveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
        } catch (_err) {
            // Gracefully ignore restricted storage environments
        }
    }

    function isReducedMotion() {
        if (typeof saveData.settings.reducedMotion === "boolean") {
            return saveData.settings.reducedMotion;
        }
        return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
    }

    function announce(message) {
        if (!dom.srAnnouncer) return;
        dom.srAnnouncer.textContent = "";
        requestAnimationFrame(() => {
            dom.srAnnouncer.textContent = message;
        });
    }

    function syncAccessibilityUI() {
        const reduced = isReducedMotion();
        const pref = saveData.settings.reducedMotion;

        document.body.classList.toggle("reduced-motion", reduced);
        document.body.classList.toggle("allow-motion", pref === false);

        dom.btnReducedMotion.textContent = reduced ? "REDUCED MOTION: ON" : "REDUCED MOTION: OFF";
        dom.btnReducedMotion.setAttribute("aria-pressed", String(reduced));
        dom.btnPauseMotion.textContent = reduced ? "MOTION: REDUCED" : "MOTION: FULL";
        dom.btnPauseMotion.setAttribute("aria-pressed", String(reduced));
        if (dom.btnMsetMotion) {
            dom.btnMsetMotion.textContent = reduced ? "MOTION: REDUCED" : "MOTION: FULL";
            dom.btnMsetMotion.setAttribute("aria-pressed", String(reduced));
        }

        const sysActive = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
        if (pref === null && sysActive) {
            dom.motionHint.textContent = "Following your device's Reduced Motion preference. Click to override.";
        } else {
            dom.motionHint.textContent = "All audio and accessibility settings save automatically in this browser.";
        }
    }

    function syncVolumeUI() {
        const { muted, masterVolume, musicVolume, sfxVolume } = saveData.settings;
        const mPct = Math.round(masterVolume * 100);
        const muPct = Math.round(musicVolume * 100);
        const sPct = Math.round(sfxVolume * 100);

        dom.sliderMaster.value = String(mPct);
        dom.valMaster.textContent = `${mPct}%`;
        dom.sliderMaster.setAttribute("aria-valuetext", `${mPct} percent`);

        dom.sliderMusic.value = String(muPct);
        dom.valMusic.textContent = `${muPct}%`;
        dom.sliderMusic.setAttribute("aria-valuetext", `${muPct} percent`);

        dom.sliderSfx.value = String(sPct);
        dom.valSfx.textContent = `${sPct}%`;
        dom.sliderSfx.setAttribute("aria-valuetext", `${sPct} percent`);

        if (dom.mSliderMaster) {
            dom.mSliderMaster.value = String(mPct);
            dom.mValMaster.textContent = `${mPct}%`;
            dom.mSliderMaster.setAttribute("aria-valuetext", `${mPct} percent`);
        }
        if (dom.mSliderMusic) {
            dom.mSliderMusic.value = String(muPct);
            dom.mValMusic.textContent = `${muPct}%`;
            dom.mSliderMusic.setAttribute("aria-valuetext", `${muPct} percent`);
        }
        if (dom.mSliderSfx) {
            dom.mSliderSfx.value = String(sPct);
            dom.mValSfx.textContent = `${sPct}%`;
            dom.mSliderSfx.setAttribute("aria-valuetext", `${sPct} percent`);
        }

        dom.btnMenuSound.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
        dom.btnMenuSound.setAttribute("aria-pressed", String(!muted));
        dom.btnSettingsMute.textContent = muted ? "AUDIO: MUTED" : "AUDIO: UNMUTED";
        dom.btnSettingsMute.setAttribute("aria-pressed", String(muted));
        dom.btnPauseMute.textContent = muted ? "AUDIO: MUTED" : "AUDIO: ON";
        dom.btnPauseMute.setAttribute("aria-pressed", String(muted));
        if (dom.btnMsetMute) {
            dom.btnMsetMute.textContent = muted ? "AUDIO: MUTED" : "AUDIO: ON";
            dom.btnMsetMute.setAttribute("aria-pressed", String(muted));
        }
        dom.btnSound.setAttribute("aria-pressed", String(!muted));

        const waves = dom.btnSound.querySelector(".sound-waves");
        const muteIcon = dom.btnSound.querySelector(".sound-mute");
        if (waves && muteIcon) {
            waves.classList.toggle("hidden", muted);
            muteIcon.classList.toggle("hidden", !muted);
        }
    }

    function refreshMenuStats() {
        dom.menuHighScore.textContent = String(saveData.highScore);
        dom.menuBestTime.textContent = saveData.bestTime !== null ? formatTime(saveData.bestTime) : "--:--";
        dom.menuCompletions.textContent = String(saveData.completions);
        dom.hudBest.textContent = String(saveData.highScore);
        syncVolumeUI();
        syncAccessibilityUI();
    }

    // ========================================================
    // 5. Organized Audio Manager
    //    Supports assets/audio/* files with graceful Web Audio
    //    fallbacks, cooldowns, overlap caps, autoplay handling,
    //    pause/resume ducking, and independent volume sliders.
    // ========================================================

    const AudioManager = (() => {
        const COOLDOWNS_MS = {
            jump: 90,
            land: 120,
            crystal: 80,
            click: 55,
            enemyDefeat: 85,
            bushRustle: 280,
            alert: 450,
            waystone: 200,
            hurt: 200,
            win: 350,
            gameOver: 350
        };

        const MAX_VOICES = {
            jump: 2,
            land: 2,
            crystal: 3,
            click: 2,
            enemyDefeat: 2,
            bushRustle: 1,
            alert: 1,
            waystone: 1,
            hurt: 1,
            win: 1,
            gameOver: 1
        };

        let ctxAudio = null;
        let masterGain = null;
        let musicGain = null;
        let sfxGain = null;

        let unlocked = false;
        let ambientShouldPlay = false;
        let ambientPaused = false;
        let ambientElement = null;
        let ambientReady = false;
        let ambientFailed = false;

        // Procedural fallback jungle ambience nodes (created only if mp3 unavailable)
        let fallbackAmbience = null;
        let chirpTimer = null;

        // Loaded HTMLAudio SFX templates & availability tracking
        const sfxTemplates = {};
        const sfxReady = {};
        const lastPlayedAt = {};
        const activeCounts = {};

        function getEffectiveMusicVolume() {
            const s = saveData.settings;
            return s.muted ? 0 : s.masterVolume * s.musicVolume;
        }

        function getEffectiveSfxVolume() {
            const s = saveData.settings;
            return s.muted ? 0 : s.masterVolume * s.sfxVolume;
        }

        function ensureContext() {
            if (!ctxAudio && (window.AudioContext || window.webkitAudioContext)) {
                try {
                    const Ctx = window.AudioContext || window.webkitAudioContext;
                    ctxAudio = new Ctx();
                    masterGain = ctxAudio.createGain();
                    musicGain = ctxAudio.createGain();
                    sfxGain = ctxAudio.createGain();
                    musicGain.connect(masterGain);
                    sfxGain.connect(masterGain);
                    masterGain.connect(ctxAudio.destination);
                    applyVolumes();
                } catch (_err) {
                    ctxAudio = null;
                }
            }
            if (ctxAudio && (ctxAudio.state === "suspended" || ctxAudio.state === "interrupted") && unlocked) {
                ctxAudio.resume().catch(() => {});
            }
            return ctxAudio;
        }

        function init() {
            // Prepare HTML5 ambient audio element
            try {
                const amb = new Audio(AUDIO_PATHS.ambient);
                amb.loop = true;
                amb.preload = "auto";
                amb.volume = getEffectiveMusicVolume();
                amb.addEventListener("canplay", () => {
                    ambientReady = true;
                    ambientFailed = false;
                    stopFallbackAmbience();
                    if (ambientShouldPlay && !ambientPaused && unlocked) {
                        amb.play().catch(() => {});
                    }
                }, { once: true });
                amb.addEventListener("error", () => {
                    ambientReady = false;
                    ambientFailed = true;
                    if (ambientShouldPlay && !ambientPaused && unlocked) {
                        startFallbackAmbience();
                    }
                }, { once: true });
                ambientElement = amb;
            } catch (_err) {
                ambientFailed = true;
            }

            // Prepare optional SFX file elements (gracefully fall back if missing)
            Object.entries(AUDIO_PATHS).forEach(([key, path]) => {
                if (key === "ambient") return;
                activeCounts[key] = 0;
                lastPlayedAt[key] = 0;
                sfxReady[key] = false;
                try {
                    const el = new Audio();
                    el.preload = "auto";
                    el.addEventListener("canplaythrough", () => {
                        sfxReady[key] = true;
                    }, { once: true });
                    el.addEventListener("error", () => {
                        sfxReady[key] = false;
                    }, { once: true });
                    el.src = path;
                    sfxTemplates[key] = el;
                } catch (_err) {
                    sfxReady[key] = false;
                }
            });
        }

        function unlock() {
            unlocked = true;
            ensureContext();
            applyVolumes();
            if (ambientShouldPlay && !ambientPaused) {
                playAmbient();
            }
        }

        function applyVolumes() {
            const effMusic = getEffectiveMusicVolume();
            const effSfx = getEffectiveSfxVolume();
            const effectiveAmb = ambientPaused ? 0 : effMusic;

            if (ambientElement) {
                ambientElement.volume = Math.max(0, Math.min(1, effectiveAmb));
            }
            if (ctxAudio && masterGain && musicGain && sfxGain) {
                const now = ctxAudio.currentTime;
                masterGain.gain.setTargetAtTime(saveData.settings.muted ? 0 : saveData.settings.masterVolume, now, 0.02);
                musicGain.gain.setTargetAtTime(ambientPaused ? 0 : saveData.settings.musicVolume, now, 0.04);
                sfxGain.gain.setTargetAtTime(saveData.settings.sfxVolume, now, 0.02);
            }
            if (!ambientPaused && ambientShouldPlay && unlocked) {
                if (effMusic > 0 && ambientReady && ambientElement && ambientElement.paused) {
                    ambientElement.play().catch(() => {});
                } else if (effMusic > 0 && ambientFailed && !fallbackAmbience) {
                    startFallbackAmbience();
                }
            }
            // Note: keep effSfx evaluated cleanly
            return effSfx;
        }

        function startFallbackAmbience() {
            if (fallbackAmbience || !unlocked) return;
            const ac = ensureContext();
            if (!ac || !musicGain) return;

            try {
                // Soft filtered brown/pink-ish jungle breeze loop (2s buffer)
                const sampleRate = ac.sampleRate;
                const length = sampleRate * 2;
                const buffer = ac.createBuffer(1, length, sampleRate);
                const data = buffer.getChannelData(0);
                let lastOut = 0;
                for (let i = 0; i < length; i++) {
                    const white = Math.random() * 2 - 1;
                    lastOut = (lastOut + 0.025 * white) / 1.025;
                    data[i] = lastOut * 1.9;
                }

                const src = ac.createBufferSource();
                src.buffer = buffer;
                src.loop = true;

                const filter = ac.createBiquadFilter();
                filter.type = "bandpass";
                filter.frequency.value = 340;
                filter.Q.value = 0.7;

                const breezeGain = ac.createGain();
                breezeGain.gain.value = 0.14;

                // Subtle slow wind swell
                const lfo = ac.createOscillator();
                const lfoGain = ac.createGain();
                lfo.frequency.value = 0.14;
                lfoGain.gain.value = 95;
                lfo.connect(lfoGain);
                lfoGain.connect(filter.frequency);

                src.connect(filter);
                filter.connect(breezeGain);
                breezeGain.connect(musicGain);

                src.start();
                lfo.start();

                fallbackAmbience = { src, lfo, filter, breezeGain };

                // Occasional gentle distant jungle flute/bird chime
                chirpTimer = window.setInterval(() => {
                    if (ambientPaused || !ambientShouldPlay || saveData.settings.muted) return;
                    if (getEffectiveMusicVolume() <= 0.01) return;
                    const ac2 = ensureContext();
                    if (!ac2 || !musicGain || ac2.state !== "running") return;
                    const baseFreq = 620 + Math.random() * 280;
                    const t = ac2.currentTime;
                    const osc = ac2.createOscillator();
                    const g = ac2.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(baseFreq, t);
                    osc.frequency.exponentialRampToValueAtTime(baseFreq * (Math.random() > 0.5 ? 1.18 : 0.88), t + 0.24);
                    g.gain.setValueAtTime(0.0001, t);
                    g.gain.linearRampToValueAtTime(0.032, t + 0.06);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
                    osc.connect(g);
                    g.connect(musicGain);
                    osc.start(t);
                    osc.stop(t + 0.45);
                }, 4600);
            } catch (_err) {
                fallbackAmbience = null;
            }
        }

        function stopFallbackAmbience() {
            if (chirpTimer !== null) {
                clearInterval(chirpTimer);
                chirpTimer = null;
            }
            if (fallbackAmbience) {
                try { fallbackAmbience.src.stop(); } catch (_e) {}
                try { fallbackAmbience.lfo.stop(); } catch (_e) {}
                fallbackAmbience = null;
            }
        }

        function playAmbient() {
            ambientShouldPlay = true;
            ambientPaused = false;
            applyVolumes();

            if (!unlocked) return;
            if (saveData.settings.muted || saveData.settings.musicVolume <= 0 || saveData.settings.masterVolume <= 0) {
                return;
            }

            if (ambientReady && ambientElement) {
                ambientElement.play().catch(() => {
                    if (ambientShouldPlay && !ambientPaused) startFallbackAmbience();
                });
            } else if (ambientFailed) {
                startFallbackAmbience();
            } else if (ambientElement) {
                // Trigger load on mobile browsers that defer preload until a user gesture
                ambientElement.play().catch(() => {});
            }
        }

        function pauseAmbient() {
            ambientPaused = true;
            if (ambientElement && !ambientElement.paused) {
                ambientElement.pause();
            }
            if (ctxAudio && musicGain) {
                musicGain.gain.setTargetAtTime(0, ctxAudio.currentTime, 0.03);
            }
        }

        function resumeAmbient() {
            if (!ambientShouldPlay) return;
            ambientPaused = false;
            applyVolumes();
            if (!unlocked || saveData.settings.muted || saveData.settings.musicVolume <= 0) return;

            if (ambientReady && ambientElement) {
                ambientElement.play().catch(() => {});
            } else if (ambientFailed) {
                startFallbackAmbience();
            }
        }

        function stopAmbient() {
            ambientShouldPlay = false;
            ambientPaused = false;
            if (ambientElement) {
                ambientElement.pause();
                try { ambientElement.currentTime = 0; } catch (_e) {}
            }
            stopFallbackAmbience();
        }

        function playTone(freq, endFreq, duration, type = "sine", volume = 0.14, delay = 0) {
            const ac = ensureContext();
            if (!ac || !sfxGain) return;
            const t = ac.currentTime + delay;
            const osc = ac.createOscillator();
            const g = ac.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, t);
            if (endFreq && endFreq !== freq) {
                osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
            }
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(volume, t + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
            osc.connect(g);
            g.connect(sfxGain);
            osc.start(t);
            osc.stop(t + duration + 0.03);
        }

        function playFallbackSfx(name) {
            switch (name) {
                case "jump":
                    playTone(255, 540, 0.14, "triangle", 0.15);
                    break;
                case "land":
                    playTone(135, 62, 0.09, "sine", 0.12);
                    break;
                case "crystal":
                    playTone(587.33, 587.33, 0.15, "triangle", 0.15, 0);
                    playTone(880, 880, 0.18, "triangle", 0.15, 0.065);
                    playTone(1174.66, 1396.91, 0.34, "sine", 0.17, 0.13);
                    break;
                case "click":
                    playTone(460, 620, 0.055, "triangle", 0.11);
                    break;
                case "enemyDefeat":
                    playTone(190, 82, 0.11, "triangle", 0.16, 0);
                    playTone(420, 820, 0.14, "sine", 0.14, 0.04);
                    break;
                case "bushRustle":
                    playTone(220, 150, 0.09, "sine", 0.06, 0);
                    playTone(320, 210, 0.08, "triangle", 0.05, 0.03);
                    break;
                case "alert":
                    playTone(540, 680, 0.09, "triangle", 0.09, 0);
                    break;
                case "waystone":
                    playTone(392, 523.25, 0.2, "triangle", 0.14, 0);
                    playTone(523.25, 783.99, 0.28, "sine", 0.15, 0.09);
                    break;
                case "hurt":
                    playTone(215, 72, 0.25, "sawtooth", 0.14);
                    break;
                case "win":
                    [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
                        playTone(note, note, 0.28, "triangle", 0.16, idx * 0.095);
                    });
                    break;
                case "gameOver":
                    playTone(280, 140, 0.28, "sawtooth", 0.13, 0);
                    playTone(165, 60, 0.48, "triangle", 0.16, 0.2);
                    break;
                default:
                    break;
            }
        }

        function play(name) {
            if (!unlocked) unlock();
            const effSfx = getEffectiveSfxVolume();
            if (effSfx <= 0.001) return;

            const now = performance.now();
            const minGap = COOLDOWNS_MS[name] || 60;
            if (lastPlayedAt[name] && now - lastPlayedAt[name] < minGap) {
                return; // Prevent rapid repetition / buzzing
            }

            const maxVoices = MAX_VOICES[name] || 2;
            if ((activeCounts[name] || 0) >= maxVoices) {
                return; // Prevent excessive overlapping sounds
            }

            lastPlayedAt[name] = now;

            if (sfxReady[name] && sfxTemplates[name]) {
                try {
                    const inst = sfxTemplates[name].cloneNode();
                    inst.volume = Math.max(0, Math.min(1, effSfx));
                    activeCounts[name] = (activeCounts[name] || 0) + 1;
                    const done = () => {
                        activeCounts[name] = Math.max(0, (activeCounts[name] || 1) - 1);
                    };
                    inst.addEventListener("ended", done, { once: true });
                    inst.addEventListener("error", done, { once: true });
                    inst.play().catch(() => {
                        done();
                        playFallbackSfx(name);
                    });
                    return;
                } catch (_err) {
                    // Fall through to synthesized SFX
                }
            }

            playFallbackSfx(name);
        }

        return {
            init,
            unlock,
            applyVolumes,
            playAmbient,
            pauseAmbient,
            resumeAmbient,
            stopAmbient,
            play
        };
    })();

    // ========================================================
    // 6. Asset Preloader & Derived Visual Layers
    // ========================================================

    const assets = {
        loaded: false,
        loading: false,
        explorerRaw: null,
        explorerClean: null,
        background: null,
        bgFarCanvas: null,
        bgMidCanvas: null,
        bgCanopyLeft: null,
        bgCanopyRight: null,
        crystals: null
    };

    let stonePatterns = {};

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.decoding = "async";
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load ${src}`));
            img.src = src;
        });
    }

    function buildDerivedAssets() {
        // 1. Clean explorer sprite sheet copy (masks the 2 tiny stray label tips)
        const expCanvas = document.createElement("canvas");
        expCanvas.width = assets.explorerRaw.naturalWidth;
        expCanvas.height = assets.explorerRaw.naturalHeight;
        const eCtx = expCanvas.getContext("2d");
        eCtx.drawImage(assets.explorerRaw, 0, 0);
        for (const mask of EXPLORER_LABEL_MASKS) {
            eCtx.clearRect(mask.x, mask.y, mask.w, mask.h);
        }
        assets.explorerClean = expCanvas;

        // 2. Derived multi-layer parallax canvases from jungle-background.webp
        const bgW = assets.background.naturalWidth;
        const bgH = assets.background.naturalHeight;

        const far = document.createElement("canvas");
        far.width = VIEW_W;
        far.height = VIEW_H;
        const fCtx = far.getContext("2d");
        fCtx.drawImage(
            assets.background,
            Math.floor(bgW * 0.34), 0, Math.floor(bgW * 0.66), Math.floor(bgH * 0.78),
            0, 0, VIEW_W, VIEW_H
        );
        const farHaze = fCtx.createLinearGradient(0, 0, 0, VIEW_H);
        farHaze.addColorStop(0, "rgba(175, 224, 210, 0.22)");
        farHaze.addColorStop(0.55, "rgba(130, 185, 165, 0.26)");
        farHaze.addColorStop(1, "rgba(16, 48, 36, 0.72)");
        fCtx.fillStyle = farHaze;
        fCtx.fillRect(0, 0, VIEW_W, VIEW_H);
        assets.bgFarCanvas = far;

        const midScale = VIEW_H / bgH;
        const midW = Math.round(bgW * midScale);
        const mid = document.createElement("canvas");
        mid.width = midW;
        mid.height = VIEW_H;
        const mCtx = mid.getContext("2d");
        mCtx.drawImage(assets.background, 0, 0, midW, VIEW_H);
        const midTint = mCtx.createLinearGradient(0, 0, 0, VIEW_H);
        midTint.addColorStop(0, "rgba(12, 34, 26, 0.14)");
        midTint.addColorStop(0.65, "rgba(10, 30, 22, 0.22)");
        midTint.addColorStop(1, "rgba(8, 22, 16, 0.56)");
        mCtx.fillStyle = midTint;
        mCtx.fillRect(0, 0, midW, VIEW_H);
        const edgeFadeL = mCtx.createLinearGradient(0, 0, 48, 0);
        edgeFadeL.addColorStop(0, "rgba(22, 54, 42, 0.34)");
        edgeFadeL.addColorStop(1, "rgba(22, 54, 42, 0)");
        mCtx.fillStyle = edgeFadeL;
        mCtx.fillRect(0, 0, 48, VIEW_H);
        const edgeFadeR = mCtx.createLinearGradient(midW - 48, 0, midW, 0);
        edgeFadeR.addColorStop(0, "rgba(22, 54, 42, 0)");
        edgeFadeR.addColorStop(1, "rgba(22, 54, 42, 0.34)");
        mCtx.fillStyle = edgeFadeR;
        mCtx.fillRect(midW - 48, 0, 48, VIEW_H);
        assets.bgMidCanvas = mid;

        const capW = 260;
        const capH = 140;
        const leftCap = document.createElement("canvas");
        leftCap.width = capW;
        leftCap.height = capH;
        const lc = leftCap.getContext("2d");
        lc.drawImage(assets.background, 0, 0, 420, 220, 0, 0, capW, capH);
        lc.globalCompositeOperation = "destination-in";
        const lg = lc.createRadialGradient(0, 0, 18, 0, 0, 132);
        lg.addColorStop(0, "rgba(0,0,0,0.85)");
        lg.addColorStop(0.6, "rgba(0,0,0,0.38)");
        lg.addColorStop(1, "rgba(0,0,0,0)");
        lc.fillStyle = lg;
        lc.fillRect(0, 0, capW, capH);
        assets.bgCanopyLeft = leftCap;

        const rightCap = document.createElement("canvas");
        rightCap.width = capW;
        rightCap.height = capH;
        const rc = rightCap.getContext("2d");
        rc.drawImage(assets.background, bgW - 360, 0, 360, 195, 0, 0, capW, capH);
        rc.globalCompositeOperation = "destination-in";
        const rg = rc.createRadialGradient(capW, 0, 18, capW, 0, 132);
        rg.addColorStop(0, "rgba(0,0,0,0.85)");
        rg.addColorStop(0.6, "rgba(0,0,0,0.38)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        rc.fillStyle = rg;
        rc.fillRect(0, 0, capW, capH);
        assets.bgCanopyRight = rightCap;

        // 3. Procedural warm sandstone-olive masonry pattern
        const stone = document.createElement("canvas");
        stone.width = 96;
        stone.height = 64;
        const sCtx = stone.getContext("2d");
        sCtx.fillStyle = "#353129";
        sCtx.fillRect(0, 0, 96, 64);

        const bricks = [
            { x: 0,  y: 0,  w: 46, h: 30, c: "#665c4a" },
            { x: 48, y: 0,  w: 46, h: 30, c: "#5d5443" },
            { x: 0,  y: 32, w: 22, h: 30, c: "#554d3e" },
            { x: 24, y: 32, w: 46, h: 30, c: "#695f4c" },
            { x: 72, y: 32, w: 24, h: 30, c: "#524a3b" }
        ];
        for (const b of bricks) {
            sCtx.fillStyle = b.c;
            sCtx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
            sCtx.fillStyle = "rgba(232, 218, 178, 0.16)";
            sCtx.fillRect(b.x + 1, b.y + 1, b.w - 2, 3);
            sCtx.fillStyle = "rgba(22, 18, 12, 0.34)";
            sCtx.fillRect(b.x + 1, b.y + b.h - 4, b.w - 2, 3);
        }
        sCtx.fillStyle = "rgba(96, 134, 62, 0.34)";
        sCtx.fillRect(9, 27, 20, 5);
        sCtx.fillRect(58, 57, 22, 6);
        sCtx.strokeStyle = "rgba(28, 24, 18, 0.42)";
        sCtx.lineWidth = 1.2;
        sCtx.beginPath();
        sCtx.moveTo(32, 7);
        sCtx.lineTo(36, 18);
        sCtx.lineTo(30, 26);
        sCtx.moveTo(64, 39);
        sCtx.lineTo(69, 49);
        sCtx.stroke();

        stonePatterns.ruin = ctx.createPattern(stone, "repeat");
    }

    async function preloadAllAssets() {
        if (assets.loaded) return true;
        if (assets.loading) return false;

        assets.loading = true;
        dom.loadingOverlay.classList.remove("hidden");
        dom.btnRetryLoad.classList.add("hidden");
        dom.assetErrorBanner.classList.add("hidden");
        dom.loadingStatus.textContent = "Loading jungle ruins sprites and scenery...";
        dom.loadingBar.style.width = "0%";
        dom.loadingDetail.textContent = "0%";

        const entries = Object.entries(ASSET_PATHS);
        let done = 0;

        try {
            const results = await Promise.all(
                entries.map(([key, path]) =>
                    loadImage(path).then(img => {
                        done++;
                        const pct = Math.round((done / entries.length) * 100);
                        dom.loadingBar.style.width = `${pct}%`;
                        dom.loadingDetail.textContent = `${pct}%`;
                        return [key, img];
                    })
                )
            );

            const map = Object.fromEntries(results);
            assets.explorerRaw = map.explorer;
            assets.background = map.background;
            assets.crystals = map.crystals;
            buildDerivedAssets();

            assets.loaded = true;
            assets.loading = false;
            dom.loadingOverlay.classList.add("hidden");
            return true;
        } catch (err) {
            assets.loading = false;
            const msg = `Could not load game assets (${err.message}). Make sure the assets/ folder is present.`;
            dom.loadingStatus.textContent = msg;
            dom.btnRetryLoad.classList.remove("hidden");
            dom.assetErrorBanner.textContent = msg;
            dom.assetErrorBanner.classList.remove("hidden");
            return false;
        }
    }

    // ========================================================
    // 7. Runtime State (Single Source of Truth: gameState)
    // ========================================================

    let gameState = GAME_STATES.MENU;
    let rafId = null;
    let lastFrameTime = 0;

    let player = null;
    let crystals = [];
    let secretRelics = [];
    let enemies = [];
    let bushes = [];
    let ruinCovers = [];
    let particles = [];
    let floatingTexts = [];
    let ambientMotes = [];
    let fallingLeaves = [];

    let camera = { x: 0, shakeTime: 0, shakeDuration: 0.28, shakeIntensity: 0 };
    let screenFlash = { color: "rgba(0,0,0,0)", alpha: 0, maxAlpha: 0, time: 0, duration: 0.38 };
    let worldTime = 0;
    let elapsedTime = 0;
    let score = 0;
    let activeCheckpoint = null;     // { id, name, x, y }
    let activatedCheckpoints = new Set();
    let scoredEnemyIds = new Set();  // Prevents duplicate score increments across checkpoint respawns
    let currentZoneId = 0;
    let zoneBanner = { title: "", subtitle: "", time: 0, duration: 2.6 };
    let lastJumpPressed = false;
    let keyboardKeys = new Set();
    let touchKeys = new Set();
    let touchPointers = new Map(); // pointerId -> { key, btn, zone }

    // ========================================================
    // 8. Visual Feedback & Ambient Effects
    // ========================================================

    function triggerShake(duration, intensity) {
        if (isReducedMotion()) return;
        camera.shakeDuration = Math.max(duration, 0.01);
        camera.shakeTime = Math.max(camera.shakeTime, duration);
        camera.shakeIntensity = Math.max(camera.shakeIntensity, intensity);
    }

    function triggerScreenFlash(color, maxAlpha = 0.28, duration = 0.4) {
        if (isReducedMotion()) return;
        screenFlash.color = color;
        screenFlash.maxAlpha = maxAlpha;
        screenFlash.alpha = maxAlpha;
        screenFlash.time = duration;
        screenFlash.duration = duration;
    }

    function initAmbientEffects() {
        const isMob = DeviceManager.isMobile();
        const moteCount = isMob ? 32 : 56;
        const leafCount = isMob ? 14 : 26;

        ambientMotes = [];
        for (let i = 0; i < moteCount; i++) {
            ambientMotes.push({
                x: Math.random() * WORLD_WIDTH,
                y: 60 + Math.random() * 410,
                r: 1.5 + Math.random() * 2.5,
                speedX: (Math.random() - 0.5) * 18,
                speedY: -6 - Math.random() * 14,
                phase: Math.random() * Math.PI * 2,
                gold: Math.random() > 0.35
            });
        }

        fallingLeaves = [];
        for (let i = 0; i < leafCount; i++) {
            fallingLeaves.push({
                x: Math.random() * WORLD_WIDTH,
                y: Math.random() * VIEW_H,
                size: 4 + Math.random() * 5,
                vy: 20 + Math.random() * 26,
                swayAmp: 18 + Math.random() * 24,
                swaySpeed: 1.2 + Math.random() * 1.4,
                phase: Math.random() * Math.PI * 2,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 2.8,
                color: Math.random() > 0.45 ? "#78b853" : "#b8cf5c"
            });
        }
    }

    function spawnBurst(x, y, color, count, speedMin = 60, speedMax = 210, kind = "spark") {
        const actualCount = isReducedMotion() ? Math.min(4, Math.ceil(count * 0.25)) : count;
        for (let i = 0; i < actualCount; i++) {
            const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.45;
            const speed = (speedMin + Math.random() * (speedMax - speedMin)) * (isReducedMotion() ? 0.55 : 1);
            particles.push({
                kind,
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - (kind === "dust" ? 24 : 36),
                life: 0,
                maxLife: isReducedMotion() ? 0.3 : 0.45 + Math.random() * 0.4,
                size: 3 + Math.random() * 4,
                color,
                gravity: kind === "dust" ? 140 : 250
            });
        }
    }

    function spawnRing(x, y, color) {
        if (isReducedMotion()) return;
        particles.push({
            kind: "ring",
            x,
            y,
            vx: 0,
            vy: 0,
            life: 0,
            maxLife: 0.46,
            size: 12,
            color,
            gravity: 0
        });
    }

    function spawnDust(x, y, count = 6, scale = 1) {
        const actualCount = isReducedMotion() ? Math.min(2, Math.ceil(count * 0.35)) : count;
        for (let i = 0; i < actualCount; i++) {
            particles.push({
                kind: "dust",
                x: x + (Math.random() - 0.5) * 20 * scale,
                y: y - 2,
                vx: (Math.random() - 0.5) * 85 * scale,
                vy: (-22 - Math.random() * 52) * scale,
                life: 0,
                maxLife: 0.28 + Math.random() * 0.2,
                size: (2.8 + Math.random() * 3.8) * Math.min(scale, 1.35),
                color: "#d2dfb0",
                gravity: 65
            });
        }
    }

    function addFloatingText(x, y, text, color = "#fff4a3") {
        floatingTexts.push({
            x,
            y,
            text,
            color,
            life: 0,
            maxLife: 1.05
        });
    }

    // ========================================================
    // 9. Player & Animation Controller
    // ========================================================

    function createPlayer() {
        return {
            x: 86,
            y: 452 - PHYSICS.standHeight,
            width: 34,
            height: PHYSICS.standHeight,
            vx: 0,
            vy: 0,
            facing: 1,
            grounded: false,
            crouching: false,
            inBush: false,
            hiddenInBush: false,
            climbing: false,
            activeLadder: null,
            running: false,

            coyoteTimer: 0,
            jumpBufferTimer: 0,
            landingSquashTimer: 0,

            hp: MAX_HP,
            hurtTimer: 0,
            invulnTimer: 0,

            dying: false,
            deathTimer: 0,
            deathReason: "",

            anim: "idle",
            animFrame: 0,
            animTimer: 0
        };
    }

    function canStandUp() {
        const feetY = player.y + player.height;
        const standTop = feetY - PHYSICS.standHeight;
        for (const plat of PLATFORMS) {
            if (plat.oneWay) continue;
            const overlapX = player.x + player.width > plat.x + 2 && player.x < plat.x + plat.width - 2;
            const overlapY = standTop < plat.y + plat.height && feetY > plat.y;
            if (overlapX && overlapY) {
                return false;
            }
        }
        return true;
    }

    function applyCrouchState(wantCrouch) {
        const feetY = player.y + player.height;
        const mustStayCrouched = player.crouching && !canStandUp();
        const nextCrouch = wantCrouch || mustStayCrouched;
        const nextHeight = nextCrouch ? PHYSICS.crouchHeight : PHYSICS.standHeight;

        if (player.height !== nextHeight) {
            player.height = nextHeight;
            player.y = feetY - nextHeight;
        }
        player.crouching = nextCrouch;
    }

    function setPlayerAnimation(nextAnim, resetFrame = false) {
        if (player.anim !== nextAnim || resetFrame) {
            player.anim = nextAnim;
            player.animFrame = 0;
            player.animTimer = 0;
        }
    }

    function updatePlayerAnimation(dt) {
        // Strict priority: Death > Hurt > Climb > Jump/Fall > Land Squash > Crouch > Run > Walk > Idle
        let desired = "idle";

        if (player.dying) {
            desired = "death";
        } else if (player.hurtTimer > 0) {
            desired = "hurt";
        } else if (player.climbing) {
            desired = "climb";
        } else if (!player.grounded) {
            desired = player.vy < 130 ? "jump" : "fall";
        } else if (player.landingSquashTimer > 0 && Math.abs(player.vx) < 25) {
            desired = "jump";
        } else if (player.crouching) {
            desired = "crouch";
        } else if (Math.abs(player.vx) > 25) {
            desired = Math.abs(player.vx) > PHYSICS.walkSpeed + 35 ? "run" : "walk";
        } else {
            desired = "idle";
        }

        if (player.anim !== desired) {
            setPlayerAnimation(desired, true);
        }

        const def = EXPLORER_ANIMS[player.anim];
        const frameDuration = 1 / def.fps;

        if (player.anim === "jump") {
            if (player.grounded && player.landingSquashTimer > 0) {
                player.animFrame = 3; // Landing crouch squash
                return;
            }
            player.animFrame = player.vy < -230 ? 1 : 2;
            return;
        }

        if (player.anim === "crouch") {
            if (Math.abs(player.vx) > 12) {
                player.animTimer += dt;
                if (player.animTimer >= 0.14) {
                    player.animTimer -= 0.14;
                    player.animFrame = player.animFrame === 2 ? 1 : 2;
                }
            } else {
                player.animTimer += dt;
                if (player.animTimer >= frameDuration) {
                    player.animTimer -= frameDuration;
                    player.animFrame = Math.min(player.animFrame + 1, def.frames.length - 1);
                }
            }
            return;
        }

        if (player.anim === "climb") {
            if (Math.abs(player.vy) > 10) {
                player.animTimer += dt;
                if (player.animTimer >= frameDuration) {
                    player.animTimer -= frameDuration;
                    player.animFrame = (player.animFrame + 1) % def.frames.length;
                }
            }
            return;
        }

        player.animTimer += dt;
        if (player.animTimer >= frameDuration) {
            player.animTimer -= frameDuration;
            if (def.loop) {
                player.animFrame = (player.animFrame + 1) % def.frames.length;
            } else {
                player.animFrame = Math.min(player.animFrame + 1, def.frames.length - 1);
            }
        }
    }

    // ========================================================
    // 10. Accessible Keyboard & Multi-Touch Input
    // ========================================================

    function isInteractiveTarget(el) {
        if (!el || !el.tagName) return false;
        const tag = el.tagName.toLowerCase();
        return tag === "button" || tag === "input" || tag === "select" || tag === "textarea" || tag === "a";
    }

    function isDown(...names) {
        return names.some(n => keyboardKeys.has(n) || touchKeys.has(n));
    }

    function handleKeyDown(event) {
        const key = event.key.toLowerCase();
        const onControl = isInteractiveTarget(event.target);

        // Unlock audio on first gesture
        AudioManager.unlock();

        // Allow Escape to close open menu panels or toggle Pause cleanly
        if (key === "escape" && !event.repeat) {
            if (gameState === GAME_STATES.MENU) {
                let closed = false;
                if (!dom.instructions.classList.contains("hidden")) {
                    toggleInstructions(false);
                    closed = true;
                }
                if (!dom.settingsPanel.classList.contains("hidden")) {
                    toggleSettings(false);
                    closed = true;
                }
                if (closed) {
                    AudioManager.play("click");
                    dom.btnStart.focus();
                }
                return;
            }
            if (gameState === GAME_STATES.PLAYING) {
                pauseGame();
                return;
            }
            if (gameState === GAME_STATES.PAUSED) {
                resumeGame();
                return;
            }
        }

        // Allow P to toggle Pause/Resume even when a modal button has focus
        // (still skip if user is typing in a text field / select)
        const tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : "";
        const isTextEntry = tag === "textarea" || tag === "select" || (tag === "input" && event.target.type !== "range");
        if (key === "p" && !event.repeat && !isTextEntry) {
            if (gameState === GAME_STATES.PLAYING) {
                pauseGame();
                return;
            }
            if (gameState === GAME_STATES.PAUSED) {
                resumeGame();
                return;
            }
        }

        // Never hijack movement/jump keys while user interacts with sliders, buttons, or links
        if (onControl) {
            return;
        }

        if (gameState === GAME_STATES.PLAYING && ["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
            event.preventDefault();
        }

        keyboardKeys.add(key);

        if (gameState === GAME_STATES.PLAYING && !event.repeat) {
            if (key === " " || key === "w" || key === "arrowup") {
                if (player && !player.dying) {
                    player.jumpBufferTimer = PHYSICS.jumpBufferTime;
                }
            }
        }
    }

    function handleKeyUp(event) {
        keyboardKeys.delete(event.key.toLowerCase());
    }

    function clearTouchInputs() {
        touchPointers.forEach(({ btn }) => {
            if (btn) btn.classList.remove("active");
        });
        touchPointers.clear();
        touchKeys.clear();
        document.querySelectorAll(".touch-btn.active").forEach(b => b.classList.remove("active"));
    }

    function clearAllInputs() {
        keyboardKeys.clear();
        clearTouchInputs();
    }

    function handleWindowBlur() {
        clearAllInputs();
        if (gameState === GAME_STATES.PLAYING) {
            pauseGame();
        }
    }

    function handleVisibilityChange() {
        if (document.hidden) {
            clearAllInputs();
            AudioManager.pauseAmbient();
            if (gameState === GAME_STATES.PLAYING) {
                pauseGame();
            }
        } else if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.MENU) {
            AudioManager.resumeAmbient();
        }
    }

    function syncTouchKeyFromPointers() {
        touchKeys.clear();
        document.querySelectorAll(".touch-btn").forEach(b => b.classList.remove("active"));
        touchPointers.forEach(({ key, btn }) => {
            touchKeys.add(key);
            if (btn) btn.classList.add("active");
        });
    }

    function findDpadButtonAtPoint(x, y) {
        if (!dom.touchDpad) return null;
        const buttons = dom.touchDpad.querySelectorAll(".touch-btn");
        let closest = null;
        let bestDist = Infinity;
        for (const btn of buttons) {
            const r = btn.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const dist = Math.hypot(x - cx, y - cy);
            const maxDist = Math.max(48, r.width * 0.92);
            if (dist <= maxDist && dist < bestDist) {
                bestDist = dist;
                closest = btn;
            }
        }
        return closest;
    }

    function bindTouchControls() {
        if (dom.touchControls) {
            dom.touchControls.addEventListener("contextmenu", e => e.preventDefault());
            // Prevent iOS Safari bounce-scrolling & double-tap zoom while playing
            dom.touchControls.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
            dom.touchControls.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
        }
        if (dom.canvasWrapper) {
            dom.canvasWrapper.addEventListener("touchmove", e => {
                if (gameState === GAME_STATES.PLAYING) e.preventDefault();
            }, { passive: false });
            dom.canvasWrapper.addEventListener("contextmenu", e => {
                if (DeviceManager.isMobile()) e.preventDefault();
            });
        }

        // Thumb-slide enabled 4-way diamond directional pad (Up / Left / Right / Down)
        if (dom.touchDpad) {
            const handleDpadDown = (e) => {
                e.preventDefault();
                AudioManager.unlock();
                if (dom.touchDpad.setPointerCapture && e.pointerId !== undefined) {
                    try { dom.touchDpad.setPointerCapture(e.pointerId); } catch (_err) {}
                }
                const targetBtn = findDpadButtonAtPoint(e.clientX, e.clientY);
                if (targetBtn) {
                    touchPointers.set(e.pointerId, {
                        key: targetBtn.dataset.key,
                        btn: targetBtn,
                        zone: "move"
                    });
                    syncTouchKeyFromPointers();
                }
            };

            const handleDpadMove = (e) => {
                const entry = touchPointers.get(e.pointerId);
                if (!entry || entry.zone !== "move") return;
                e.preventDefault();
                const nextBtn = findDpadButtonAtPoint(e.clientX, e.clientY);
                if (nextBtn && nextBtn.dataset.key !== entry.key) {
                    entry.key = nextBtn.dataset.key;
                    entry.btn = nextBtn;
                    syncTouchKeyFromPointers();
                }
            };

            const handleDpadUp = (e) => {
                if (!touchPointers.has(e.pointerId)) return;
                e.preventDefault();
                touchPointers.delete(e.pointerId);
                syncTouchKeyFromPointers();
            };

            dom.touchDpad.addEventListener("pointerdown", handleDpadDown);
            dom.touchDpad.addEventListener("pointermove", handleDpadMove);
            dom.touchDpad.addEventListener("pointerup", handleDpadUp);
            dom.touchDpad.addEventListener("pointercancel", handleDpadUp);
            dom.touchDpad.addEventListener("lostpointercapture", handleDpadUp);
        }

        // Independent multi-touch curved-arc buttons (Climb, Crouch, Run, Jump)
        const actionButtons = document.querySelectorAll(".touch-actions .touch-btn");
        actionButtons.forEach(btn => {
            const key = btn.dataset.key;

            const press = (e) => {
                e.preventDefault();
                AudioManager.unlock();
                if (btn.setPointerCapture && e.pointerId !== undefined) {
                    try { btn.setPointerCapture(e.pointerId); } catch (_err) {}
                }
                touchPointers.set(e.pointerId, { key, btn, zone: "action" });
                syncTouchKeyFromPointers();
                if (key === " " && gameState === GAME_STATES.PLAYING && player && !player.dying) {
                    player.jumpBufferTimer = PHYSICS.jumpBufferTime;
                }
            };

            const release = (e) => {
                if (!touchPointers.has(e.pointerId)) return;
                e.preventDefault();
                touchPointers.delete(e.pointerId);
                syncTouchKeyFromPointers();
            };

            btn.addEventListener("pointerdown", press);
            btn.addEventListener("pointerup", release);
            btn.addEventListener("pointercancel", release);
            btn.addEventListener("lostpointercapture", release);
        });
    }

    // ========================================================
    // 11. Physics, Collision & World Interactions
    // ========================================================

    function findOverlappingLadder(p) {
        const centerX = p.x + p.width / 2;
        const footY = p.y + p.height;
        for (const ladder of LADDERS) {
            const insideX = centerX >= ladder.x - 10 && centerX <= ladder.x + ladder.width + 10;
            const insideY = footY >= ladder.y && p.y <= ladder.y + ladder.height + 6;
            if (insideX && insideY) return ladder;
        }
        return null;
    }

    function triggerDamage(reason, sourceX) {
        if (player.dying || player.invulnTimer > 0) return;

        player.hp = Math.max(0, player.hp - 1);
        player.hurtTimer = PHYSICS.hurtDuration;
        player.invulnTimer = PHYSICS.invulnDuration;
        player.climbing = false;
        player.activeLadder = null;
        if (canStandUp()) {
            applyCrouchState(false);
        }

        const dir = (player.x + player.width / 2) >= sourceX ? 1 : -1;
        player.vx = dir * 190;
        player.vy = -310;
        player.grounded = false;

        triggerShake(0.28, 7);
        triggerScreenFlash("rgba(255, 76, 68, 1)", 0.3, 0.36);

        spawnBurst(player.x + player.width / 2, player.y + player.height / 2, "#ff7259", 18, 70, 220);
        addFloatingText(player.x + player.width / 2, player.y - 10, "-1 HP", "#ff9e9e");
        AudioManager.play("hurt");
        updateHeartsUI(true);
        announce(`Took damage! ${player.hp} of ${MAX_HP} hearts remaining.`);

        if (player.hp <= 0) {
            player.vy = -120;
            beginDeath(reason);
        } else {
            setPlayerAnimation("hurt", true);
        }
    }

    function beginDeath(reason) {
        if (player.dying) return;
        player.dying = true;
        player.deathTimer = PHYSICS.deathDelay;
        player.deathReason = reason;
        player.climbing = false;
        if (canStandUp()) {
            applyCrouchState(false);
        }
        player.vx = 0;
        player.vy = Math.min(player.vy, 0);
        triggerShake(0.32, 7.5);
        triggerScreenFlash("rgba(255, 65, 65, 1)", 0.34, 0.55);
        setPlayerAnimation("death", true);
        AudioManager.pauseAmbient();
        AudioManager.play("gameOver");
    }

    function updatePlayerPhysics(dt) {
        if (player.dying) {
            player.deathTimer -= dt;
            if (!player.grounded && player.y < VIEW_H + 10) {
                const prevBottom = player.y + player.height;
                player.vy = Math.min(PHYSICS.maxFallSpeed, player.vy + PHYSICS.gravity * dt);
                player.y += player.vy * dt;
                const currBottom = player.y + player.height;
                for (const plat of PLATFORMS) {
                    if (
                        player.x + player.width > plat.x + 2 &&
                        player.x < plat.x + plat.width - 2 &&
                        player.vy >= 0 &&
                        prevBottom <= plat.y + 12 &&
                        currBottom >= plat.y
                    ) {
                        player.y = plat.y - player.height;
                        player.vy = 0;
                        player.grounded = true;
                        spawnDust(player.x + player.width / 2, plat.y, 7, 1.15);
                        break;
                    }
                }
            }
            updatePlayerAnimation(dt);
            if (player.deathTimer <= 0) {
                endGame(GAME_STATES.LOST, "GAME OVER", player.deathReason);
            }
            return;
        }

        if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
        if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
        if (player.coyoteTimer > 0) player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
        if (player.jumpBufferTimer > 0) player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
        if (player.landingSquashTimer > 0) player.landingSquashTimer = Math.max(0, player.landingSquashTimer - dt);

        const moveLeft = isDown("arrowleft", "a");
        const moveRight = isDown("arrowright", "d");
        const moveUp = isDown("arrowup", "w");
        const moveDown = isDown("arrowdown", "s");
        const jumpHeld = isDown(" ", "arrowup", "w");
        const shiftHeld = isDown("shift");

        const inputX = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
        const ladder = findOverlappingLadder(player);

        if (!player.climbing && ladder && player.hurtTimer <= 0.12) {
            const footY = player.y + player.height;
            const wantsUp = moveUp && footY > ladder.y + 8;
            const wantsDown = moveDown && footY < ladder.y + ladder.height - 6;
            if ((wantsUp || wantsDown) && canStandUp()) {
                applyCrouchState(false);
                player.climbing = true;
                player.activeLadder = ladder;
                player.grounded = false;
                player.vx = 0;
                player.vy = 0;
                player.x = ladder.x + ladder.width / 2 - player.width / 2;
            }
        }

        // Ladder Climbing
        if (player.climbing && player.activeLadder) {
            const lad = player.activeLadder;
            const climbInputY = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);
            player.vy = climbInputY * PHYSICS.climbSpeed;
            player.vx = 0;
            player.y += player.vy * dt;
            player.x = lad.x + lad.width / 2 - player.width / 2;

            if (isDown(" ") && !lastJumpPressed) {
                player.climbing = false;
                player.activeLadder = null;
                player.vy = PHYSICS.jumpVelocity * 0.92;
                player.vx = inputX * PHYSICS.walkSpeed;
                if (inputX !== 0) player.facing = inputX;
                spawnDust(player.x + player.width / 2, player.y + player.height, 5, 0.9);
                AudioManager.play("jump");
            } else if (player.y + player.height <= lad.y) {
                player.y = lad.y - player.height;
                player.vy = 0;
                player.grounded = true;
                player.climbing = false;
                player.activeLadder = null;
            } else if (player.y + player.height >= lad.y + lad.height && moveDown) {
                player.y = lad.y + lad.height - player.height;
                player.vy = 0;
                player.grounded = true;
                player.climbing = false;
                player.activeLadder = null;
            } else if (!findOverlappingLadder(player)) {
                player.climbing = false;
                player.activeLadder = null;
            }

            lastJumpPressed = isDown(" ");
            updatePlayerAnimation(dt);
            return;
        }

        const wasGrounded = player.grounded;

        const wantsCrouch = player.grounded && moveDown && !ladder && player.hurtTimer <= 0;
        applyCrouchState(wantsCrouch);
        player.running = shiftHeld && !player.crouching && inputX !== 0;

        if (player.hurtTimer <= 0.14) {
            const maxMoveSpeed = player.crouching
                ? PHYSICS.crouchSpeed
                : (shiftHeld ? PHYSICS.runSpeed : PHYSICS.walkSpeed);
            const targetSpeed = inputX * maxMoveSpeed;

            const accel = player.grounded
                ? (targetSpeed !== 0 ? PHYSICS.groundAccel : PHYSICS.groundDecel)
                : (targetSpeed !== 0 ? PHYSICS.airAccel : PHYSICS.airDecel);

            if (player.vx < targetSpeed) {
                player.vx = Math.min(targetSpeed, player.vx + accel * dt);
            } else if (player.vx > targetSpeed) {
                player.vx = Math.max(targetSpeed, player.vx - accel * dt);
            }

            if (inputX !== 0) {
                player.facing = inputX;
            }
        }

        const canJump = (player.grounded || player.coyoteTimer > 0) && canStandUp();
        if (player.jumpBufferTimer > 0 && canJump) {
            if (player.crouching) applyCrouchState(false);
            player.vy = PHYSICS.jumpVelocity;
            player.grounded = false;
            player.coyoteTimer = 0;
            player.jumpBufferTimer = 0;
            player.landingSquashTimer = 0;
            spawnDust(player.x + player.width / 2, player.y + player.height, 8, 1.05);
            AudioManager.play("jump");
        }

        // Variable jump height on early release
        if (!jumpHeld && player.vy < -180 && player.hurtTimer <= 0) {
            player.vy += PHYSICS.gravity * (1 / PHYSICS.jumpCutFactor - 1) * dt * 0.45;
        }

        // Horizontal motion + solid side collisions
        const prevX = player.x;
        player.x += player.vx * dt;
        player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x));

        for (const plat of PLATFORMS) {
            if (plat.oneWay) continue;
            if (
                player.x + player.width > plat.x &&
                player.x < plat.x + plat.width &&
                player.y + player.height > plat.y + 6 &&
                player.y < plat.y + plat.height
            ) {
                if (prevX + player.width <= plat.x + 2) {
                    player.x = plat.x - player.width;
                    player.vx = 0;
                } else if (prevX >= plat.x + plat.width - 2) {
                    player.x = plat.x + plat.width;
                    player.vx = 0;
                }
            }
        }

        // Vertical gravity + swept landing collision
        const prevBottom = player.y + player.height;
        player.vy = Math.min(PHYSICS.maxFallSpeed, player.vy + PHYSICS.gravity * dt);
        player.y += player.vy * dt;
        player.grounded = false;

        const currBottom = player.y + player.height;

        for (const plat of PLATFORMS) {
            const overlapsX = player.x + player.width > plat.x + 2 && player.x < plat.x + plat.width - 2;
            if (!overlapsX) continue;

            if (player.vy >= 0 && prevBottom <= plat.y + 10 && currBottom >= plat.y) {
                player.y = plat.y - player.height;
                const impactVy = player.vy;
                player.vy = 0;
                player.grounded = true;
                if (!wasGrounded && impactVy > 200) {
                    player.landingSquashTimer = PHYSICS.landingSquashTime;
                    const puffScale = Math.min(1.45, Math.max(0.75, impactVy / 450));
                    spawnDust(player.x + player.width / 2, plat.y, impactVy > 480 ? 9 : 6, puffScale);
                    AudioManager.play("land");
                }
                break;
            }

            if (!plat.oneWay && player.vy < 0 && player.y <= plat.y + plat.height && prevBottom - player.height >= plat.y + plat.height - 10) {
                player.y = plat.y + plat.height;
                player.vy = 0;
            }
        }

        if (wasGrounded && !player.grounded && player.vy >= 0) {
            player.coyoteTimer = PHYSICS.coyoteTime;
        }

        lastJumpPressed = isDown(" ");
        updatePlayerAnimation(dt);

        if (player.y > VIEW_H + 30) {
            player.hp = 0;
            updateHeartsUI(true);
            player.y = VIEW_H - 12;
            beginDeath("You fell into the misty jungle abyss!");
        }
    }

    function spawnLeafFlutter(x, y, color = "#6ca844", count = 5) {
        if (isReducedMotion()) return;
        for (let i = 0; i < count; i++) {
            particles.push({
                kind: "dust",
                x: x + (Math.random() - 0.5) * 44,
                y: y - 10 - Math.random() * 28,
                vx: (Math.random() - 0.5) * 95,
                vy: -35 - Math.random() * 55,
                life: 0,
                maxLife: 0.45 + Math.random() * 0.25,
                size: 3.4 + Math.random() * 2.8,
                color,
                gravity: 115
            });
        }
    }

    function updateBushesAndCovers(dt) {
        const pCx = player.x + player.width / 2;
        const pCy = player.y + player.height / 2;
        const pBottom = player.y + player.height;
        let insideAnyBush = false;

        for (const b of bushes) {
            const wasInside = b.inside;
            const nearX = Math.abs(pCx - b.x) <= b.w * 0.48;
            const nearY = pBottom >= b.y - b.h + 8 && player.y <= b.y + 4;
            const playerInside = nearX && nearY;
            b.inside = playerInside;

            if (playerInside) {
                insideAnyBush = true;
                if (!wasInside) {
                    b.swayVel += (player.vx >= 0 ? 1 : -1) * 1.15;
                    spawnLeafFlutter(b.x, b.y, b.style === "purple" ? "#b06cd9" : "#77bf49", 6);
                    AudioManager.play("bushRustle");
                } else if (Math.abs(player.vx) > 25 && !isReducedMotion()) {
                    b.swayVel += Math.sin(worldTime * 18) * dt * 2.2;
                }

                if (typeof b.hidesCrystalId === "number") {
                    const c = crystals.find(cr => cr.id === b.hidesCrystalId);
                    if (c && !c.collected && !c.discovered) {
                        c.discovered = true;
                        spawnRing(c.x, c.y, c.color);
                        addFloatingText(c.x, c.y - 34, "DISCOVERED!", c.color);
                        announce(`Hidden ${c.name} discovered behind foliage!`);
                    }
                }
            }

            if (isReducedMotion()) {
                b.sway = 0;
                b.swayVel = 0;
            } else {
                const spring = -28 * b.sway - 6 * b.swayVel;
                b.swayVel += spring * dt;
                b.sway += b.swayVel * dt;
                b.sway = Math.max(-0.22, Math.min(0.22, b.sway));
            }

            const dist = Math.hypot(pCx - b.x, pCy - (b.y - b.h * 0.45));
            const targetAlpha = playerInside
                ? (player.crouching ? 0.44 : 0.36)
                : (typeof b.hidesCrystalId === "number" && dist < 110 ? 0.56 : 0.96);
            b.alpha += (targetAlpha - b.alpha) * Math.min(1, dt * 8);
        }

        for (const rc of ruinCovers) {
            const dist = Math.hypot(pCx - rc.x, pCy - (rc.y - rc.h * 0.45));
            const near = dist < 112;
            if (near && typeof rc.hidesCrystalId === "number") {
                const c = crystals.find(cr => cr.id === rc.hidesCrystalId);
                if (c && !c.collected && !c.discovered) {
                    c.discovered = true;
                    spawnRing(c.x, c.y, c.color);
                    addFloatingText(c.x, c.y - 34, "DISCOVERED!", c.color);
                    announce(`Hidden ${c.name} discovered behind ancient ruins!`);
                }
            }
            const targetAlpha = dist < 70 ? 0.24 : near ? 0.52 : 0.95;
            rc.alpha += (targetAlpha - rc.alpha) * Math.min(1, dt * 7);
        }

        player.inBush = insideAnyBush;
        player.hiddenInBush = insideAnyBush && player.crouching;
    }

    function updateEnemies(dt) {
        const pCx = player.x + player.width / 2;
        const pCy = player.y + player.height / 2;

        for (const e of enemies) {
            if (e.defeated) {
                if (e.defeatTimer > 0) {
                    e.defeatTimer = Math.max(0, e.defeatTimer - dt);
                }
                continue;
            }

            const eCx = e.x + e.width / 2;
            const eCy = e.y + e.height / 2;
            const dx = pCx - eCx;
            const dy = Math.abs(pCy - eCy);
            const inFront = (dx * e.dir) >= 0;

            let rangeMult = inFront ? 1.0 : 0.45;
            let rateMult = player.running ? 1.55 : 1.0;

            if (player.hiddenInBush) {
                rangeMult *= 0.22;
                rateMult *= 0.35;
            } else if (player.crouching) {
                rangeMult *= 0.55;
                rateMult *= 0.45;
            }

            const effectiveRange = e.detectRange * rangeMult;
            const seesPlayer = !player.dying && Math.abs(dx) <= effectiveRange && dy <= 58;

            if (seesPlayer) {
                const prevAwareness = e.awareness;
                e.awareness = Math.min(1, e.awareness + 1.35 * rateMult * dt);
                e.lastSeenX = Math.max(e.minX, Math.min(e.maxX, pCx - e.width / 2));

                if (e.awareness >= 1 && e.aiState !== "investigate") {
                    e.aiState = "investigate";
                    e.investigateTimer = 2.4;
                    if (prevAwareness < 1) {
                        AudioManager.play("alert");
                    }
                } else if (e.aiState === "investigate") {
                    e.investigateTimer = 2.4;
                }
            } else {
                e.awareness = Math.max(0, e.awareness - 0.58 * dt);
            }

            if (e.aiState === "investigate") {
                const toTarget = e.lastSeenX - e.x;
                if (Math.abs(toTarget) > 8) {
                    e.dir = toTarget > 0 ? 1 : -1;
                    e.phase += dt * (e.species === "slime" ? 6.8 : 11.4);
                    e.x += e.dir * (e.speed * 1.28) * dt;
                } else {
                    e.investigateTimer -= dt;
                    if (!isReducedMotion()) {
                        e.dir = Math.sin(worldTime * 4 + e.minX) >= 0 ? 1 : -1;
                    }
                }

                if (!seesPlayer) {
                    e.investigateTimer -= dt * 0.8;
                }
                if (e.investigateTimer <= 0 && !seesPlayer) {
                    e.aiState = "patrol";
                    e.awareness = 0;
                }
            } else {
                e.phase += dt * (e.species === "slime" ? 5.4 : 9.2);
                e.x += e.dir * e.speed * dt;
                if (e.x <= e.minX) {
                    e.x = e.minX;
                    e.dir = 1;
                } else if (e.x >= e.maxX) {
                    e.x = e.maxX;
                    e.dir = -1;
                }
            }

            if (e.x < e.minX) {
                e.x = e.minX;
                if (e.aiState === "patrol") e.dir = 1;
            } else if (e.x > e.maxX) {
                e.x = e.maxX;
                if (e.aiState === "patrol") e.dir = -1;
            }
        }
    }

    function updateZoneBanner(dt) {
        if (zoneBanner.time > 0) {
            zoneBanner.time = Math.max(0, zoneBanner.time - dt);
        }
        const pCx = player.x + player.width / 2;
        const zone = ZONES.find(z => pCx >= z.startX && pCx < z.endX) || ZONES[ZONES.length - 1];
        if (zone && zone.id !== currentZoneId) {
            currentZoneId = zone.id;
            zoneBanner = {
                title: `ZONE ${zone.id}`,
                subtitle: zone.name.toUpperCase(),
                time: 2.5,
                duration: 2.5
            };
            announce(`Entered Zone ${zone.id}: ${zone.name}`);
        }
    }

    function updateWorldInteractions(dt) {
        if (player.dying) return;

        const pCx = player.x + player.width / 2;
        const pCy = player.y + player.height / 2;
        const pBottom = player.y + player.height;
        const prevBottom = pBottom - Math.max(0, player.vy * dt);
        const jumpHeld = isDown(" ", "arrowup", "w");

        // 1. Magical crystals with smooth collection disappearance animation
        for (const crystal of crystals) {
            if (crystal.collected) {
                if (crystal.collectAnim < 1) {
                    crystal.collectAnim = Math.min(1, crystal.collectAnim + dt / 0.36);
                }
                continue;
            }

            const bobAmp = isReducedMotion() ? 3 : 8;
            crystal.y = crystal.baseY + Math.sin(worldTime * 2.7 + crystal.phase) * bobAmp;

            const dx = pCx - crystal.x;
            const dy = pCy - crystal.y;
            if (dx * dx + dy * dy <= 38 * 38) {
                crystal.collected = true;
                crystal.collectAnim = 0.01;
                score += crystal.points;

                spawnRing(crystal.x, crystal.y, crystal.color);
                spawnBurst(crystal.x, crystal.y, crystal.color, 26, 70, 235, "spark");
                addFloatingText(crystal.x, crystal.y - 26, `+${crystal.points}`, crystal.color);
                triggerShake(0.14, 3.2);
                triggerScreenFlash(crystal.flashColor, 0.22, 0.38);

                AudioManager.play("crystal");
                updateCrystalHUD(crystal.slotId);
                updateScoreHUD();

                const collectedCount = crystals.filter(c => c.collected).length;
                if (collectedCount === crystals.length) {
                    announce(`Collected ${crystal.name}! All 3 crystals gathered. The exit portal is awakened!`);
                } else {
                    announce(`Collected ${crystal.name}! ${collectedCount} of 3 crystals found. Score ${score}.`);
                }
            }
        }

        // Optional secret relics hidden inside low crouch-only passages (+300 bonus each)
        for (const r of secretRelics) {
            if (r.collected) {
                if (r.collectAnim < 1) {
                    r.collectAnim = Math.min(1, r.collectAnim + dt / 0.36);
                }
                continue;
            }
            const bobAmp = isReducedMotion() ? 2 : 5;
            r.y = r.baseY + Math.sin(worldTime * 3.0 + r.phase) * bobAmp;
            const dx = pCx - r.x;
            const dy = pCy - r.y;
            if (dx * dx + dy * dy <= 34 * 34) {
                r.collected = true;
                r.collectAnim = 0.01;
                score += r.points;
                spawnRing(r.x, r.y, r.color);
                spawnBurst(r.x, r.y, r.color, 22, 65, 210, "spark");
                addFloatingText(r.x, r.y - 24, `SECRET +${r.points}`, r.color);
                triggerShake(0.14, 3);
                triggerScreenFlash(r.color, 0.2, 0.34);
                AudioManager.play("crystal");
                updateScoreHUD();
                announce(`Secret passage relic found: ${r.name}! Plus ${r.points} bonus points.`);
            }
        }

        // 2. Waystone checkpoints (safe respawn anchors + once-only +100 bonus)
        for (const cp of CHECKPOINTS) {
            if (
                !activatedCheckpoints.has(cp.id) &&
                Math.abs(pCx - cp.x) < 38 &&
                Math.abs(pBottom - cp.y) < 58
            ) {
                activatedCheckpoints.add(cp.id);
                activeCheckpoint = { id: cp.id, name: cp.name, x: cp.x, y: cp.y };
                score += cp.bonus;
                spawnRing(cp.x, cp.y - 34, "#70f5b5");
                spawnBurst(cp.x, cp.y - 34, "#8ff5c6", 20, 50, 175, "spark");
                addFloatingText(cp.x, cp.y - 68, `CHECKPOINT +${cp.bonus}`, "#9effcb");
                triggerScreenFlash("rgba(112, 245, 181, 1)", 0.18, 0.32);
                AudioManager.play("waystone");
                updateScoreHUD();
                announce(`Checkpoint activated: ${cp.name}. Plus ${cp.bonus} points.`);
            }
        }

        // 3. Player <-> Jungle Enemy interaction (fair stomp vs side contact)
        for (const e of enemies) {
            if (e.defeated) continue;

            const overlaps =
                player.x + player.width - 3 > e.x + 2 &&
                player.x + 3 < e.x + e.width - 2 &&
                pBottom > e.y + 2 &&
                player.y + 4 < e.y + e.height;

            if (!overlaps) continue;

            const isStomp = player.vy > 20 && prevBottom <= e.y + e.height * 0.62;
            const eCx = e.x + e.width / 2;
            const eCy = e.y + e.height / 2;

            if (isStomp) {
                e.defeated = true;
                e.defeatTimer = 0.42;

                // Juicy stomp bounce
                player.y = e.y - player.height;
                player.vy = jumpHeld ? -485 : -365;
                player.grounded = false;
                player.coyoteTimer = 0;

                const burstColor = e.species === "slime"
                    ? (e.variant === "teal" ? "#5cf0d8" : "#80e866")
                    : (e.variant === "crimson" ? "#ff7b6b" : e.variant === "amber" ? "#ffcf54" : "#88db67");

                spawnRing(eCx, eCy, burstColor);
                spawnBurst(eCx, eCy, burstColor, 18, 65, 200, "spark");
                triggerShake(0.12, 3.6);
                AudioManager.play("enemyDefeat");

                // Prevent duplicate points if player respawns from a checkpoint
                if (!scoredEnemyIds.has(e.id)) {
                    scoredEnemyIds.add(e.id);
                    score += e.points;
                    addFloatingText(eCx, e.y - 14, `+${e.points}`, "#ffe987");
                    updateScoreHUD();
                    announce(`Defeated ${e.name}! Plus ${e.points} points.`);
                } else {
                    addFloatingText(eCx, e.y - 14, "STOMP!", "#d9f7b2");
                }
            } else {
                // Side / underside bump hurts the player (with forgiving inset hitbox)
                const hurtOverlap =
                    player.x + player.width - 5 > e.x + 5 &&
                    player.x + 5 < e.x + e.width - 5 &&
                    pBottom > e.y + 7 &&
                    player.y + 8 < e.y + e.height;
                if (hurtOverlap) {
                    triggerDamage(`Defeated by a patrolling ${e.name}!`, eCx);
                    break;
                }
            }
        }

        // 4. Ancient glowing spike hazards
        for (const h of HAZARDS) {
            if (
                player.x + player.width - 5 > h.x + 4 &&
                player.x + 5 < h.x + h.width - 4 &&
                pBottom > h.y + 4 &&
                player.y + 10 < h.y + h.height
            ) {
                triggerDamage("You were defeated by the ancient temple spikes!", h.x + h.width / 2);
                break;
            }
        }

        // 5. Exit portal check (requires all 3 crystals)
        if (crystals.every(c => c.collected)) {
            const dx = (pCx - PORTAL.x) / (PORTAL.radiusX + 10);
            const dy = (pCy - PORTAL.y) / (PORTAL.radiusY + 8);
            if (dx * dx + dy * dy <= 1) {
                completeLevel();
            }
        }
    }

    function updateCamera(dt) {
        // Keep explorer smoothly near screen center with subtle directional look-ahead
        const lookAhead = player.facing * (Math.abs(player.vx) > 30 ? 55 : 20);
        const targetX = Math.max(
            0,
            Math.min(WORLD_WIDTH - VIEW_W, player.x + player.width / 2 - VIEW_W * 0.48 + lookAhead)
        );
        const smooth = 1 - Math.exp(-6.8 * dt);
        camera.x += (targetX - camera.x) * smooth;

        if (camera.shakeTime > 0) {
            camera.shakeTime = Math.max(0, camera.shakeTime - dt);
            if (camera.shakeTime === 0) camera.shakeIntensity = 0;
        }
    }

    function updateEffects(dt) {
        if (screenFlash.time > 0) {
            screenFlash.time = Math.max(0, screenFlash.time - dt);
            screenFlash.alpha = screenFlash.maxAlpha * (screenFlash.time / Math.max(0.01, screenFlash.duration));
        } else {
            screenFlash.alpha = 0;
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life += dt;
            if (p.life >= p.maxLife) {
                particles.splice(i, 1);
                continue;
            }
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.kind === "ring") {
                p.size += 118 * dt;
            }
        }

        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            const t = floatingTexts[i];
            t.life += dt;
            t.y -= (isReducedMotion() ? 24 : 42) * dt;
            if (t.life >= t.maxLife) floatingTexts.splice(i, 1);
        }

        if (!isReducedMotion()) {
            for (const m of ambientMotes) {
                m.x += (m.speedX + Math.sin(worldTime * 0.9 + m.phase) * 14) * dt;
                m.y += m.speedY * dt;
                if (m.y < 30) {
                    m.y = VIEW_H - 45;
                    m.x = Math.random() * WORLD_WIDTH;
                }
                if (m.x < 0) m.x += WORLD_WIDTH;
                if (m.x > WORLD_WIDTH) m.x -= WORLD_WIDTH;
            }

            for (const leaf of fallingLeaves) {
                leaf.y += leaf.vy * dt;
                leaf.x += Math.sin(worldTime * leaf.swaySpeed + leaf.phase) * leaf.swayAmp * dt;
                leaf.rot += leaf.rotSpeed * dt;
                if (leaf.y > VIEW_H + 20) {
                    leaf.y = -18;
                    leaf.x = Math.random() * WORLD_WIDTH;
                }
            }
        }
    }

    function update(dt) {
        if (gameState !== GAME_STATES.PLAYING) return;

        worldTime += dt;
        if (!player.dying) {
            elapsedTime += dt;
            dom.hudTime.textContent = formatTime(elapsedTime);
        }

        updatePlayerPhysics(dt);
        if (gameState !== GAME_STATES.PLAYING) return;

        updateBushesAndCovers(dt);
        updateEnemies(dt);
        updateWorldInteractions(dt);
        if (gameState !== GAME_STATES.PLAYING) return;

        updateZoneBanner(dt);
        updateCamera(dt);
        updateEffects(dt);
    }

    // ========================================================
    // 12. Rendering Pipeline
    // ========================================================

    function drawMirroredLayer(imgCanvas, scrollX, alpha = 1) {
        const w = imgCanvas.width;
        const startTile = Math.floor(scrollX / w);
        const endTile = Math.ceil((scrollX + VIEW_W) / w);

        ctx.save();
        ctx.globalAlpha = alpha;
        for (let i = startTile; i <= endTile; i++) {
            const drawX = Math.floor(i * w - scrollX);
            if (Math.abs(i) % 2 === 1) {
                ctx.save();
                ctx.translate(drawX + w, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(imgCanvas, 0, 0);
                ctx.restore();
            } else {
                ctx.drawImage(imgCanvas, drawX, 0);
            }
        }
        ctx.restore();
    }

    function drawBackground() {
        if (cachedGradients.sky) {
            ctx.fillStyle = cachedGradients.sky;
        } else {
            ctx.fillStyle = "#153d31";
        }
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);

        if (assets.bgFarCanvas) {
            drawMirroredLayer(assets.bgFarCanvas, camera.x * 0.14, 0.92);
        }

        ctx.save();
        const rayPulse = isReducedMotion() ? 0.055 : 0.065 + Math.sin(worldTime * 0.55) * 0.02;
        for (let i = 0; i < 4; i++) {
            const rx = ((i * 290 - camera.x * 0.22) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 160;
            const g = ctx.createLinearGradient(rx, 0, rx + 130, VIEW_H);
            g.addColorStop(0, `rgba(255, 240, 172, ${rayPulse * 1.4})`);
            g.addColorStop(0.65, `rgba(220, 245, 180, ${rayPulse * 0.5})`);
            g.addColorStop(1, "rgba(220, 245, 180, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(rx, 0);
            ctx.lineTo(rx + 95, 0);
            ctx.lineTo(rx + 255, VIEW_H);
            ctx.lineTo(rx + 100, VIEW_H);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        if (assets.bgMidCanvas) {
            drawMirroredLayer(assets.bgMidCanvas, camera.x * 0.36, 0.88);
        }

        const mistOffset = isReducedMotion() ? 0 : (worldTime * 22 + camera.x * 0.45) % 960;
        for (let band = 0; band < 2; band++) {
            const my = band === 0 ? 415 : 468;
            const mh = band === 0 ? 110 : 95;
            const mg = ctx.createLinearGradient(0, my, 0, my + mh);
            mg.addColorStop(0, "rgba(185, 232, 212, 0)");
            mg.addColorStop(0.5, band === 0 ? "rgba(180, 228, 206, 0.14)" : "rgba(130, 198, 175, 0.24)");
            mg.addColorStop(1, "rgba(10, 32, 24, 0.45)");
            ctx.fillStyle = mg;
            const wave = isReducedMotion() ? 0 : Math.sin(worldTime * 0.8 + band * 2 + mistOffset * 0.01) * 5;
            ctx.fillRect(-20, my + wave, VIEW_W + 40, mh);
        }
    }

    function drawVines() {
        ctx.save();
        ctx.lineCap = "round";
        for (const v of VINES) {
            if (v.x < camera.x - 80 || v.x > camera.x + VIEW_W + 80) continue;
            const sway = isReducedMotion() ? 0 : Math.sin(worldTime * 1.45 + v.phase) * 9;
            ctx.strokeStyle = "#356632";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(v.x, v.y);
            ctx.quadraticCurveTo(v.x + sway * 0.55, v.y + v.len * 0.5, v.x + sway, v.y + v.len);
            ctx.stroke();

            ctx.fillStyle = "#6ca847";
            for (let s = 0.28; s <= 0.95; s += 0.24) {
                const lx = v.x + sway * s * s;
                const ly = v.y + v.len * s;
                ctx.beginPath();
                ctx.ellipse(lx + (s > 0.5 ? 4 : -4), ly, 5, 2.6, s > 0.5 ? 0.5 : -0.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    function drawPlatforms() {
        for (const plat of PLATFORMS) {
            if (plat.x + plat.width < camera.x - 40 || plat.x > camera.x + VIEW_W + 40) continue;
            if (plat.style === "bridge") {
                drawRopeBridge(plat);
                continue;
            }
            if (plat.style === "stonebridge") {
                drawStoneBridge(plat);
                continue;
            }
            if (plat.style === "lowbeam") {
                drawLowPassageBeam(plat);
                continue;
            }

            if (plat.style === "floating" || plat.style === "oneway") {
                ctx.fillStyle = "rgba(4, 15, 10, 0.36)";
                ctx.fillRect(plat.x + 5, plat.y + plat.height, plat.width - 10, 9);
            }

            ctx.save();
            ctx.translate(plat.x, plat.y);
            ctx.fillStyle = stonePatterns.ruin || "#4a463d";
            ctx.fillRect(0, 0, plat.width, plat.height);

            const shade = ctx.createLinearGradient(0, 0, 0, Math.min(plat.height, 95));
            shade.addColorStop(0, "rgba(255, 245, 210, 0.14)");
            shade.addColorStop(0.28, "rgba(0, 0, 0, 0)");
            shade.addColorStop(1, "rgba(5, 14, 10, 0.52)");
            ctx.fillStyle = shade;
            ctx.fillRect(0, 0, plat.width, plat.height);

            ctx.strokeStyle = "#26231e";
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, plat.width, plat.height);

            if (plat.style === "pillar") {
                ctx.strokeStyle = "rgba(130, 232, 184, 0.25)";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(plat.width * 0.28, 22, plat.width * 0.44, 24);
                ctx.strokeRect(plat.width * 0.38, 56, plat.width * 0.24, 34);
            }

            ctx.fillStyle = "rgba(22, 36, 16, 0.45)";
            ctx.fillRect(-1, 8, plat.width + 2, 6);

            const turfGrad = ctx.createLinearGradient(0, -2, 0, 10);
            turfGrad.addColorStop(0, "#b0d458");
            turfGrad.addColorStop(0.55, "#78a93f");
            turfGrad.addColorStop(1, "#4e7a2a");
            ctx.fillStyle = turfGrad;
            ctx.fillRect(-2, -1, plat.width + 4, 9);

            for (let mx = 8; mx < plat.width - 4; mx += 16) {
                const seed = (mx * 17 + plat.x * 3) % 11;
                const rad = 6 + (seed % 5);
                const drop = 6 + (seed % 7);
                ctx.fillStyle = seed % 2 === 0 ? "#4a7527" : "#5e9133";
                ctx.beginPath();
                ctx.arc(mx, 7 + drop * 0.25, rad, 0, Math.PI);
                ctx.fill();
                ctx.fillStyle = "#8ab848";
                ctx.beginPath();
                ctx.arc(mx - 1, 6, rad * 0.52, Math.PI, 0);
                ctx.fill();
            }

            ctx.lineCap = "round";
            for (let gx = 9; gx < plat.width - 9; gx += 22) {
                const gSeed = (gx * 13 + plat.x) % 7;
                ctx.strokeStyle = gSeed % 2 === 0 ? "#c3e069" : "#95bd4c";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(gx, 0);
                ctx.quadraticCurveTo(gx - 2, -3, gx - 3 - (gSeed % 2), -4 - (gSeed % 4));
                ctx.moveTo(gx + 3, 0);
                ctx.quadraticCurveTo(gx + 5, -2, gx + 6, -3 - ((gSeed + 2) % 3));
                ctx.stroke();
            }

            if (plat.oneWay) {
                ctx.fillStyle = "#2f2419";
                ctx.fillRect(0, plat.height - 5, plat.width, 5);
                ctx.fillStyle = "#a38d5e";
                ctx.fillRect(10, plat.height - 4, plat.width - 20, 2);
            }

            ctx.restore();
        }
    }

    function drawRopeBridge(plat) {
        const { x, y, width } = plat;
        ctx.save();

        ctx.fillStyle = "#4d311d";
        ctx.fillRect(x - 6, y - 34, 12, 54);
        ctx.fillRect(x + width - 6, y - 34, 12, 54);
        ctx.fillStyle = "#8a5a33";
        ctx.fillRect(x - 4, y - 32, 4, 50);
        ctx.fillRect(x + width - 4, y - 32, 4, 50);

        ctx.strokeStyle = "#a57947";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y - 28);
        ctx.quadraticCurveTo(x + width / 2, y - 6, x + width, y - 28);
        ctx.stroke();

        ctx.strokeStyle = "#6e4b28";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y + 10);
        ctx.quadraticCurveTo(x + width / 2, y + 22, x + width, y + 10);
        ctx.stroke();

        const plankW = 19;
        for (let px = x + 4; px < x + width - 6; px += 23) {
            const t = (px - x) / width;
            const ropeY = (1 - t) * (1 - t) * (y - 28) + 2 * (1 - t) * t * (y - 6) + t * t * (y - 28);
            ctx.strokeStyle = "#8f673c";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(px + plankW / 2, ropeY);
            ctx.lineTo(px + plankW / 2, y + 2);
            ctx.stroke();

            ctx.fillStyle = "#6b4426";
            ctx.fillRect(px, y, plankW, 11);
            ctx.fillStyle = "#a67444";
            ctx.fillRect(px + 1, y + 1, plankW - 2, 4);
            ctx.fillStyle = "#3a2211";
            ctx.fillRect(px, y + 9, plankW, 2);
        }

        ctx.restore();
    }

    function drawStoneBridge(plat) {
        const { x, y, width, height } = plat;
        ctx.save();

        // Twin carved stone support piers extending down toward the valley
        ctx.fillStyle = stonePatterns.ruin || "#5d5443";
        ctx.fillRect(x + 6, y + height - 2, 34, 210);
        ctx.fillRect(x + width - 40, y + height - 2, 34, 210);
        ctx.strokeStyle = "#26231e";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, y + height - 2, 34, 210);
        ctx.strokeRect(x + width - 40, y + height - 2, 34, 210);

        // Main arched stone span body
        ctx.fillStyle = stonePatterns.ruin || "#665c4a";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + width, y);
        ctx.lineTo(x + width, y + height + 10);
        ctx.quadraticCurveTo(x + width / 2, y + 6, x, y + height + 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#26231e";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Carved arch keystone trim
        ctx.strokeStyle = "rgba(232, 218, 178, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 6, y + height + 8);
        ctx.quadraticCurveTo(x + width / 2, y + 4, x + width - 6, y + height + 8);
        ctx.stroke();

        // Low ruined stone parapets at each end
        ctx.fillStyle = "#5f5544";
        ctx.fillRect(x - 2, y - 16, 18, 18);
        ctx.fillRect(x + width - 16, y - 16, 18, 18);
        ctx.strokeStyle = "#26231e";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x - 2, y - 16, 18, 18);
        ctx.strokeRect(x + width - 16, y - 16, 18, 18);

        // Mossy walking deck cap
        const turf = ctx.createLinearGradient(0, y - 2, 0, y + 9);
        turf.addColorStop(0, "#b0d458");
        turf.addColorStop(0.55, "#78a93f");
        turf.addColorStop(1, "#4e7a2a");
        ctx.fillStyle = turf;
        ctx.fillRect(x - 1, y - 1, width + 2, 8);

        ctx.restore();
    }

    function drawLowPassageBeam(plat) {
        const { x, y, width, height } = plat;
        ctx.save();

        ctx.fillStyle = "rgba(5, 16, 11, 0.35)";
        ctx.fillRect(x, y + height, width, 7);

        ctx.fillStyle = stonePatterns.ruin || "#5d5443";
        ctx.fillRect(x, y, width, height);
        ctx.strokeStyle = "#26231e";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = "#3c352a";
        ctx.fillRect(x + 2, y + height - 6, width - 4, 6);

        const clueAlpha = isReducedMotion() ? 0.65 : 0.48 + Math.sin(worldTime * 3.8 + x) * 0.22;
        ctx.fillStyle = `rgba(255, 224, 132, ${clueAlpha})`;
        const arrowX = x + 14;
        const arrowY = y + height - 22;
        ctx.beginPath();
        ctx.moveTo(arrowX - 5, arrowY);
        ctx.lineTo(arrowX + 5, arrowY);
        ctx.lineTo(arrowX, arrowY + 7);
        ctx.closePath();
        ctx.fill();

        const arrowXR = x + width - 14;
        ctx.beginPath();
        ctx.moveTo(arrowXR - 5, arrowY);
        ctx.lineTo(arrowXR + 5, arrowY);
        ctx.lineTo(arrowXR, arrowY + 7);
        ctx.closePath();
        ctx.fill();

        const turf = ctx.createLinearGradient(0, y - 2, 0, y + 9);
        turf.addColorStop(0, "#b0d458");
        turf.addColorStop(0.55, "#78a93f");
        turf.addColorStop(1, "#4e7a2a");
        ctx.fillStyle = turf;
        ctx.fillRect(x - 2, y - 1, width + 4, 9);

        for (let mx = x + 10; mx < x + width - 6; mx += 18) {
            ctx.fillStyle = "#4d7c29";
            ctx.beginPath();
            ctx.arc(mx, y + 8, 5.5, 0, Math.PI);
            ctx.fill();
        }

        ctx.restore();
    }

    function drawTrees() {
        for (const t of TREES) {
            if (t.x < camera.x - 160 || t.x > camera.x + VIEW_W + 160) continue;
            ctx.save();
            ctx.translate(t.x, t.y);
            ctx.scale(t.scale, t.scale);

            if (t.type === "palm") {
                ctx.strokeStyle = "#5c3f24";
                ctx.lineWidth = 14;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(18, -68, 28, -124);
                ctx.stroke();
                ctx.strokeStyle = "#8a623c";
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.moveTo(-2, 0);
                ctx.quadraticCurveTo(15, -68, 25, -122);
                ctx.stroke();

                const sway = isReducedMotion() ? 0 : Math.sin(worldTime * 1.3 + t.x) * 0.04;
                ctx.translate(28, -124);
                ctx.rotate(sway);
                const frondAngles = [-2.5, -1.9, -1.1, -0.45, 0.25, 0.8];
                for (let i = 0; i < frondAngles.length; i++) {
                    ctx.save();
                    ctx.rotate(frondAngles[i]);
                    ctx.fillStyle = i % 2 === 0 ? "#4d8a32" : "#7cb342";
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.quadraticCurveTo(26, -18, 56, 4);
                    ctx.quadraticCurveTo(24, 2, 0, 0);
                    ctx.fill();
                    ctx.restore();
                }
            } else {
                const palettes = {
                    banyan: ["#2e5926", "#4f8a36", "#93bf4e"],
                    autumn: ["#7d2f1e", "#b8492a", "#e67c3b"],
                    canopy: ["#264f2a", "#3f7d3c", "#80b84b"]
                };
                const pal = palettes[t.type] || palettes.banyan;

                ctx.fillStyle = "#5a3d24";
                ctx.beginPath();
                ctx.moveTo(-24, 0);
                ctx.quadraticCurveTo(-12, -45, -10, -98);
                ctx.lineTo(10, -98);
                ctx.quadraticCurveTo(14, -45, 26, 0);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = "#7a5634";
                ctx.fillRect(-5, -95, 6, 92);

                const puffs = [
                    { x: -38, y: -96, r: 30, c: pal[0] },
                    { x: 38,  y: -94, r: 28, c: pal[0] },
                    { x: 0,   y: -112, r: 38, c: pal[1] },
                    { x: -24, y: -116, r: 25, c: pal[1] },
                    { x: 24,  y: -114, r: 24, c: pal[1] },
                    { x: -14, y: -128, r: 19, c: pal[2] },
                    { x: 14,  y: -126, r: 18, c: pal[2] }
                ];
                for (const p of puffs) {
                    ctx.fillStyle = p.c;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.strokeStyle = "rgba(88, 138, 54, 0.72)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-28, -76);
                ctx.lineTo(-28, -46);
                ctx.moveTo(26, -74);
                ctx.lineTo(26, -42);
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    function drawBushes() {
        for (const b of bushes) {
            if (b.x + b.w < camera.x - 40 || b.x - b.w > camera.x + VIEW_W + 40) continue;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.globalAlpha = b.alpha;
            if (!isReducedMotion()) {
                ctx.rotate(b.sway);
            }

            const palettes = {
                green:    { dark: "#275724", mid: "#478a32", light: "#8bc24d", flower: null },
                jasmine:  { dark: "#244d28", mid: "#3d7a36", light: "#6eb046", flower: "#f7fae8" },
                hibiscus: { dark: "#265224", mid: "#41802f", light: "#79b842", flower: "#eb503c" },
                golden:   { dark: "#4b611c", mid: "#7d9e2b", light: "#cfe058", flower: null },
                purple:   { dark: "#3f2054", mid: "#733c94", light: "#b06ad9", flower: null },
                fern:     { dark: "#275425", mid: "#488530", light: "#91c94c", flower: "#ffe078" }
            };
            const pal = palettes[b.style] || palettes.green;
            const hw = b.w / 2;
            const hh = b.h;

            ctx.fillStyle = "rgba(0,0,0,0.22)";
            ctx.beginPath();
            ctx.ellipse(0, 1, hw * 0.92, 5, 0, 0, Math.PI * 2);
            ctx.fill();

            if (b.style === "fern") {
                const fronds = [-0.95, -0.58, -0.22, 0.22, 0.58, 0.95];
                for (let i = 0; i < fronds.length; i++) {
                    ctx.save();
                    ctx.rotate(fronds[i]);
                    ctx.fillStyle = i % 2 === 0 ? pal.mid : pal.dark;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.quadraticCurveTo(-11, -hh * 0.65, 0, -hh * 1.02);
                    ctx.quadraticCurveTo(11, -hh * 0.65, 0, 0);
                    ctx.fill();
                    ctx.fillStyle = pal.light;
                    ctx.beginPath();
                    ctx.ellipse(0, -hh * 0.58, 3.2, hh * 0.28, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            } else {
                const lobes = [
                    { x: -hw * 0.52, y: -hh * 0.28, r: hh * 0.36, c: pal.dark },
                    { x: hw * 0.52,  y: -hh * 0.28, r: hh * 0.36, c: pal.dark },
                    { x: -hw * 0.26, y: -hh * 0.48, r: hh * 0.42, c: pal.mid },
                    { x: hw * 0.26,  y: -hh * 0.48, r: hh * 0.42, c: pal.mid },
                    { x: 0,          y: -hh * 0.56, r: hh * 0.46, c: pal.mid },
                    { x: -hw * 0.16, y: -hh * 0.66, r: hh * 0.28, c: pal.light },
                    { x: hw * 0.18,  y: -hh * 0.62, r: hh * 0.25, c: pal.light }
                ];
                for (const l of lobes) {
                    ctx.fillStyle = l.c;
                    ctx.beginPath();
                    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.fillStyle = pal.dark;
                ctx.fillRect(-hw * 0.72, -10, hw * 1.44, 10);

                if (pal.flower) {
                    const blooms = [
                        { x: -hw * 0.34, y: -hh * 0.46 },
                        { x: hw * 0.08,  y: -hh * 0.64 },
                        { x: hw * 0.36,  y: -hh * 0.38 },
                        { x: -hw * 0.06, y: -hh * 0.32 }
                    ];
                    for (const fl of blooms) {
                        ctx.fillStyle = pal.flower;
                        ctx.beginPath();
                        ctx.arc(fl.x, fl.y, 4.4, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = "#ffd65c";
                        ctx.beginPath();
                        ctx.arc(fl.x, fl.y, 1.8, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }

            if (typeof b.hidesCrystalId === "number") {
                const c = crystals.find(cr => cr.id === b.hidesCrystalId);
                if (c && !c.collected) {
                    ctx.globalAlpha = 1;
                    const pulse = isReducedMotion() ? 0.6 : 0.42 + Math.sin(worldTime * 4.5 + c.phase) * 0.28;
                    const peek = ctx.createRadialGradient(0, -hh * 0.52, 4, 0, -hh * 0.52, hh * 0.85);
                    peek.addColorStop(0, c.glow.replace(/0\.\d+\)/, `${(pulse * 0.52).toFixed(2)})`));
                    peek.addColorStop(1, "rgba(0,0,0,0)");
                    ctx.fillStyle = peek;
                    ctx.beginPath();
                    ctx.arc(0, -hh * 0.52, hh * 0.85, 0, Math.PI * 2);
                    ctx.fill();

                    if (!isReducedMotion()) {
                        for (let i = 0; i < 3; i++) {
                            const t = (worldTime * 0.8 + i * 0.33) % 1;
                            const sx = Math.sin(worldTime * 2 + i * 2.1) * (hw * 0.45);
                            const sy = -hh * (0.35 + t * 0.72);
                            ctx.fillStyle = c.color;
                            ctx.globalAlpha = (1 - t) * 0.9;
                            ctx.beginPath();
                            ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }
                }
            }

            ctx.restore();
        }
    }

    function drawRuinCovers() {
        for (const rc of ruinCovers) {
            if (rc.x + rc.w < camera.x - 40 || rc.x - rc.w > camera.x + VIEW_W + 40) continue;
            const c = crystals.find(cr => cr.id === rc.hidesCrystalId);

            ctx.save();
            ctx.translate(rc.x, rc.y);
            ctx.globalAlpha = rc.alpha;

            const hw = rc.w / 2;
            ctx.fillStyle = stonePatterns.ruin || "#5d5443";
            ctx.fillRect(-hw, -rc.h, rc.w, rc.h);
            ctx.strokeStyle = "#26231e";
            ctx.lineWidth = 2;
            ctx.strokeRect(-hw, -rc.h, rc.w, rc.h);

            if (c && !c.collected) {
                const pulse = isReducedMotion() ? 0.7 : 0.45 + Math.sin(worldTime * 4 + c.phase) * 0.35;
                ctx.fillStyle = `rgba(200, 112, 255, ${pulse})`;
                ctx.beginPath();
                ctx.moveTo(-4, -rc.h + 18);
                ctx.lineTo(5, -rc.h + 36);
                ctx.lineTo(-2, -rc.h + 52);
                ctx.lineTo(6, -rc.h + 66);
                ctx.lineTo(-5, -rc.h + 64);
                ctx.lineTo(-8, -rc.h + 44);
                ctx.closePath();
                ctx.fill();
            }

            ctx.fillStyle = "#5f9336";
            ctx.fillRect(-hw - 2, -rc.h - 2, rc.w + 4, 8);
            ctx.restore();
        }
    }

    function drawSecretRelics() {
        if (!assets.crystals) return;
        const reduced = isReducedMotion();

        for (const r of secretRelics) {
            if (r.collected && r.collectAnim >= 1) continue;
            if (r.x < camera.x - 60 || r.x > camera.x + VIEW_W + 60) continue;
            const s = CRYSTAL_SPRITES[r.sprite];
            const dh = 36;
            const dw = dh * (s.w / s.h);

            ctx.save();
            if (r.collected) {
                const p = r.collectAnim;
                ctx.translate(r.x, r.y - p * 26);
                ctx.globalAlpha = Math.max(0, 1 - p * p);
                const sc = p < 0.35 ? 1 + p * 1.2 : Math.max(0.01, (1 - p) * 2.1);
                ctx.scale(sc, sc);
            } else {
                const bob = Math.sin(worldTime * 3 + r.phase) * (reduced ? 2 : 5);
                ctx.translate(r.x, r.baseY + bob);
                const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
                halo.addColorStop(0, r.glow);
                halo.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(0, 0, 28, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.drawImage(assets.crystals, s.x, s.y, s.w, s.h, -dw / 2, -dh / 2, dw, dh);
            ctx.restore();
        }
    }

    function drawLadders() {
        for (const lad of LADDERS) {
            if (lad.x + lad.width < camera.x - 40 || lad.x > camera.x + VIEW_W + 40) continue;
            ctx.save();
            const railW = 4;
            const leftRail = lad.x + 4;
            const rightRail = lad.x + lad.width - railW - 4;
            ctx.fillStyle = "#5c3921";
            ctx.fillRect(leftRail, lad.y - 4, railW, lad.height + 6);
            ctx.fillRect(rightRail, lad.y - 4, railW, lad.height + 6);
            ctx.fillStyle = "#946038";
            ctx.fillRect(leftRail + 1, lad.y - 4, 1.8, lad.height + 5);
            ctx.fillRect(rightRail + 1, lad.y - 4, 1.8, lad.height + 5);

            for (let ry = lad.y + 8; ry < lad.y + lad.height; ry += 20) {
                ctx.fillStyle = "#4d2f1a";
                ctx.fillRect(leftRail + 2, ry, rightRail - leftRail - 1, 4.5);
                ctx.fillStyle = "#ad7446";
                ctx.fillRect(leftRail + 3, ry + 1, rightRail - leftRail - 3, 1.8);
            }

            if (
                player &&
                Math.abs(player.x + player.width / 2 - (lad.x + lad.width / 2)) < 56 &&
                !player.climbing
            ) {
                const alpha = isReducedMotion() ? 0.65 : 0.45 + Math.sin(worldTime * 5) * 0.25;
                const bob = isReducedMotion() ? 0 : Math.sin(worldTime * 4) * 3;
                ctx.fillStyle = `rgba(255, 224, 118, ${alpha})`;
                const cx = lad.x + lad.width / 2;
                const by = lad.y - 16 - bob;
                ctx.beginPath();
                ctx.moveTo(cx, by - 7);
                ctx.lineTo(cx - 6, by + 1);
                ctx.lineTo(cx + 6, by + 1);
                ctx.closePath();
                ctx.fill();
            }

            ctx.restore();
        }
    }

    function drawProps() {
        for (const prop of PROPS) {
            if (prop.x < camera.x - 160 || prop.x > camera.x + VIEW_W + 160) continue;

            if (prop.type === "arch") {
                ctx.save();
                const ax = prop.x;
                const ay = prop.y;
                const aw = prop.w;
                const ah = prop.h;
                const pillarW = 24;
                const innerR = (aw - pillarW * 2) / 2;

                ctx.fillStyle = "rgba(14, 22, 18, 0.42)";
                ctx.beginPath();
                ctx.moveTo(ax + pillarW, ay);
                ctx.lineTo(ax + pillarW, ay - ah + 46);
                ctx.arc(ax + aw / 2, ay - ah + 46, innerR, Math.PI, 0, false);
                ctx.lineTo(ax + aw - pillarW, ay);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = stonePatterns.ruin || "#5d5443";
                ctx.fillRect(ax, ay - ah, pillarW, ah);
                ctx.fillRect(ax + aw - pillarW, ay - ah, pillarW, ah);
                ctx.beginPath();
                ctx.moveTo(ax + pillarW, ay - ah);
                ctx.lineTo(ax + aw - pillarW, ay - ah);
                ctx.lineTo(ax + aw - pillarW, ay - ah + 46);
                ctx.arc(ax + aw / 2, ay - ah + 46, innerR, 0, Math.PI, true);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#6c614d";
                ctx.fillRect(ax - 8, ay - ah - 12, aw + 16, 18);
                ctx.fillRect(ax - 4, ay - 14, pillarW + 8, 14);
                ctx.fillRect(ax + aw - pillarW - 4, ay - 14, pillarW + 8, 14);
                ctx.strokeStyle = "#2b251c";
                ctx.lineWidth = 2;
                ctx.strokeRect(ax - 8, ay - ah - 12, aw + 16, 18);
                ctx.strokeRect(ax, ay - ah + 6, pillarW, ah - 6);
                ctx.strokeRect(ax + aw - pillarW, ay - ah + 6, pillarW, ah - 6);

                ctx.fillStyle = "#8a7a5f";
                ctx.beginPath();
                ctx.arc(ax + aw / 2, ay - ah + 2, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "#332a1d";
                ctx.lineWidth = 1.6;
                ctx.stroke();

                ctx.fillStyle = "#6e9e3c";
                ctx.fillRect(ax - 7, ay - ah - 15, aw + 14, 7);
                for (let mx = ax; mx < ax + aw; mx += 16) {
                    const r = 4 + ((mx * 7) % 4);
                    ctx.fillStyle = "#54822c";
                    ctx.beginPath();
                    ctx.arc(mx, ay - ah - 9, r, 0, Math.PI);
                    ctx.fill();
                }
                ctx.restore();
            } else if (prop.type === "banner") {
                ctx.save();
                const sway = isReducedMotion() ? 0 : Math.sin(worldTime * 2.1 + prop.x * 0.02) * 4.5;
                ctx.fillStyle = "#4d3520";
                ctx.fillRect(prop.x, prop.y - 98, 6, 98);
                ctx.fillRect(prop.x - 11, prop.y - 93, 28, 5);
                ctx.fillStyle = "#9d2626";
                ctx.beginPath();
                ctx.moveTo(prop.x - 9, prop.y - 88);
                ctx.lineTo(prop.x + 15, prop.y - 88);
                ctx.lineTo(prop.x + 15 + sway, prop.y - 44);
                ctx.lineTo(prop.x + 3 + sway * 0.85, prop.y - 57);
                ctx.lineTo(prop.x - 9 + sway, prop.y - 44);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = "#d9a94c";
                ctx.lineWidth = 1.4;
                ctx.stroke();
                ctx.fillStyle = "#e8be60";
                ctx.beginPath();
                ctx.moveTo(prop.x + 3 + sway * 0.3, prop.y - 78);
                ctx.lineTo(prop.x + 7 + sway * 0.3, prop.y - 72);
                ctx.lineTo(prop.x + 3 + sway * 0.3, prop.y - 66);
                ctx.lineTo(prop.x - 1 + sway * 0.3, prop.y - 72);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            } else if (prop.type === "crate") {
                ctx.save();
                ctx.fillStyle = "#6e4727";
                ctx.fillRect(prop.x, prop.y - 26, 26, 26);
                ctx.strokeStyle = "#3c2310";
                ctx.lineWidth = 2;
                ctx.strokeRect(prop.x, prop.y - 26, 26, 26);
                ctx.beginPath();
                ctx.moveTo(prop.x, prop.y - 26);
                ctx.lineTo(prop.x + 26, prop.y);
                ctx.moveTo(prop.x + 26, prop.y - 26);
                ctx.lineTo(prop.x, prop.y);
                ctx.stroke();
                ctx.restore();
            } else if (CRYSTAL_SPRITES[prop.type] && assets.crystals) {
                const s = CRYSTAL_SPRITES[prop.type];
                const dw = s.w * prop.scale;
                const dh = s.h * prop.scale;
                ctx.save();
                ctx.translate(prop.x, prop.y);
                if (prop.flip) ctx.scale(-1, 1);
                ctx.drawImage(assets.crystals, s.x, s.y, s.w, s.h, -dw / 2, -dh + 3, dw, dh);
                ctx.restore();
            }
        }
    }

    function drawTorches() {
        for (const t of TORCHES) {
            if (t.x < camera.x - 80 || t.x > camera.x + VIEW_W + 80) continue;
            const flicker = isReducedMotion()
                ? 0
                : Math.sin(worldTime * 14 + t.x) * 2.5 + Math.cos(worldTime * 23 + t.x) * 1.2;

            ctx.save();
            ctx.fillStyle = "#3c2b1e";
            ctx.fillRect(t.x - 4, t.y - 42, 8, 42);
            ctx.fillStyle = "#6b4d31";
            ctx.fillRect(t.x - 7, t.y - 46, 14, 7);

            const glow = ctx.createRadialGradient(t.x, t.y - 54, 4, t.x, t.y - 54, 52 + flicker * 2);
            glow.addColorStop(0, "rgba(255, 200, 92, 0.52)");
            glow.addColorStop(0.45, "rgba(255, 130, 42, 0.16)");
            glow.addColorStop(1, "rgba(255, 110, 20, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(t.x, t.y - 54, 52 + flicker * 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ff8c24";
            ctx.beginPath();
            ctx.moveTo(t.x - 7, t.y - 46);
            ctx.quadraticCurveTo(t.x - 9, t.y - 58, t.x + flicker * 0.4, t.y - 68 - flicker * 0.6);
            ctx.quadraticCurveTo(t.x + 9, t.y - 58, t.x + 7, t.y - 46);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#fff1a0";
            ctx.beginPath();
            ctx.ellipse(t.x, t.y - 52, 3.6, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function drawWaystones() {
        for (const cp of CHECKPOINTS) {
            const { x, y, id } = cp;
            if (x < camera.x - 110 || x > camera.x + VIEW_W + 110) continue;
            const activated = activatedCheckpoints.has(id);

            ctx.save();
            // Stone obelisk
            ctx.fillStyle = "#484d46";
            ctx.beginPath();
            ctx.moveTo(x - 19, y);
            ctx.lineTo(x - 13, y - 56);
            ctx.lineTo(x, y - 72);
            ctx.lineTo(x + 13, y - 56);
            ctx.lineTo(x + 19, y);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#20251f";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Base pedestal moss rim
            ctx.fillStyle = "#5f9336";
            ctx.fillRect(x - 21, y - 4, 42, 4);

            const pulse = isReducedMotion() ? 0.85 : 0.65 + Math.sin(worldTime * 4.2 + x) * 0.35;
            if (activated) {
                const g = ctx.createRadialGradient(x, y - 36, 2, x, y - 36, 36);
                g.addColorStop(0, "rgba(130, 255, 200, 0.72)");
                g.addColorStop(1, "rgba(70, 220, 150, 0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(x, y - 36, 36, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = activated
                ? `rgba(140, 255, 208, ${0.75 + pulse * 0.25})`
                : "rgba(128, 160, 148, 0.5)";
            ctx.beginPath();
            ctx.moveTo(x, y - 50);
            ctx.lineTo(x + 7, y - 36);
            ctx.lineTo(x, y - 22);
            ctx.lineTo(x - 7, y - 36);
            ctx.closePath();
            ctx.fill();

            if (activated && activeCheckpoint && activeCheckpoint.id === id) {
                ctx.font = "bold 10px 'Segoe UI', sans-serif";
                ctx.textAlign = "center";
                ctx.fillStyle = "#b9ffd9";
                ctx.fillText("CHECKPOINT", x, y - 78);
            }
            ctx.restore();
        }
    }

    function drawEnemies() {
        const reduced = isReducedMotion();

        for (const e of enemies) {
            if (e.defeated && e.defeatTimer <= 0) continue;
            if (e.x + e.width < camera.x - 60 || e.x > camera.x + VIEW_W + 60) continue;

            const cx = e.x + e.width / 2;
            const groundY = e.y + e.height;

            // Ground contact shadow
            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.30)";
            ctx.beginPath();
            ctx.ellipse(cx, groundY, e.width * 0.44, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.translate(cx, groundY);

            if (e.defeated) {
                const t = 1 - e.defeatTimer / 0.42;
                ctx.globalAlpha = Math.max(0, 1 - t * t);
                ctx.scale(1.38, Math.max(0.22, 1 - t * 0.78));
            }

            if (e.dir < 0) {
                ctx.scale(-1, 1);
            }

            if (e.species === "beetle") {
                drawBeetleSprite(e, reduced);
            } else {
                drawSlimeSprite(e, reduced);
            }

            ctx.restore();

            if (!e.defeated && (e.awareness > 0.14 || e.aiState === "investigate")) {
                ctx.save();
                const alertY = e.y - 12;
                if (e.aiState === "investigate") {
                    ctx.fillStyle = "#ff5c5c";
                    ctx.strokeStyle = "#2b0c0c";
                    ctx.lineWidth = 3;
                    ctx.font = "bold 17px 'Segoe UI', sans-serif";
                    ctx.textAlign = "center";
                    ctx.strokeText("!", cx, alertY);
                    ctx.fillText("!", cx, alertY);
                } else {
                    ctx.fillStyle = "#ffd65c";
                    ctx.strokeStyle = "#2b2008";
                    ctx.lineWidth = 3;
                    ctx.font = "bold 14px 'Segoe UI', sans-serif";
                    ctx.textAlign = "center";
                    ctx.strokeText("?", cx, alertY);
                    ctx.fillText("?", cx, alertY);
                    ctx.fillStyle = "rgba(0,0,0,0.5)";
                    ctx.fillRect(cx - 12, alertY + 4, 24, 3);
                    ctx.fillStyle = "#ffd65c";
                    ctx.fillRect(cx - 12, alertY + 4, 24 * Math.min(1, e.awareness), 3);
                }
                ctx.restore();
            }
        }
    }

    function drawBeetleSprite(e, reduced) {
        const palettes = {
            moss:    { top: "#73b84c", mid: "#3f7a2d", dark: "#1d3d16", spot: "#d6f28a" },
            amber:   { top: "#f0b63e", mid: "#b8741a", dark: "#4a2b08", spot: "#ffe8a3" },
            crimson: { top: "#e35b4c", mid: "#9c261f", dark: "#420d0a", spot: "#ffb8a6" }
        };
        const pal = palettes[e.variant] || palettes.moss;
        const bob = e.defeated || reduced ? 0 : Math.abs(Math.sin(e.phase)) * 1.6;
        const legSwing = e.defeated || reduced ? 0 : Math.sin(e.phase) * 3.5;

        // 3 pairs of animated scuttling legs
        ctx.strokeStyle = "#261e16";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        for (let i = -1; i <= 1; i++) {
            const lx = i * 9;
            const swing = i % 2 === 0 ? legSwing : -legSwing;
            ctx.beginPath();
            ctx.moveTo(lx, -7 - bob);
            ctx.lineTo(lx + swing * 0.7, 0);
            ctx.stroke();
        }

        // Curved front horn / mandible
        ctx.strokeStyle = "#33281d";
        ctx.fillStyle = pal.spot;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, -10 - bob);
        ctx.quadraticCurveTo(22, -13 - bob, 20, -21 - bob);
        ctx.quadraticCurveTo(16, -15 - bob, 11, -13 - bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dark underside body segment
        ctx.fillStyle = pal.dark;
        ctx.beginPath();
        ctx.ellipse(0, -8 - bob, 17, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Domed glossy carapace shell
        const shell = ctx.createLinearGradient(0, -26 - bob, 0, -6 - bob);
        shell.addColorStop(0, pal.top);
        shell.addColorStop(0.65, pal.mid);
        shell.addColorStop(1, pal.dark);
        ctx.fillStyle = shell;
        ctx.beginPath();
        ctx.arc(0, -8 - bob, 17, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#1c1812";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Glowing carved rune shell spots & specular gleam
        ctx.fillStyle = pal.spot;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.ellipse(-6, -16 - bob, 3.2, 2.2, -0.3, 0, Math.PI * 2);
        ctx.ellipse(2, -19 - bob, 2.5, 1.8, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.ellipse(-2, -21 - bob, 6, 2.2, -0.15, 0, Math.PI * 2);
        ctx.fill();

        // Expressive eye + specular highlight
        ctx.fillStyle = "#120f0b";
        ctx.beginPath();
        ctx.arc(10.5, -13 - bob, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(11.3, -14 - bob, 1.1, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawSlimeSprite(e, reduced) {
        const palettes = {
            teal:    { top: "#82f5e6", mid: "#28b8a6", core: "#125c58", leaf: "#7cd152" },
            emerald: { top: "#aef26b", mid: "#4fb545", core: "#1f5920", leaf: "#d8f573" }
        };
        const pal = palettes[e.variant] || palettes.teal;

        const hop = e.defeated || reduced ? 0 : Math.abs(Math.sin(e.phase)) * 4;
        const squishX = e.defeated || reduced ? 1 : 1 + Math.cos(e.phase * 2) * 0.08;
        const squishY = e.defeated || reduced ? 1 : 1 - Math.cos(e.phase * 2) * 0.08;

        ctx.save();
        ctx.translate(0, -hop);
        ctx.scale(squishX, squishY);

        // Translucent jelly dome body
        const grad = ctx.createRadialGradient(-3, -20, 3, 0, -11, 20);
        grad.addColorStop(0, pal.top);
        grad.addColorStop(0.55, pal.mid);
        grad.addColorStop(1, pal.core);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-16, -2);
        ctx.quadraticCurveTo(-18, -24, 0, -24);
        ctx.quadraticCurveTo(18, -24, 16, -2);
        ctx.quadraticCurveTo(0, 2, -16, -2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#14382c";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Glossy jelly highlight
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.beginPath();
        ctx.ellipse(-6, -16, 4.5, 2.5, -0.5, 0, Math.PI * 2);
        ctx.fill();

        // Twin sprouting jungle leaves on crown
        const leafSway = reduced ? 0 : Math.sin(e.phase * 0.8) * 0.14;
        ctx.save();
        ctx.translate(0, -24);
        ctx.rotate(leafSway);
        ctx.fillStyle = pal.leaf;
        ctx.strokeStyle = "#1e471b";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(-5, -3, 5.5, 2.8, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(5, -3, 5.5, 2.8, 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Cute blinking eyes + blush
        const blinking = !reduced && Math.sin(worldTime * 1.7 + e.minX) > 0.96;
        ctx.fillStyle = "#0e221b";
        if (blinking) {
            ctx.fillRect(3, -12, 4, 1.5);
            ctx.fillRect(10, -12, 4, 1.5);
        } else {
            ctx.beginPath();
            ctx.arc(5, -12, 2.3, 0, Math.PI * 2);
            ctx.arc(11.5, -12, 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(5.6, -12.7, 0.9, 0, Math.PI * 2);
            ctx.arc(12.1, -12.7, 0.9, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = "rgba(255, 145, 155, 0.48)";
        ctx.beginPath();
        ctx.ellipse(2.5, -8.5, 2.5, 1.4, 0, 0, Math.PI * 2);
        ctx.ellipse(13.5, -8.5, 2.2, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function drawZoneBanner() {
        if (zoneBanner.time <= 0) return;
        const t = zoneBanner.time / zoneBanner.duration;
        const alpha = t > 0.85 ? (1 - t) / 0.15 : t < 0.25 ? t / 0.25 : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        const bw = 250;
        const bh = 46;
        const bx = (VIEW_W - bw) / 2;
        const by = isReducedMotion() ? 18 : 18 - (1 - Math.min(1, alpha)) * 8;

        ctx.fillStyle = "rgba(6, 22, 15, 0.78)";
        ctx.strokeStyle = "rgba(231, 185, 82, 0.72)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect
            ? ctx.roundRect(bx, by, bw, bh, 10)
            : ctx.rect(bx, by, bw, bh);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.font = "bold 10px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#ffd46b";
        ctx.fillText(zoneBanner.title, VIEW_W / 2, by + 17);

        ctx.font = "bold 15px Georgia, serif";
        ctx.fillStyle = "#f2fadb";
        ctx.fillText(zoneBanner.subtitle, VIEW_W / 2, by + 36);
        ctx.restore();
    }

    function drawHazards() {
        for (const h of HAZARDS) {
            if (h.x + h.width < camera.x - 40 || h.x > camera.x + VIEW_W + 40) continue;
            ctx.save();
            const pulse = isReducedMotion() ? 0.8 : 0.6 + Math.sin(worldTime * 6 + h.x) * 0.4;

            const glow = ctx.createRadialGradient(
                h.x + h.width / 2, h.y + h.height * 0.6, 4,
                h.x + h.width / 2, h.y + h.height * 0.6, 28
            );
            glow.addColorStop(0, `rgba(255, 72, 62, ${0.3 * pulse})`);
            glow.addColorStop(1, "rgba(255, 40, 30, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(h.x + h.width / 2, h.y + h.height * 0.6, 28, 0, Math.PI * 2);
            ctx.fill();

            const spikeCount = 3;
            const sw = h.width / spikeCount;
            for (let i = 0; i < spikeCount; i++) {
                const sx = h.x + i * sw;
                const sg = ctx.createLinearGradient(sx, h.y, sx, h.y + h.height);
                sg.addColorStop(0, "#ff9978");
                sg.addColorStop(0.45, "#e03e36");
                sg.addColorStop(1, "#4a1714");
                ctx.fillStyle = sg;
                ctx.beginPath();
                ctx.moveTo(sx + 1, h.y + h.height);
                ctx.lineTo(sx + sw / 2, h.y - (i === 1 ? 3 : 0));
                ctx.lineTo(sx + sw - 1, h.y + h.height);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = "#2b0c0a";
                ctx.lineWidth = 1.4;
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    function drawCrystals() {
        if (!assets.crystals) return;

        const reduced = isReducedMotion();

        for (const c of crystals) {
            if (c.collected && c.collectAnim >= 1) continue;
            if (c.x < camera.x - 80 || c.x > camera.x + VIEW_W + 80) continue;

            const s = CRYSTAL_SPRITES[c.sprite];
            const dh = 48;
            const dw = dh * (s.w / s.h);

            ctx.save();

            if (c.collected) {
                // Smooth collection disappearance burst animation
                const p = c.collectAnim;
                const riseY = c.y - p * 32;
                const scale = p < 0.35 ? 1 + p * 1.4 : Math.max(0.01, (1 - p) * 2.28);
                const alpha = Math.max(0, 1 - p * p);

                ctx.translate(c.x, riseY);
                ctx.globalAlpha = alpha;

                const bloom = ctx.createRadialGradient(0, 0, 2, 0, 0, 48 * (0.7 + p));
                bloom.addColorStop(0, "rgba(255, 255, 255, 0.92)");
                bloom.addColorStop(0.45, c.glow);
                bloom.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = bloom;
                ctx.beginPath();
                ctx.arc(0, 0, 48 * (0.7 + p), 0, Math.PI * 2);
                ctx.fill();

                if (!reduced) {
                    ctx.rotate(p * 1.9);
                }
                ctx.scale(scale, scale);
                ctx.drawImage(assets.crystals, s.x, s.y, s.w, s.h, -dw / 2, -dh / 2, dw, dh);
                ctx.restore();
                continue;
            }

            const bobY = c.baseY + Math.sin(worldTime * 2.7 + c.phase) * (reduced ? 3 : 8);
            const tilt = reduced ? 0 : Math.sin(worldTime * 1.9 + c.phase) * 0.1;
            const pulse = reduced ? 0.95 : 0.8 + Math.sin(worldTime * 4.2 + c.phase) * 0.22;

            ctx.translate(c.x, bobY);

            const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 38 * pulse);
            halo.addColorStop(0, c.glow);
            halo.addColorStop(0.55, c.glow.replace(/0\.\d+\)/, "0.18)"));
            halo.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(0, 0, 38 * pulse, 0, Math.PI * 2);
            ctx.fill();

            if (!reduced) {
                for (let i = 0; i < 3; i++) {
                    const a = worldTime * 2.2 + c.phase + (i * Math.PI * 2) / 3;
                    const ox = Math.cos(a) * 24;
                    const oy = Math.sin(a * 1.3) * 15;
                    ctx.fillStyle = "#ffffff";
                    ctx.globalAlpha = 0.65 + Math.sin(a * 2) * 0.35;
                    ctx.beginPath();
                    ctx.arc(ox, oy, 2.1, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }

            ctx.rotate(tilt);
            const scalePulse = reduced ? 1 : 0.96 + Math.sin(worldTime * 3.8 + c.phase) * 0.05;
            ctx.scale(scalePulse, scalePulse);
            ctx.drawImage(assets.crystals, s.x, s.y, s.w, s.h, -dw / 2, -dh / 2, dw, dh);

            ctx.restore();
        }
    }

    function drawPortal() {
        const allCollected = crystals.every(c => c.collected);
        const remaining = crystals.filter(c => !c.collected).length;
        const { x, y, radiusX, radiusY, groundY } = PORTAL;
        if (x < camera.x - 160 || x > camera.x + VIEW_W + 160) return;

        ctx.save();
        ctx.translate(x, y);

        ctx.fillStyle = "#3f3e36";
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusX + 16, radiusY + 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#22201b";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#4c493e";
        ctx.fillRect(-radiusX - 24, groundY - y - 14, (radiusX + 24) * 2, 16);
        ctx.fillStyle = "#69a644";
        ctx.fillRect(-radiusX - 20, groundY - y - 15, (radiusX + 20) * 2, 4);

        if (allCollected) {
            const beam = ctx.createLinearGradient(0, -radiusY - 260, 0, radiusY);
            beam.addColorStop(0, "rgba(130, 255, 200, 0)");
            beam.addColorStop(1, "rgba(130, 255, 200, 0.22)");
            ctx.fillStyle = beam;
            ctx.fillRect(-radiusX * 0.9, -radiusY - 260, radiusX * 1.8, radiusY * 2 + 260);

            const vortex = ctx.createRadialGradient(0, 0, 4, 0, 0, radiusY);
            vortex.addColorStop(0, "#ffffff");
            vortex.addColorStop(0.28, "#8fffe0");
            vortex.addColorStop(0.65, "#23b87d");
            vortex.addColorStop(1, "#0b4d38");
            ctx.fillStyle = vortex;
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "rgba(255, 246, 178, 0.85)";
            ctx.lineWidth = 2.6;
            for (let i = 0; i < 3; i++) {
                ctx.save();
                if (!isReducedMotion()) {
                    ctx.rotate(worldTime * (1.8 + i * 0.5) * (i % 2 === 0 ? 1 : -1));
                } else {
                    ctx.rotate(i * 0.9);
                }
                ctx.beginPath();
                ctx.ellipse(0, 0, radiusX * (0.45 + i * 0.2), radiusY * (0.5 + i * 0.16), 0, 0, Math.PI * 1.35);
                ctx.stroke();
                ctx.restore();
            }
        } else {
            const dorm = ctx.createRadialGradient(0, 0, 5, 0, 0, radiusY);
            dorm.addColorStop(0, "#243b32");
            dorm.addColorStop(1, "#0b1913");
            ctx.fillStyle = dorm;
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "rgba(180, 210, 175, 0.35)";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX * 0.72, radiusY * 0.72, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        const gemKeys = ["gemBlue", "gemPurple", "gemGold"];
        for (let i = 0; i < crystals.length; i++) {
            const c = crystals[i];
            const angle = (isReducedMotion() ? 0 : worldTime * 1.2) + (i * Math.PI * 2) / 3 - Math.PI / 2;
            const gx = Math.cos(angle) * (radiusX + 18);
            const gy = Math.sin(angle) * (radiusY + 12);
            if (c.collected && assets.crystals) {
                const s = CRYSTAL_SPRITES[gemKeys[i]];
                ctx.drawImage(assets.crystals, s.x, s.y, s.w, s.h, gx - 7, gy - 14, 14, 28);
            } else {
                ctx.fillStyle = "rgba(160, 185, 170, 0.35)";
                ctx.beginPath();
                ctx.arc(gx, gy, 5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        if (player && Math.abs(player.x - x) < 220) {
            ctx.font = "bold 13px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(6, 20, 14, 0.85)";
            const text = allCollected
                ? "ENTER PORTAL!"
                : `NEED ${remaining} MORE CRYSTAL${remaining > 1 ? "S" : ""}`;
            const tw = ctx.measureText(text).width;
            ctx.fillRect(-tw / 2 - 10, -radiusY - 40, tw + 20, 22);
            ctx.fillStyle = allCollected ? "#ffe987" : "#d8eccb";
            ctx.fillText(text, 0, -radiusY - 25);
        }

        ctx.restore();
    }

    function drawPlayer() {
        if (!assets.explorerClean || !player) return;

        const animDef = EXPLORER_ANIMS[player.anim];
        const frame = animDef.frames[Math.min(player.animFrame, animDef.frames.length - 1)];

        if (player.grounded && !player.climbing) {
            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
            const sw = player.anim === "death" ? 36 : 20;
            ctx.beginPath();
            ctx.ellipse(player.x + player.width / 2, player.y + player.height, sw, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.save();

        if (player.invulnTimer > 0 && !player.dying) {
            if (isReducedMotion()) {
                ctx.globalAlpha = 0.72;
            } else {
                ctx.globalAlpha = Math.floor(player.invulnTimer * 14) % 2 === 0 ? 0.5 : 0.96;
            }
        }

        const drawW = frame.w * SPRITE_SCALE;
        const drawH = frame.h * SPRITE_SCALE;
        const pivotX = player.x + player.width / 2;
        const pivotY = player.y + player.height;

        ctx.translate(pivotX, pivotY);
        if (player.facing < 0 && !player.climbing) {
            ctx.scale(-1, 1);
        }

        const destX = -frame.anchorX * SPRITE_SCALE;
        const destY = -frame.footY * SPRITE_SCALE;

        if (player.climbing && player.activeLadder) {
            const maxVisibleBottom = (player.activeLadder.y + player.activeLadder.height) - pivotY;
            ctx.beginPath();
            ctx.rect(-120, -140, 240, 140 + Math.max(0, maxVisibleBottom));
            ctx.clip();
        }

        ctx.drawImage(
            assets.explorerClean,
            frame.x, frame.y, frame.w, frame.h,
            destX, destY, drawW, drawH
        );

        ctx.restore();

        if (player.hiddenInBush && !player.dying) {
            ctx.save();
            const sx = player.x + player.width / 2;
            const sy = player.y - 12;
            ctx.fillStyle = "rgba(9, 34, 20, 0.8)";
            ctx.strokeStyle = "rgba(158, 245, 168, 0.75)";
            ctx.lineWidth = 1.2;
            ctx.fillRect(sx - 25, sy - 11, 50, 15);
            ctx.strokeRect(sx - 25, sy - 11, 50, 15);
            ctx.font = "bold 9px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "#c8ffb8";
            ctx.fillText("HIDDEN", sx, sy);
            ctx.restore();
        }
    }

    function drawParticlesAndEffects() {
        ctx.save();

        if (!isReducedMotion()) {
            for (const m of ambientMotes) {
                if (m.x < camera.x - 20 || m.x > camera.x + VIEW_W + 20) continue;
                const alpha = 0.3 + Math.sin(worldTime * 3 + m.phase) * 0.25;
                ctx.fillStyle = m.gold ? `rgba(255, 232, 145, ${alpha})` : `rgba(175, 245, 215, ${alpha})`;
                ctx.beginPath();
                ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                ctx.fill();
            }

            for (const leaf of fallingLeaves) {
                if (leaf.x < camera.x - 20 || leaf.x > camera.x + VIEW_W + 20) continue;
                ctx.save();
                ctx.translate(leaf.x, leaf.y);
                ctx.rotate(leaf.rot);
                ctx.fillStyle = leaf.color;
                ctx.globalAlpha = 0.78;
                ctx.beginPath();
                ctx.ellipse(0, 0, leaf.size, leaf.size * 0.42, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        for (const p of particles) {
            const t = p.life / p.maxLife;
            const alpha = Math.max(0, 1 - t);
            ctx.save();
            ctx.globalAlpha = alpha;
            if (p.kind === "ring") {
                ctx.strokeStyle = p.color;
                ctx.lineWidth = Math.max(1, 5 * (1 - t));
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.stroke();
            } else if (p.kind === "spark") {
                ctx.fillStyle = p.color;
                // Skip costly software shadowBlur on mobile GPUs for smoother frame pacing
                if (!isReducedMotion() && !DeviceManager.isMobile()) {
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 8;
                }
                ctx.translate(p.x, p.y);
                ctx.rotate(Math.PI / 4);
                const s = p.size * (1 - t * 0.5);
                ctx.fillRect(-s / 2, -s / 2, s, s);
            } else {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        for (const ft of floatingTexts) {
            const t = ft.life / ft.maxLife;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - t * t);
            ctx.font = "bold 17px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.lineWidth = 4;
            ctx.strokeStyle = "rgba(4, 15, 10, 0.88)";
            ctx.strokeText(ft.text, ft.x, ft.y);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        }

        ctx.restore();
    }

    function drawForegroundCanopy() {
        const drift = isReducedMotion() ? 0 : Math.sin(worldTime * 0.9) * 4;
        if (assets.bgCanopyLeft) {
            ctx.save();
            ctx.globalAlpha = 0.55;
            ctx.drawImage(assets.bgCanopyLeft, -18 - ((camera.x * 0.08) % 24) + drift, -10);
            ctx.restore();
        }
        if (assets.bgCanopyRight) {
            ctx.save();
            ctx.globalAlpha = 0.52;
            ctx.drawImage(assets.bgCanopyRight, VIEW_W - assets.bgCanopyRight.width + 18 + ((camera.x * 0.06) % 20) - drift, -10);
            ctx.restore();
        }
    }

    function drawScreenFlash() {
        if (screenFlash.alpha <= 0.005 || isReducedMotion()) return;
        ctx.save();
        ctx.globalAlpha = screenFlash.alpha;
        const grad = ctx.createRadialGradient(
            VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.34,
            VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.62
        );
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, screenFlash.color);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.restore();
    }

    function draw() {
        ctx.clearRect(0, 0, VIEW_W, VIEW_H);
        drawBackground();

        let sx = 0;
        let sy = 0;
        if (camera.shakeTime > 0 && !isReducedMotion()) {
            const mag = camera.shakeIntensity * (camera.shakeTime / camera.shakeDuration);
            sx = (Math.random() - 0.5) * mag * 2;
            sy = (Math.random() - 0.5) * mag * 2;
        }

        ctx.save();
        ctx.translate(-Math.round(camera.x) + sx, sy);

        drawTrees();
        drawVines();
        drawProps();
        drawPlatforms();
        drawLadders();
        drawTorches();
        drawWaystones();
        drawHazards();
        drawPortal();
        drawSecretRelics();
        drawCrystals();
        drawEnemies();
        drawPlayer();
        drawRuinCovers();
        drawBushes();
        drawParticlesAndEffects();

        ctx.restore();

        drawForegroundCanopy();
        drawZoneBanner();

        if (cachedGradients.vignette) {
            ctx.fillStyle = cachedGradients.vignette;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }

        drawScreenFlash();
    }

    // ========================================================
    // 13. HUD Updates
    // ========================================================

    function formatTime(seconds) {
        const s = Math.max(0, Math.floor(seconds));
        const mm = String(Math.floor(s / 60)).padStart(2, "0");
        const ss = String(s % 60).padStart(2, "0");
        return `${mm}:${ss}`;
    }

    function updateHeartsUI(animateHurt = false) {
        const ariaText = `Health: ${player.hp} of ${MAX_HP} hearts`;
        dom.heartsDisplay.setAttribute("aria-label", ariaText);
        const hearts = dom.heartsDisplay.querySelectorAll(".heart");
        hearts.forEach((el, idx) => {
            const full = idx < player.hp;
            el.classList.toggle("full", full);
            el.classList.toggle("empty", !full);
            if (animateHurt && idx === player.hp && !isReducedMotion()) {
                el.classList.remove("hurt-pop");
                void el.offsetWidth;
                el.classList.add("hurt-pop");
            }
        });

        if (dom.mobileHeartsDisplay) {
            dom.mobileHeartsDisplay.setAttribute("aria-label", ariaText);
            const mHearts = dom.mobileHeartsDisplay.querySelectorAll(".m-heart");
            mHearts.forEach((el, idx) => {
                const full = idx < player.hp;
                el.classList.toggle("full", full);
                el.classList.toggle("empty", !full);
                if (animateHurt && idx === player.hp && !isReducedMotion()) {
                    el.classList.remove("hurt-pop");
                    void el.offsetWidth;
                    el.classList.add("hurt-pop");
                }
            });
        }
    }

    function updateCrystalHUD(pulseSlotId = null) {
        const count = crystals.filter(c => c.collected).length;
        const ariaText = `Crystals collected: ${count} of 3`;
        dom.crystalCount.textContent = String(count);
        dom.crystalHud.setAttribute("aria-label", ariaText);
        for (const c of crystals) {
            const el = document.getElementById(c.slotId);
            if (el) el.classList.toggle("collected", c.collected);
        }
        if (pulseSlotId && !isReducedMotion()) {
            dom.crystalHud.classList.remove("pulse");
            void dom.crystalHud.offsetWidth;
            dom.crystalHud.classList.add("pulse");
        }

        if (dom.mobileCrystalCount && dom.mobileCrystalHud) {
            dom.mobileCrystalCount.textContent = String(count);
            dom.mobileCrystalHud.setAttribute("aria-label", ariaText);
            if (pulseSlotId && !isReducedMotion()) {
                dom.mobileCrystalHud.classList.remove("pulse");
                void dom.mobileCrystalHud.offsetWidth;
                dom.mobileCrystalHud.classList.add("pulse");
            }
        }
    }

    function updateScoreHUD() {
        dom.hudScore.textContent = String(score);
        if (score > saveData.highScore) {
            dom.hudBest.textContent = String(score);
        }
    }

    // ========================================================
    // 14. Game Loop & Reliable State Transitions
    // ========================================================

    function stopLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function loop(now) {
        if (gameState !== GAME_STATES.PLAYING) {
            rafId = null;
            return;
        }

        const rawDt = (now - lastFrameTime) / 1000;
        lastFrameTime = now;
        const dt = Math.min(Math.max(rawDt, 0), 0.05);

        update(dt);
        draw();

        if (gameState === GAME_STATES.PLAYING) {
            rafId = requestAnimationFrame(loop);
        } else {
            rafId = null;
        }
    }

    function resetLevel() {
        player = createPlayer();
        crystals = createInitialCrystals();
        secretRelics = createInitialSecretRelics();
        enemies = createInitialEnemies();
        bushes = createInitialBushes();
        ruinCovers = createInitialRuinCovers();
        particles = [];
        floatingTexts = [];
        initAmbientEffects();

        camera.x = 0;
        camera.shakeTime = 0;
        camera.shakeIntensity = 0;
        screenFlash.alpha = 0;
        screenFlash.time = 0;

        worldTime = 0;
        elapsedTime = 0;
        score = 0;
        activeCheckpoint = null;
        activatedCheckpoints.clear();
        scoredEnemyIds.clear();
        currentZoneId = 1;
        zoneBanner = {
            title: "ZONE 1",
            subtitle: ZONES[0].name.toUpperCase(),
            time: 2.4,
            duration: 2.4
        };
        lastJumpPressed = false;
        clearAllInputs();

        dom.hudTime.textContent = "00:00";
        dom.hudScore.textContent = "0";
        dom.hudBest.textContent = String(saveData.highScore);
        updateHeartsUI(false);
        updateCrystalHUD(null);
    }

    function respawnFromCheckpoint() {
        if (!activeCheckpoint) {
            restartGame();
            return;
        }

        AudioManager.unlock();
        AudioManager.play("click");

        // Respawn explorer safely at last activated checkpoint with full hearts;
        // reset patrolling enemies (without allowing duplicate score via scoredEnemyIds),
        // preserve collected crystals, activated checkpoints, earned score, and saved settings.
        player = createPlayer();
        player.x = activeCheckpoint.x - player.width / 2;
        player.y = activeCheckpoint.y - player.height;
        player.invulnTimer = 1.1;

        enemies = createInitialEnemies();
        bushes = createInitialBushes();
        ruinCovers = createInitialRuinCovers();
        particles = [];
        floatingTexts = [];
        screenFlash.alpha = 0;
        screenFlash.time = 0;
        camera.shakeTime = 0;
        camera.x = Math.max(0, Math.min(WORLD_WIDTH - VIEW_W, player.x + player.width / 2 - VIEW_W * 0.48));
        lastJumpPressed = false;
        clearAllInputs();

        const z = ZONES.find(zn => player.x >= zn.startX && player.x < zn.endX) || ZONES[0];
        currentZoneId = z.id;
        zoneBanner = {
            title: "RESPAWNED",
            subtitle: activeCheckpoint.name.toUpperCase(),
            time: 2.2,
            duration: 2.2
        };

        updateHeartsUI(false);
        updateCrystalHUD(null);
        updateScoreHUD();
        setGameState(GAME_STATES.PLAYING);
        AudioManager.resumeAmbient();
        draw();

        if (document.activeElement && isInteractiveTarget(document.activeElement)) {
            document.activeElement.blur();
        }
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loop);
        announce(`Respawned at ${activeCheckpoint.name} with full health.`);
    }

    function setGameState(nextState) {
        gameState = nextState;

        dom.mainMenu.classList.toggle("hidden", nextState !== GAME_STATES.MENU);
        dom.gameScreen.classList.toggle("hidden", nextState === GAME_STATES.MENU);
        dom.pauseOverlay.classList.toggle("hidden", nextState !== GAME_STATES.PAUSED);
        if (dom.mobileSettingsOverlay && nextState !== GAME_STATES.PAUSED) {
            dom.mobileSettingsOverlay.classList.add("hidden");
        }
        dom.gameMessage.classList.toggle("hidden", nextState !== GAME_STATES.WON && nextState !== GAME_STATES.LOST);
        // Hide floating mobile touch buttons & mute mobile HUD whenever a modal overlay is open
        dom.gameScreen.classList.toggle("modal-open", nextState === GAME_STATES.PAUSED || nextState === GAME_STATES.WON || nextState === GAME_STATES.LOST);

        if (nextState !== GAME_STATES.PLAYING) {
            stopLoop();
        }
    }

    async function startGame() {
        AudioManager.unlock();
        AudioManager.play("click");
        const ready = await preloadAllAssets();
        if (!ready) return;

        resetLevel();
        setGameState(GAME_STATES.PLAYING);
        AudioManager.playAmbient();
        draw();
        // Move focus off buttons so Space/Arrow keys drive gameplay immediately
        if (document.activeElement && isInteractiveTarget(document.activeElement)) {
            document.activeElement.blur();
        }
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loop);
        announce("Adventure started! Collect 3 crystals and reach the exit portal.");
    }

    function pauseGame() {
        if (gameState !== GAME_STATES.PLAYING) return;
        clearAllInputs();
        dom.pauseCrystals.textContent = `${crystals.filter(c => c.collected).length} / 3`;
        dom.pauseScore.textContent = String(score);
        dom.pauseTime.textContent = formatTime(elapsedTime);
        syncVolumeUI();
        syncAccessibilityUI();
        AudioManager.pauseAmbient();
        if (dom.mobileSettingsOverlay) dom.mobileSettingsOverlay.classList.add("hidden");
        setGameState(GAME_STATES.PAUSED);
        draw();
        dom.btnResume.focus();
        announce("Game paused.");
    }

    function openMobileSettings() {
        if (gameState !== GAME_STATES.PLAYING || !dom.mobileSettingsOverlay) return;
        AudioManager.unlock();
        AudioManager.play("click");
        clearAllInputs();
        syncVolumeUI();
        syncAccessibilityUI();
        AudioManager.pauseAmbient();
        setGameState(GAME_STATES.PAUSED);
        dom.pauseOverlay.classList.add("hidden");
        dom.mobileSettingsOverlay.classList.remove("hidden");
        draw();
        if (dom.btnMsetClose) dom.btnMsetClose.focus();
        announce("Settings opened. Game paused.");
    }

    function closeMobileSettings() {
        if (dom.mobileSettingsOverlay) dom.mobileSettingsOverlay.classList.add("hidden");
        resumeGame();
    }

    function resumeGame() {
        if (gameState !== GAME_STATES.PAUSED) return;
        clearAllInputs();
        if (dom.mobileSettingsOverlay) dom.mobileSettingsOverlay.classList.add("hidden");
        setGameState(GAME_STATES.PLAYING);
        AudioManager.play("click");
        AudioManager.resumeAmbient();
        if (document.activeElement && isInteractiveTarget(document.activeElement)) {
            document.activeElement.blur();
        }
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loop);
        announce("Game resumed.");
    }

    function restartGame() {
        startGame();
    }

    function backToMenu() {
        AudioManager.play("click");
        AudioManager.stopAmbient();
        stopLoop();
        clearAllInputs();
        refreshMenuStats();
        setGameState(GAME_STATES.MENU);
        dom.btnStart.focus();
    }

    function completeLevel() {
        const clearBonus = 500;
        const timeBonus = Math.max(0, Math.round((120 - elapsedTime) * 4));
        const heartBonus = player.hp * 100;
        score += clearBonus + timeBonus + heartBonus;

        saveData.completions += 1;
        if (saveData.bestTime === null || elapsedTime < saveData.bestTime) {
            saveData.bestTime = elapsedTime;
        }

        const isNewHigh = score > saveData.highScore;
        if (isNewHigh) saveData.highScore = score;
        persistSaveData();

        spawnRing(PORTAL.x, PORTAL.y, "#ffe987");
        spawnBurst(PORTAL.x, PORTAL.y, "#9effc9", 36, 90, 260, "spark");
        triggerScreenFlash("rgba(255, 224, 118, 1)", 0.28, 0.55);
        AudioManager.pauseAmbient();
        AudioManager.play("win");
        draw();

        const secretsFound = secretRelics.filter(r => r.collected).length;
        endGame(
            GAME_STATES.WON,
            "LEVEL COMPLETED!",
            "You conquered all 5 zones and escaped!",
            isNewHigh,
            `Secrets ${secretsFound}/${secretRelics.length}  •  Enemies ${scoredEnemyIds.size}/${enemies.length}  •  Clear +${clearBonus}  •  Time +${timeBonus}  •  Hearts +${heartBonus}`
        );
    }

    function endGame(finalState, title, message, isNewHigh = false, bonusText = "") {
        if (finalState === GAME_STATES.LOST && score > saveData.highScore) {
            isNewHigh = true;
            saveData.highScore = score;
            persistSaveData();
        }

        dom.resultCard.classList.toggle("is-won", finalState === GAME_STATES.WON);
        dom.resultCard.classList.toggle("is-lost", finalState === GAME_STATES.LOST);
        dom.resultBadge.classList.toggle("hidden", !isNewHigh);

        dom.messageEyebrow.textContent = finalState === GAME_STATES.WON ? "EXPEDITION COMPLETE" : "EXPEDITION ENDED";
        dom.messageTitle.textContent = title;
        dom.messageSubtitle.textContent = message;
        dom.resultScore.textContent = String(score);
        dom.resultBest.textContent = String(saveData.highScore);
        dom.resultCrystals.textContent = `${crystals.filter(c => c.collected).length} / 3`;
        dom.resultTime.textContent = formatTime(elapsedTime);
        dom.hudScore.textContent = String(score);
        dom.hudBest.textContent = String(saveData.highScore);

        if (bonusText) {
            dom.resultBonus.textContent = bonusText;
            dom.resultBonus.classList.remove("hidden");
        } else {
            dom.resultBonus.classList.add("hidden");
        }

        const showCheckpointBtn = finalState === GAME_STATES.LOST && activeCheckpoint !== null;
        dom.btnCheckpoint.classList.toggle("hidden", !showCheckpointBtn);
        dom.btnCheckpoint.textContent = `FROM CHECKPOINT`;
        dom.btnRestart.classList.toggle("btn-primary", !showCheckpointBtn);
        dom.btnRestart.classList.toggle("btn-secondary", showCheckpointBtn);
        dom.btnRestart.textContent = finalState === GAME_STATES.WON
            ? "PLAY AGAIN"
            : showCheckpointBtn ? "RESTART LEVEL" : "TRY AGAIN";

        setGameState(finalState);
        (showCheckpointBtn ? dom.btnCheckpoint : dom.btnRestart).focus();
        announce(`${title} Score ${score}. High score ${saveData.highScore}.`);
    }

    // ========================================================
    // 15. Menu Panel & Settings Event Wiring
    // ========================================================

    function toggleInstructions(forceState) {
        const show = typeof forceState === "boolean"
            ? forceState
            : dom.instructions.classList.contains("hidden");
        dom.instructions.classList.toggle("hidden", !show);
        dom.btnHow.setAttribute("aria-expanded", String(show));
        if (show) {
            dom.settingsPanel.classList.add("hidden");
            dom.btnSettings.setAttribute("aria-expanded", "false");
        }
    }

    function toggleSettings(forceState) {
        const show = typeof forceState === "boolean"
            ? forceState
            : dom.settingsPanel.classList.contains("hidden");
        dom.settingsPanel.classList.toggle("hidden", !show);
        dom.btnSettings.setAttribute("aria-expanded", String(show));
        if (show) {
            dom.instructions.classList.add("hidden");
            dom.btnHow.setAttribute("aria-expanded", "false");
        }
    }

    function toggleMute() {
        AudioManager.unlock();
        saveData.settings.muted = !saveData.settings.muted;
        persistSaveData();
        syncVolumeUI();
        AudioManager.applyVolumes();
        if (!saveData.settings.muted) {
            AudioManager.play("click");
        }
        announce(saveData.settings.muted ? "Audio muted." : "Audio unmuted.");
    }

    function toggleReducedMotion() {
        AudioManager.unlock();
        AudioManager.play("click");
        saveData.settings.reducedMotion = !isReducedMotion();
        persistSaveData();
        syncAccessibilityUI();
        if (gameState === GAME_STATES.PAUSED || gameState === GAME_STATES.PLAYING) {
            draw();
        }
        announce(saveData.settings.reducedMotion ? "Reduced motion enabled." : "Reduced motion disabled.");
    }

    function bindVolumeSlider(sliderEl, key) {
        if (!sliderEl) return;
        sliderEl.addEventListener("input", () => {
            AudioManager.unlock();
            const val = Math.min(100, Math.max(0, Number(sliderEl.value))) / 100;
            saveData.settings[key] = val;
            if (val > 0 && saveData.settings.muted && key === "masterVolume") {
                saveData.settings.muted = false;
            }
            persistSaveData();
            syncVolumeUI();
            AudioManager.applyVolumes();
        });
    }

    function bindEvents() {
        dom.btnStart.addEventListener("click", startGame);
        dom.btnRetryLoad.addEventListener("click", startGame);

        dom.btnHow.addEventListener("click", () => {
            AudioManager.unlock();
            AudioManager.play("click");
            toggleInstructions();
        });

        dom.btnSettings.addEventListener("click", () => {
            AudioManager.unlock();
            AudioManager.play("click");
            toggleSettings();
        });

        dom.btnMenuSound.addEventListener("click", toggleMute);
        dom.btnSettingsMute.addEventListener("click", toggleMute);
        dom.btnSound.addEventListener("click", toggleMute);
        dom.btnPauseMute.addEventListener("click", toggleMute);
        if (dom.btnMsetMute) dom.btnMsetMute.addEventListener("click", toggleMute);

        dom.btnTestSfx.addEventListener("click", () => {
            AudioManager.unlock();
            if (saveData.settings.muted) {
                announce("Audio is currently muted. Unmute to hear the test sound.");
                return;
            }
            AudioManager.play("crystal");
        });

        dom.btnReducedMotion.addEventListener("click", toggleReducedMotion);
        dom.btnPauseMotion.addEventListener("click", toggleReducedMotion);
        if (dom.btnMsetMotion) dom.btnMsetMotion.addEventListener("click", toggleReducedMotion);
        if (dom.btnDismissRotate) {
            dom.btnDismissRotate.addEventListener("click", () => {
                AudioManager.unlock();
                AudioManager.play("click");
                DeviceManager.dismissRotateBanner();
            });
        }

        bindVolumeSlider(dom.sliderMaster, "masterVolume");
        bindVolumeSlider(dom.sliderMusic, "musicVolume");
        bindVolumeSlider(dom.sliderSfx, "sfxVolume");
        bindVolumeSlider(dom.mSliderMaster, "masterVolume");
        bindVolumeSlider(dom.mSliderMusic, "musicVolume");
        bindVolumeSlider(dom.mSliderSfx, "sfxVolume");

        const togglePause = () => {
            if (gameState === GAME_STATES.PLAYING) pauseGame();
            else if (gameState === GAME_STATES.PAUSED) resumeGame();
        };
        dom.btnPause.addEventListener("click", togglePause);
        if (dom.btnMobilePause) dom.btnMobilePause.addEventListener("click", togglePause);
        if (dom.btnMobileSettings) dom.btnMobileSettings.addEventListener("click", openMobileSettings);
        if (dom.btnMsetClose) dom.btnMsetClose.addEventListener("click", closeMobileSettings);
        dom.btnResume.addEventListener("click", resumeGame);
        dom.btnPauseRestart.addEventListener("click", restartGame);
        dom.btnPauseMenu.addEventListener("click", backToMenu);

        dom.btnCheckpoint.addEventListener("click", respawnFromCheckpoint);
        dom.btnRestart.addEventListener("click", restartGame);
        dom.btnMenu.addEventListener("click", backToMenu);

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("keyup", handleKeyUp);
        window.addEventListener("blur", handleWindowBlur);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("pagehide", () => {
            clearAllInputs();
            AudioManager.pauseAmbient();
        });
        window.addEventListener("pageshow", () => {
            if (gameState === GAME_STATES.PLAYING) AudioManager.resumeAmbient();
        });

        if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
            reducedMotionQuery.addEventListener("change", () => {
                syncAccessibilityUI();
                if (gameState === GAME_STATES.PAUSED) draw();
            });
        }

        // Unlock audio on the very first user gesture across PC, Android & iOS Safari
        const unlockOnce = () => AudioManager.unlock();
        document.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
        document.addEventListener("touchstart", unlockOnce, { once: true, passive: true });
        document.addEventListener("touchend", unlockOnce, { once: true, passive: true });

        bindTouchControls();
    }

    function init() {
        initCachedGradients();
        DeviceManager.init();
        AudioManager.init();
        refreshMenuStats();
        bindEvents();
        setGameState(GAME_STATES.MENU);
        // Warm-preload visual assets so Start feels instantaneous
        preloadAllAssets().catch(() => {});
    }

    window.startGame = startGame;
    window.restartGame = restartGame;
    window.backToMenu = backToMenu;

    init();
})();
