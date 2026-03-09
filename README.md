# Claude Dashboard

A local web dashboard for [Claude Code](https://docs.anthropic.com/en/docs/claude-code) that gives you visibility into your usage patterns, session history, project activity, and configuration — all by reading data from your `~/.claude` directory.

![Claude Dashboard](screenshot.png)

## Features

- **Dashboard** — Overview of total sessions, messages, active days, daily activity trends, and hourly usage heatmap
- **Projects** — Browse all your Claude Code projects, see session counts and recent activity
- **Session Viewer** — Read full conversation history with rendered markdown, collapsible thinking blocks, and tool call details
- **Analytics** — Daily message trends, token usage by model, cost breakdown, and hourly activity patterns
- **Plans** — Browse and read saved markdown plan files
- **Settings** — View and edit Claude Code configuration (effort level, allowed permissions) with automatic backups

## Tech Stack

**Frontend:** React 19, React Router, TanStack React Query, Recharts, Tailwind CSS 4, Lucide icons, Vite

**Backend:** Express 5, Node.js, TypeScript

All data is read from your local `~/.claude` directory. Nothing is sent externally.

## Getting Started

### Prerequisites

- Node.js 20+
- An existing [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installation (the dashboard reads from `~/.claude`)

### Install

```bash
git clone https://github.com/scott82anderson/claude-code-dashboard.git
cd claude-code-dashboard
npm install
```

### Development

```bash
npm run dev
```

This starts both servers concurrently:
- Frontend on [http://localhost:3000](http://localhost:3000)
- Backend API on port 3001 (proxied via Vite)

### Production

```bash
npm run build    # Build frontend + type-check
npm run preview  # Build and serve
```

## Project Structure

```
src/
  components/
    analytics/       Charts and model breakdowns
    dashboard/       Stat cards, activity chart, heatmap
    layout/          Sidebar and app shell
    plans/           Plan file viewer
    projects/        Project list and detail pages
    sessions/        Session viewer and message rendering
    settings/        Settings editor
    shared/          Reusable UI components
  api/
    client.ts        Fetch wrapper
    hooks.ts         React Query hooks
  types/             TypeScript interfaces
  lib/               Formatting and color utilities

server/
  routes/            Express route handlers
  services/
    claudeDir.ts     Safe path resolution for ~/.claude
    jsonlParser.ts   JSONL streaming parser with pagination
  index.ts           Express entry point
```

## How It Works

The backend reads directly from Claude Code's data directory (`~/.claude`):

| Data | Source |
|------|--------|
| Usage stats | `stats-cache.json` |
| Projects & sessions | `projects/*/` — JSONL session files |
| Session messages | `projects/<id>/<session>.jsonl` |
| Plans | `plans/*.md` |
| Settings | `settings.json` |
| History | `history.jsonl` |

The backend enforces path safety — only allowed directories are accessible and path traversal is blocked. Sensitive directories (debug, telemetry, backups) are never exposed.

## Security

- **Read-only by default** — Only settings and memory files are writable
- **Local only** — All data stays on your machine
- **Path validation** — All file access is sandboxed to `~/.claude` with an allowlist
- **Automatic backups** — Settings changes create a backup before writing

## License

MIT License — see [LICENSE](LICENSE) for details.
