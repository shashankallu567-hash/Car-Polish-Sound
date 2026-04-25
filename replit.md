# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains an endless car racing game called "Turbo Rush" as the main artifact.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### car-racing-game (React + Vite, previewPath: `/`)
An endless top-down car racing game built with HTML5 Canvas + React.

**Architecture:**
- `src/game/constants.ts` — All game constants (speeds, sizes, lane counts, etc.)
- `src/game/types.ts` — TypeScript types for game entities
- `src/game/engine.ts` — Pure game logic: physics, collision, spawning, scoring
- `src/game/renderer.ts` — Canvas rendering: road, cars (PNG sprites), particles, UI
- `src/game/input.ts` — Keyboard and touch/swipe input handling
- `src/game/audio.ts` — Web Audio API synthesized sound (engine, coins, crash, nitro, powerups)
- `src/game/storage.ts` — localStorage persistence (scores, coins, skins, achievements)
- `src/screens/` — React screen components: Splash, Home, GameCanvas, HUD, Pause, GameOver, Shop, Leaderboard, Settings

**Car assets (PNG):**
- `public/assets/car-player.png` — Red player car (top-down)
- `public/assets/car-skin-2.png` — Orange alternate skin
- `public/assets/car-skin-3.png` — Purple alternate skin
- `public/assets/car-enemy-1.png` through `car-enemy-4.png` — Traffic car variants

**Features:**
- Smooth 60fps requestAnimationFrame game loop
- 4-lane road with parallax city background
- Nitro boost (SPACE/SHIFT), near-miss bonus, coins
- Shield + Slow-motion power-ups
- 3 unlockable car skins (coin shop)
- 7 achievements
- Daily reward system
- Local leaderboard (top 10)
- Full audio (synth engine drone, coin pickup, crash, nitro blast)
- Particle effects, floating score text, screen shake on crash
- Mobile support (swipe + tap controls)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
