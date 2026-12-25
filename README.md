# Gali Dash

An original stylized 3D Indian market scooter dodge game built with **Three.js**, **TypeScript**, **Vite**, and **Vitest** — inspired by the viral zero-install mobile browser game wave, with 100% original code, procedural 3D art, canvas-drawn Hinglish storefront signs, and synthesized Web Audio.

## Features
- **3 Game Modes:** `Rush` (2:00 sprint, -5s bump), `Safe Ride` (relaxed 2:30 pace, -2s bump), and `Endless` (3-heart survival).
- **Discrete 3-Lane Dodging + 150ms Input Buffering:** Smooth eased hops with handlebar banking and edge wobble.
- **Active `HORN` Mechanic:** Full-width crowds, sleepy dogs, and handcarts part outward when you honk (0.6s cooldown).
- **Zero-Download Procedural Assets:** Canvas textures (`SHARMA KIRANA`, `BHOLA DAIRY`, `CHAI POINT`, `RAJU SWEETS`, etc.), marigold garlands, overhead laundry, blue drums, and Web Audio synthesizer (engine purr, dual-tone horn, combo chimes, bump SFX).
- **Mobile-First & Shareable:** Touch pads, horizontal swipe steering, horn cooldown ring, portrait-adaptive camera FOV, `localStorage` best scores, and a generated PNG/text Share Card.
- **Tiny Bundle:** ~138 KB gzipped total (`~15.8 KB` game + `~119 KB` Three.js chunk).

## Quick Start

```bash
cd game
npm install
npm test          # Run pure simulation unit tests (Vitest)
npm run build     # Type-check & build production bundle into dist/
npm run dev       # Start local Vite dev server
```

## Audit with REA (`morluto/rea`)

```bash
npx -y rea-agents@latest analyze-javascript-application ./dist --json > .rea-audit.json
```

## Controls
| Action | Desktop | Mobile |
| --- | --- | --- |
| Hop Lane Left / Right | `A` / `D` or `←` / `→` | Left thumb pads or horizontal swipe |
| Horn | `Space` | Right thumb `HORN` button |
| Restart Run | `R` | Top-right restart button |
| Mute Audio | `M` | Top-right speaker button |
