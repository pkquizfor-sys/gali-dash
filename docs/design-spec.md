# Gali Dash — Viral 3D Street Scooter Web Game Design

**Date:** 2026-12-24
**Status:** Ready for user approval (builder review complete)
**Working Title:** *Gali Dash* (placeholder — easy to rename before launch; intentionally distinct from *Gali Gali*)

---

## 1. Intent & Why

In December 2026, *Gali Gali* (`gali-gali-market.vercel.app`) broke out across India (32k+ visitors in one day on VibeGamer alone, 96% from India, 79% on mobile) by combining a hyper-relatable Indian market lane, fast `LEFT` / `RIGHT` / `HORN` reaction calls, humorous local rider commentary, and a zero-install mobile browser launch.

Our goal is to build an **original, stylized 3D remake/reimagining** that captures that same viral magic — instant mobile browser play, unmistakable neighborhood charm, hilarious clip-worthy moments, and crisp horn-and-dodge gameplay — while owning 100% of our code, art, audio, and branding.

We will also integrate **[morluto/rea](https://github.com/morluto/rea)** (*REA: Reverse Engineer Anything*) as our web-bundle and runtime-capture inspection tool to study authorized reference mechanics/patterns and continuously audit our own production builds (chunk layout, network cleanliness, mobile regressions).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Playable in under 3 seconds on mobile data:** Zero install, no account wall, small initial JS bundle, instant start from a single link.
- **Unmistakable cultural & visual charm:** Bright daylight stylized Indian bazaar (kirana/dairy/chai shopfronts with canvas-drawn signs, hanging bunting/laundry, blue water drums, scooters, auto-rickshaws, pedestrians, street dogs).
- **Phase 1 Focus (This Build Plan — M0–M3):** Ship a tight, polished **3-lane Rush Mode** sprint (2:00 timer) plus **Safe Ride** (calmer speed, forgiving timer) and **Endless** (3-heart survival) modifiers on one straight pooled 3D corridor.
- **Active horn gameplay:** Honking triggers a dual-tone horn sound, visual ripple, and actively parts full-width crowds/dogs/carts blocking the lane ahead.
- **Built-in shareability:** End-of-run summary with clean calls, max combo, distance/time, and a one-tap shareable result card (clipboard text + generated canvas PNG image for WhatsApp/X/Reels).
- **REA-backed engineering loop:** Use `morluto/rea` to inspect bundle structure, module edges, and runtime browser captures before each milestone release.

### Deferred to Phase 2 (Follow-Up Plan, Not in M0–M3)
- **Free Roam Courier Mode:** Compact, navigable 3D bazaar loop with a 4th title-screen pill (`Free Roam`), soft wall bounces, no-fail exploration, 4–5 optional courier jobs (*Mango Pickle*, *Cutting Chai*, *Tiffin*, *Sweets*), and a celebratory completion stamp + Share Card. Will be designed and planned in a separate follow-up once Rush Mode is playable and audited.

### Non-Goals (Out of Scope for v1)
- Online multiplayer, leaderboards, user accounts, or backend database.
- Real-world filmed street video playback or camera-tracked QTE footage.
- Native Android/iOS store apps or APKs (web browser only; mobile-friendly PWA manifest optional later).
- Monetization, ads, or payment flows.
- Copying or cloning any proprietary code, brand name, video footage, audio, or assets from *Gali Gali* or any other game.

### Anti-Goals (Failure Even If It "Works")
- **Slow or laggy on budget Android phones:** If a mid/low-tier phone drops below ~30 FPS or takes >5 seconds on 4G to load, the viral mobile loop fails.
- **Generic untextured low-poly box look:** If the lane doesn't immediately read as a lively Indian *gali* in a 2-second muted clip, it won't spread.
- **Frustrating mobile touch controls:** Unresponsive steering or awkward button placement destroys mobile retention (where ~80% of traffic comes from).
- **Audio breaking silently:** Browsers block autoplay audio; failing to unlock Web Audio cleanly on first tap kills half the game's humor and horn satisfaction.

---

## 3. Constraints

- **Host environment:** Linux x64, Node.js `v22.23.5` (meets REA's `>=22.23.4` requirement; note REA's SQLite inspection tool is unavailable on Node 22 and is not needed for this project).
- **No existing codebase:** `/home/antigravity` starts empty; this is a greenfield project.
- **Network & asset budget:** Keep external image/audio downloads near zero by using procedural 3D geometry, runtime `<canvas>` textures for shop signs/decals, and Web Audio API synthesis. Target **≤ 350 KB gzipped** initial JS bundle.
- **Legal & ethical REA use:** Only use REA on our own code/builds and targets we are explicitly authorized to examine. Never extract or redistribute copyrighted assets/code from third-party commercial sites.
- **Browser compatibility:** Modern mobile Chrome (Android), Safari (iOS), and desktop Chrome/Edge/Firefox with WebGL.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **1. Stylized 3D Market (Three.js + TypeScript)** | Single procedural low-poly 3D engine powering the Rush lane-dodge game (and extensible to Free Roam in Phase 2). | Tiny bundle, zero video licensing/privacy issues, strong clippability, easy to extend. Requires disciplined mobile WebGL optimization. | **Selected by user** |
| **2. Pseudo-3D First-Person Arcade (Canvas 2D)** | OutRun-style scrolling 2D perspective with illustrated storefronts and reflex prompts. | Fastest MVP and locked 60 FPS on cheapest phones, but drops 3D exploration upside. | Rejected |
| **3. Real-Video Hybrid + Separate 3D Mode** | Real filmed market footage with QTE overlay plus separate 3D Free Roam. | Highest photoreal shock factor *only* with owned footage; heavy mobile bandwidth, privacy/bystander risk, and double the build effort. | Rejected |

---

## 5. Decisions: User vs. Builder Calls

### Explicitly Decided by User
- Remake/reimagine a **viral web game** — picked **Gali Gali-style street scooter game**.
- Use **Approach 1: Stylized 3D Market (Three.js + TypeScript)**.
- Incorporate **[morluto/rea](https://github.com/morluto/rea)** into the project workflow.
- **Rush Mode core mechanic:** **3-lane discrete dodge runner** (Option A) — freely hop left/right across 3 lanes at any time; `LEFT` / `RIGHT` callouts warn toward open lanes around incoming obstacles.

### Our Calls (Locked Unless User Overrides)
- **Initial build plan scope:** **M0–M3 (Rush + Safe Ride + Endless + Share Card + REA audits)**; Free Roam Courier Mode moves to a clean Phase 2 follow-up plan so the initial architecture stays lean and ships faster.
- **Corridor geometry (Rush Mode):** **Strictly straight pooled 3D corridor** along the Z-axis with flat fog culling and subtle camera banking/sway. *"Blind corner"* / *"Dark turn"* events are visual corner hazards blocking specific lanes, not 90° world-space rotations.
- **`HORN` mechanic & cooldown:** `HORN` obstacles span **all 3 lanes** (crowd/dogs/carts blocking the full narrow *gali*) so honking is genuinely required to part them. Horn has a **0.6 s cooldown** and brief visual ripple so holding/spamming cannot cheese calls. Honking freely outside a prompt plays the playful sound and scatters ambient props with zero penalty.
- **Storefront signage script:** **Romanized Hinglish/English** rendered onto runtime `<canvas>` textures (e.g., *"Sharma Kirana"*, *"Bhola Dairy"*, *"Chai Point"*, *"Lucky Tailors"*, *"Gupta Electronics"*). Avoids webfont downloads, stays inside the ≤ 350 KB gzipped bundle budget, and guarantees zero broken Devanagari glyphs in Linux headless Chrome or older mobile browsers.
- **Working title:** *Gali Dash* (placeholder).
- **Language mix:** Hinglish/English rider banter (*"Arre bhai!"*, *"Side please!"*, *"Beep beep!"*, *"Ek number!"*, *"Bach gaye!"*) with crisp English HUD labels.
- **Camera view:** Third-person tight over-the-shoulder / low-handlebars hybrid view framed cleanly for both portrait mobile and landscape desktop via responsive FOV.
- **Build tooling:** Vite + TypeScript + Three.js + Vitest for pure simulation unit tests, with lightweight vanilla DOM/CSS for the HUD (no React overhead).
- **Persistence:** `localStorage` only (best score, best streak, mute toggle, control preference).
- **Hosting target:** Static SPA build (`dist/`), ready for any static host (or Cloud Run static container later if desired).

---

## 6. Game Design Details

### 6.1 Core Loop — Rush Mode (M0–M3)
1. **Title Overlay on Live World:** The sunny 3D market lane is *already alive and slowly scrolling* behind the title screen (ambient pedestrians, fluttering bunting, parked scooters). Single big **PLAY** button + compact mode pills (`Rush`, `Safe`, `Endless`) + mute icon.
2. **Active Run:**
   - **Modes:** `Rush` (2:00 timer, `-5s` bump penalty), `Safe` (2:30 timer, slower ramp, `-2s` bump penalty), `Endless` (no timer, 3 hearts, `-1` heart per bump).
   - **3-Lane Discrete Steering:** Player occupies lane `-1` (left), `0` (center), or `+1` (right). Tapping Left/Right steps one lane smoothly via eased interpolation (with **~150 ms input buffering**). Pressing outward while already on the edge triggers a tiny playful handlebar wobble without penalty.
   - **Event & Callout System:**
     - **Lane-dodge obstacles** (block 1 or 2 lanes, always leaving ≥ 1 safe lane): *Chai cart*, *Parked auto*, *Blue drums*, *Fruit stall*, *Oncoming bicycle*, *Blind-corner vendor*. An early `LEFT` / `RIGHT` banner points toward the nearest safe lane (never requires being in a "wrong" lane first — players can dodge early!).
     - **Full-width `HORN` events** (span all 3 lanes): *Morning crowd*, *Crossing cows/dogs*, *Procession carts*. A `HORN` banner pulses ahead; pressing `Space` / Horn pad inside the active window parts the crowd outward smoothly to reveal a clear path.
   - **Scoring & Feedback:**
     - *Clean Clear / Honk:* Points + combo increment + upbeat rising chime + brief speed surge + happy rider quip.
     - *Near-Miss Bonus:* Passing adjacent to an obstacle or honking just in time → bonus sparkle + *"Bach gaye!"* toast.
     - *Bump / Missed Horn:* Soft comical bonk + screen shake + brief hit-pause + combo reset + mode penalty (time or heart).
   - **Escalation:** Speed and spawn density ramp smoothly over the run, capped at a fair readable ceiling so skill beats randomness.
3. **End-of-Run Summary & Share Loop:**
   - Instant stat card: Score, Clean Calls, Misses, Max Streak, Best Score badge.
   - **Ride Again** (1 tap, instant reset with zero reload) + **Share Result** (copies compact text recap or shares/downloads a canvas-generated PNG score card via Web Share API when supported).

### 6.2 Controls & Accessibility
| Action | Desktop Keyboard | Mobile Touch |
|---|---|---|
| Hop Lane Left / Right | `A`/`D` or `←`/`→` | Left-side tap pads OR horizontal swipe anywhere on playfield |
| Horn | `Space` | Large right-thumb Horn button (shows subtle 0.6 s cooldown ring) |
| Reset Run | `R` | Pause/reset icon |
| Mute Audio | `M` | Top-corner speaker icon |

- Color-blind-safe call icons: directional arrows + distinct horn icon + high-contrast text (never color alone).

### 6.3 Visual & Audio Direction
- **Palette:** Warm sunlit sandstone, terracotta roofs, mint/teal/saffron/cobalt shuttered shops, vivid marigold garlands, fluttering pastel laundry overhead, bright blue plastic water drums, dark asphalt with dusty edges.
- **Zero-download signage:** Procedural offscreen `<canvas>` generates crisp Romanized Hinglish/English storefront boards once at startup and caches them as `CanvasTexture`s.
- **Procedural Web Audio:**
  - Soft purring scooter engine oscillator mapped to speed.
  - Classic dual-tone scooter horn (`Space` / Horn pad) with playful lane echo, throttled cleanly by the 0.6 s cooldown.
  - Positive chime (pitch rises with combo), soft rubbery bump SFX, subtle ambient breeze/hum.
  - Unlocked cleanly on the first pointer/key interaction.

---

## 7. Technical Architecture

### 7.1 Workspace Layout
```text
/home/antigravity/
├── docs/superpowers/specs/       # Design specs (this file)
├── tools/rea/                    # Cloned morluto/rea (or invoked via npx rea-agents)
└── game/                         # Gali Dash Vite + TypeScript + Three.js app
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── src/
    │   ├── core/                 # Pure simulation logic (no DOM/Three.js imports)
    │   │   ├── types.ts
    │   │   ├── rushEngine.ts     # Spawner, lane-dodge/horn rules, scoring, timers, hearts
    │   │   ├── physics.ts        # Discrete 3-lane stepping, interpolation, 150ms input buffer, collision
    │   │   ├── banter.ts         # Reactive Hinglish/English rider quips
    │   │   └── storage.ts        # localStorage high scores & settings
    │   ├── render/               # Three.js scene, procedural assets & VFX
    │   │   ├── sceneManager.ts   # Renderer, camera, lighting, DPR scaling, resize
    │   │   ├── textures.ts       # Procedural canvas textures (Romanized signs, road, tiles)
    │   │   ├── marketKit.ts      # Reusable shops, drums, awnings, laundry, bunting
    │   │   ├── entities.ts       # Scooter, pedestrians, dogs, autos, carts, cyclists
    │   │   └── rushWorld.ts      # Infinite recycling Z-axis segment streamer & pools
    │   ├── audio/
    │   │   └── soundEngine.ts    # Web Audio synthesizer, unlock handler, cooldown-safe horn
    │   ├── ui/
    │   │   ├── hud.ts            # Lightweight DOM HUD, call banners, banter toast, summary
    │   │   ├── touchControls.ts  # Mobile tap/swipe steering & thumb horn button
    │   │   └── shareCard.ts      # Canvas PNG & text share generator
    │   └── main.ts               # App bootstrap, fixed-timestep loop, mode switching
    └── tests/
        ├── rushEngine.test.ts    # Unit tests for spawning, horn cooldown, scoring, penalties
        └── physics.test.ts       # Unit tests for 3-lane stepping, clamping, input buffering
```

### 7.2 Performance Architecture
- **Fixed-timestep simulation** (60 Hz step with clamped `dt <= 0.05s`) separated from `requestAnimationFrame` rendering.
- **Object pooling & Z-axis segment recycling** (zero GC spikes during sprints).
- **Dynamic quality governor:** Caps DPR at `min(window.devicePixelRatio, 2)`, uses cheap Lambert/Basic materials + fake blob shadows under entities (avoiding costly real-time shadow maps on mobile), and supports auto-downgrade if rolling frame time exceeds ~28 ms.

---

## 8. REA (`morluto/rea`) Integration Workflow

1. **Setup (M0):** Verify Node `v22.23.5` (`linux x64`). Clone `https://github.com/morluto/rea.git` into `tools/rea/` (or invoke `npx -y rea-agents@latest` where appropriate) and confirm readiness for web & JavaScript tools.
2. **Pre-build Study (Optional, Authorized Only):** Use REA's `analyze-web-bundle` / `observe-web-session` only on open-source / authorized reference demos or our own early prototype to document clean patterns (input buffering, chunk boundaries, audio unlock flow).
3. **Milestone Build Audits (M2, M3):**
   - Run `rea analyze-web-bundle` against `game/dist/` after each `npm run build` to verify module graph cleanliness, catch accidental bloated dependencies, and confirm zero unexpected external endpoints.
   - Run `rea observe-web-session` & `rea compare-web-captures` across milestone snapshots (desktop + mobile viewport) to catch console errors, failed resource loads, or DOM/layout shifts.
   - Keep saved Evidence JSON snapshots in a gitignored `.rea-evidence/` folder for before/after comparisons.

---

## 9. Phased Milestones & Verification Criteria (Phase 1: M0–M3)

- **M0 — Environment & REA Ready:** `morluto/rea` cloned/checked, `game/` scaffolded with Vite + TS + Three.js + Vitest, baseline `npm run build` and `npm test` green.
- **M1 — Playable 3D Market Slice:** Vibrant sunlit straight *gali* scrolling endlessly, procedural shopfronts/signs/bunting/drums, controllable scooty with snappy 3-lane hopping, responsive desktop + mobile touch/swipe controls.
- **M2 — Rush Mode Loop, Horn & Juice:** Lane-dodge obstacle patterns + `LEFT`/`RIGHT` early signposts, full-width `HORN` events with 0.6 s cooldown parting crowds/dogs, near-miss scoring, escalating speed curve, procedural Web Audio SFX/engine/horn, Hinglish rider banter toast, End-of-Run summary + Share card. All `core/` rules covered by passing Vitest tests.
- **M3 — Modes, Optimization & REA Audit:** Safe Ride & Endless modes wired, `localStorage` persistence, mobile portrait/landscape polish, dynamic quality tuning, and full REA `analyze-web-bundle` + `compare-web-captures` pass verifying ≤ 350 KB gzipped initial bundle and zero runtime/console errors.

*(Phase 2 follow-up plan after M3: Free Roam Courier Mode with 4th title-screen pill, lazy-loaded bazaar loop, soft wall bounces, no-fail courier deliveries, and completion Share Card.)*

---

## 10. Left to the Builder

The builder has full freedom to decide:
- Exact color hex values, lighting angles, fog tint, and building height variations within the sunlit Indian market aesthetic.
- Exact storefront names, Hinglish banter strings, and obstacle flavor text (keep all original and playful).
- Specific procedural Web Audio oscillator waveforms, frequencies, and envelope timings.
- Exact lane width (e.g., ~2.2–2.6 m per lane), obstacle spacing math, horn active window distance, and call lead-time tuning (playtest to make the first 15 seconds welcoming and minute 2 exhilarating).
- Exact PNG layout of the shareable score card.
- Whether to use `npx rea-agents@latest` or a local build inside `tools/rea/` depending on speed/offline preference during setup.
