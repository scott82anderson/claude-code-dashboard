# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A local web dashboard for Claude Code that reads data from `~/.claude` to display usage stats, session history, project activity, plans, and settings. All data stays local — nothing is sent externally.

## Commands

- **Dev:** `npm run dev` — starts Express backend (port 3001) and Vite frontend (port 3000) concurrently
- **Build:** `npm run build` — Vite build + TypeScript type-check
- **Preview:** `npm run preview` — build then serve via Express

No test framework is configured.

## Architecture

**Two-process dev setup:** The frontend (Vite/React on :3000) proxies `/api` requests to the Express backend (:3001). In production, Express serves the built Vite output from `dist/` and handles the SPA fallback.

**Backend** (`server/`):
- `server/index.ts` — Express entry point, mounts all route handlers under `/api`
- `server/routes/` — one router per domain (stats, projects, sessions, settings, plans, memory, history)
- `server/services/claudeDir.ts` — all file access goes through `resolveSafePath()` which enforces an allowlist and blocks path traversal. Only `stats-cache.json`, `settings.json`, `history.jsonl`, `projects/`, and `plans/` are accessible
- Backend runs via `tsx` (no compile step needed)

**Frontend** (`src/`):
- React 19 + React Router (BrowserRouter) + TanStack React Query for data fetching
- `src/api/client.ts` — thin `fetchApi` wrapper over `/api`
- `src/api/hooks.ts` — all React Query hooks (one per API endpoint). This is the single place that wires API calls to the UI
- `src/types/index.ts` — shared TypeScript interfaces for all API response shapes
- Styling: Tailwind CSS 4 via `@tailwindcss/vite` plugin
- Path alias: `@` maps to `src/`

**Data sources** (all from `~/.claude`):
| Data | File |
|------|------|
| Usage stats | `stats-cache.json` |
| Projects & sessions | `projects/*/` (JSONL session files) |
| Plans | `plans/*.md` |
| Settings | `settings.json` |
| History | `history.jsonl` |

## Key Conventions

- ESM throughout (`"type": "module"` in package.json); server imports use `.js` extensions
- Express 5 (async route handlers supported natively)
- Settings and memory files are the only writable data; everything else is read-only
