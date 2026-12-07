<p align="center">
  <img src="web/public/devzard-mark.svg" width="80" height="80" alt="Devzard">
</p>

<h1 align="center">DEVZARD</h1>
<p align="center"><strong>TALENT × OPPORTUNITY</strong></p>
<p align="center">The open-source AI job search agent — local-first, on your machine.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-black?style=flat-square" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React">
  <img src="https://img.shields.io/badge/Tailwind-4.2-06B6D4?style=flat-square" alt="Tailwind">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License">
  <img src="https://img.shields.io/badge/Devzard-v0.18-00C7E8?style=flat-square" alt="Devzard">
</p>

---

## What is Devzard?

Devzard is a **local-first AI workspace for job seekers**. Paste a job → it tells you if it's still open and if it fits you (A–F score). It tailors your CV, drafts cover letters, tracks your pipeline, and lets you apply — all on your machine. No data leaves your device except to the AI provider you choose.

- **Evaluate any job** — A–F fit score, legitimacy check, company context, posting still-open check
- **CV Studio** — Tailor a CV per job with live HTML preview, 3 templates, AI polish (optional)
- **CV Maker** — Build a CV from scratch (form → markdown → `cv.md` + versioned `output/cv-*.md`)
- **Pipeline** — Track every application (N, company, role, status, follow-ups) in `data/applications.md`
- **Explore & Jobs** — Discover roles via portals, keyword match, scheduled scans
- **Inbox & Follow-ups** — Job alerts from Gmail, follow-up cadence, quiet-companies filter
- **Analytics** — Funnel, sankey, timeline, funnel-velocity from your own data
- **Local AI** — Bring your own keys (OpenAI, Anthropic, Gemini, OpenRouter) or **Custom APIs** like VS Code Cline (any OpenAI-compatible endpoint: Ollama, LM Studio, vLLM, Together, Groq, OpenRouter)

> **One-click start:** Double-click `start.bat` (Windows) or `./start.sh` (macOS/Linux) — it starts `opencode` in background and the web on `http://localhost:3000`.

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/Evilcurious/jobs.git devzard
cd devzard

# 2a. One-click (recommended)
# Windows: double-click start.bat
# macOS/Linux:
chmod +x start.sh && ./start.sh

# 2b. Manual
npm --prefix web install
npm --prefix web run dev -- -H 127.0.0.1 -p 3000
# open http://localhost:3000
```

**Requirements:** Node ≥22.13 (or ≥23.4), npm. Optional: `opencode` (`npx -y opencode`) for background agent commands.

---

## Features

| Area | What it does |
|------|-------------|
| **Today / Pipeline** | Your queue: awaiting decision, follow-ups, analytics snapshot |
| **CV & CV Maker** | `cv.md` editor + 7-step maker wizard → `/cv/maker` with AI polish |
| **Cover Letters** | Draft per-job from templates + tones |
| **Documents** | Auto-discovered `output/*.pdf` + `output/*.md` (every new CV saved) |
| **Explore** | AI search + portal crawling, filter builder, schedule jobs |
| **Jobs** | Saved discoveries with worker feedback |
| **Portals** | Configure ATS boards per company |
| **Follow-ups** | Cadence rules, overdue detection, `next-date` dialog |
| **Settings** | **Look & Feel** (16 themes, 14 languages, 16 pure-CSS cursors), **AI Keys**, **Integrations** (Gmail/Notion/Drive + Google OAuth), **Custom APIs** (Cline-style), **Templates** |

### Look & Feel

- **16 Themes:** Devzard Dark/Light, Midnight, Ocean, Forest, Sunset, Nebula, Dracula, Solarized Light/Dark, Nord, Tokyo Night, Catppuccin, Monokai, Graphite, AMOLED — CSS vars via `THEME_CSS`, persisted in `localStorage:devzard:theme-id`, hydrated with rAF (no lag)
- **14 Languages, 16 Cursors** — native CSS `cursor` values only (GPU, no JS follower), instant switch

### Custom APIs (like Cline)

Settings → Custom APIs → Add any `POST /v1/chat/completions` endpoint:

- **Name, Base URL** (`https://api.openai.com/v1` or `http://localhost:11434/v1`), **Model, API Key**
- Stored in `.devzard/custom-apis.json`, testable via `PATCH /api/custom-apis`
- Used as fallback for CV polish if no built-in key is set

### Integrations

- **Gmail**, **Notion**, **Google Drive**, **Google OAuth 2.0** — all in `.devzard/integrations.json` or env (`GMAIL_TOKEN_JSON`, `NOTION_API_KEY`, `GOOGLE_CLIENT_ID/SECRET`). Configure in `Settings → Integrations`.

---

## Project Structure

```
.
├── start.bat / start.sh        # one-click launch (opencode + web)
├── web/                        # Next.js 16 dashboard (@devzard/web)
│   ├── server.mjs              # bind-host aware launcher
│   ├── src/app/                # app router (today, pipeline, cv, jobs, portal, docs, settings)
│   ├── src/components/         # app-shell, look-popup, cv-maker, integrations, custom-apis
│   ├── src/lib/                # devzard.ts, themes.ts, api-keys-store, custom-apis-store, bind-host
│   └── public/                 # devzard-logo.jpg, devzard-mark.svg
├── lib/                        # core CLI (cv-payload, eval, portals, scan)
├── modes/                      # evaluation modes per market
├── templates/                  # CV/cover templates
└── .devzard/                   # local data (gitignored): api-keys.json, integrations.json, custom-apis.json
```

User data stays in: `cv.md`, `data/applications.md`, `data/pipeline.md`, `reports/`, `output/`, `modes/_profile.md`, `.devzard/` — update-safe (see `DATA_CONTRACT.md`).

---

## Configuration

| Env | Purpose |
|-----|---------|
| `DEVZARD_WEB_ALLOWED_HOSTS` | Extra hosts for dashboard (loopback always allowed) |
| `DEVZARD_ALLOWED_ORIGINS` | Extra origins (e.g. browser extension) |
| `DEVZARD_ROOT / DEVZARD_DATA_DIR` | Override data root |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` | Or set via `Settings → AI Keys` (stored locally) |

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, Tailwind 4, lucide-react, paper-design shaders
- **AI:** OpenAI-compatible (OpenAI, Anthropic, Google, OpenRouter, any custom endpoint)
- **Local:** Node 22, js-yaml, pdfjs-dist, Playwright (optional MCP)

---

## Credits

**Built by Devzard.** All design, code, and docs © Devzard.

- Website / Brand: **Devzard — Talent × Opportunity**
- License: MIT — see `LICENSE`

> Maintained solely by **Devzard**.

---

## License

MIT — do what you want, keep the copyright notice. See `LICENSE`.

---

<p align="center"><strong>Devzard</strong> — Where talent meets opportunity.</p>
