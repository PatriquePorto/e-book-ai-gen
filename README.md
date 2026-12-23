<div align="center">
  <img src="docs/banner.svg" alt="E-bookFlow — from idea to published e-book" width="100%" />
  <br /><br />

  <strong>Turn a brief into a complete e-book — structure, text and design — with an AI chain that refuses to give up.</strong>

  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
    <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
    <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
    <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white" />
    <img alt="Express 4" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" />
  </p>
  <p>
    <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white" />
    <img alt="JWT HS256" src="https://img.shields.io/badge/Auth-JWT_HS256-000000?logo=jsonwebtokens&logoColor=white" />
    <img alt="OpenRouter" src="https://img.shields.io/badge/AI-OpenRouter-8B5CF6" />
    <img alt="Gemini fallback" src="https://img.shields.io/badge/Fallback-Gemini-4285F4?logo=google&logoColor=white" />
    <img alt="195 tests" src="https://img.shields.io/badge/Tests-195_passing-2C5247" />
  </p>

  <a href="#overview">Overview</a> · <a href="#interface">Interface</a> · <a href="#features">Features</a> · <a href="#tech-stack">Tech stack</a> · <a href="#architecture">Architecture</a> · <a href="#api">API</a> · <a href="#getting-started">Getting started</a>
</div>

---

## Overview

**E-bookFlow** is a full stack application that takes a user from a loose idea to a designed e-book, ready to read, edit and download as PDF, EPUB or HTML. The product pairs a carefully crafted editorial experience in the frontend — the **Soft Indigo & Sage** design system — with a backend that orchestrates AI content generation, per-user persistence and a cross-provider fallback chain.

The differentiator is not just "calling an AI": it is doing that in a **reliable, secure and presentable** way — with step-by-step feedback in the UI, real request cancellation, data isolation, usage limits and automatic recovery when a free model runs out of quota.

> **In one sentence:** React 19 + Node.js + MongoDB + generative AI, with enough engineering to keep working when the provider fails.

For a deeper Portuguese study guide covering architecture, data model, AI pipeline, trade-offs and interview notes, see [`docs/LEVANTAMENTO-TECNICO.md`](docs/LEVANTAMENTO-TECNICO.md).

### The problem it solves

Creating an e-book involves three different jobs: **structuring** the narrative, **writing** thousands of words while keeping coherence, and **designing** the result. E-bookFlow automates the whole pipeline in a single experience, while the user keeps control of the brief, style, theme, language and chapter count.

---

## Interface

### Landing page

![E-bookFlow landing page](docs/screenshots/landing.png)

### Application

| Dashboard | Generate e-book |
|:---:|:---:|
| ![Dashboard with library](docs/screenshots/dashboard.png) | ![Generation form](docs/screenshots/generate.png) |

### Authenticated screens

| Screen | Route | What it does |
|---|---|---|
| **Dashboard** | `/dashboard` | Greeting, library indicators, recent projects, templates and generation shortcuts. |
| **Creator** | `/generate` | Three-step wizard: briefing, style/theme/language/chapters, review. Shows live stages, timer, cancellation and retry. Accepts `?theme=<id>`. |
| **Library** | `/ebooks` | Project cards with search, status filters and optimistic delete. |
| **Templates gallery** | `/templates` | Eight editorial identities with search, category filter, preview dialog and "use template" handoff. |
| **Reader** | `/ebooks/:id` | Theme-driven reading view with sticky table of contents, active chapter tracking and font size (`sm`, `md`, `lg`). |
| **Chapter editor** | `/ebooks/:id/editor` | Section navigation, title and body editing with a lightweight toolbar, live preview, sanitized save and unsaved-change guard. |
| **Export** | `/ebooks/:id/export` | PDF (browser print dialog), EPUB 3 (built client-side) and standalone HTML download. |
| **Settings** | `/settings` | Profile name, password change, persisted creation/reading preferences, and permanent account deletion with password + `EXCLUIR` confirmation. |

Aliases `/create` and `/library` redirect to `/generate` and `/ebooks`.

### Authentication and responsiveness

<p align="center">
  <img src="docs/screenshots/login.png" alt="Login screen" width="72%" />
  <img src="docs/screenshots/landing-mobile.png" alt="Landing page on mobile" width="19%" />
</p>

> Screenshots are illustrative captures with demo data. Run the app locally to see the current Soft Indigo & Sage interface, including the reader, editor, export and settings screens.

---

## Highlights

| | |
|---|---|
| **Resilient AI** | Cascading fallback across models and providers, cooldown for exhausted quotas, timeouts, retries and error codes translated into user-facing messages. |
| **Secure by default** | bcrypt passwords, HS256 JWT, protected routes, every query filtered by `req.user.id`, input validation and AI-generated HTML sanitized to an editorial allowlist before reading, editing or exporting. |
| **Product design** | Soft Indigo & Sage identity (Manrope, Inter, Literata, Instrument Serif), responsive sidebar shell, dashboard, 3-step generator wizard, library, templates gallery, reader, chapter editor, export and settings. |
| **Testable engineering** | 195 automated tests, dependency injection in middleware, routes and the AI provider, plus unit tests for EPUB/ZIP building, preferences and user APIs. |

---

## Features

| Area | What ships |
|---|---|
| **Account and session** | Sign-up, login, bcrypt password hashing, expiring JWT, session persistence, protected routes with redirection, profile name update and password change in Settings. |
| **AI generation** | Natural-language brief, 4 writing styles, 8 editorial templates (Atlas, Mono, Prisma, Noir, Vetor, Fauve, Cátedra and Folha), 4 languages and 5–12 chapter presets (the API accepts 1–20). Guided 3-step wizard with review step and template preselection. |
| **Editorial pipeline** | JSON outline → introduction → sequential chapters → conclusion → full HTML document with cover and table of contents. |
| **Real-time feedback** | Timer, generation stages, cancellation state and error handling with messages specific to each code and retry. |
| **Reader** | Theme-driven typography, sticky table of contents with active chapter tracking, and persisted font size (`sm`, `md`, `lg`). |
| **Chapter editor** | Section navigation, title and section editing, lightweight rich-text toolbar, live preview, sanitized HTML serialization, `Ctrl/Cmd+S` and unsaved-change warning. |
| **Templates gallery** | Search and category filters, theme swatches, preview dialog and direct handoff to the generator with the chosen theme. |
| **Personal library** | List with search/filter, optimistic delete, direct opening after generation. |
| **Dashboard** | Personalized greeting, library indicators, recent projects and shortcuts with loading, empty, error and retry states. |
| **Landing page** | Animated hero, product demo, templates, benefits, pricing, FAQ and CTA — built with GSAP, ScrollTrigger and Framer Motion. |
| **Export** | PDF via browser print dialog, EPUB 3 built client-side with a stored ZIP writer (no extra dependency), and self-contained HTML download. |
| **Settings** | Profile, password and creation/reading preferences (theme, style, language, chapters, font size) persisted in `localStorage`. |
| **Quality** | PT-BR copy, semantic HTML, focus states, reduced-motion support, loading/empty/error/success states, Oxlint, strict TypeScript typecheck, production build and backend/frontend tests. |

---

## Tech stack

### Frontend

| Technology | How it is used | Why it matters |
|---|---|---|
| **React 19** | SPA with function components, `lazy` for the landing page and layout composition. | Modern, predictable, componentized foundation. |
| **Vite 8** | Dev server, HMR and production build. | Fast feedback loop and lean builds. |
| **React Router 7** | Public/private routes, nested layout, `Navigate` and navigation state. | Clear separation between landing, auth and the signed-in area. |
| **Tailwind CSS 3.4** | Soft Indigo & Sage tokens, editorial reader/editor prose, responsiveness and focus states. | Visual consistency without scattered CSS. |
| **Manrope · Inter · Literata · Instrument Serif** | Headings, interface, editorial reading and landing display typography. | Distinct editorial identity with readable UI. |
| **GSAP 3 + ScrollTrigger** | Entrance and scroll animations on the landing page. | Fine-grained timeline control. |
| **Framer Motion 14** | Layout transitions, element presence, `AnimatePresence` and `prefers-reduced-motion` support. | Fluid, accessible interactions. |
| **Lucide React** | Consistent vector icons. | Cohesive, lightweight visual language. |
| **Sonner** | Success, error, loading and cancellation toasts. | Clear, non-blocking feedback. |
| **JavaScript + TypeScript** | Product code in JSX and a typed landing layer with `strict`. | Pragmatism with type safety where it pays off. |
| **Oxlint + `tsc --noEmit`** | Lint and static checks in the local flow and before the build. | Less noise and fewer regressions before deploy. |

### Backend

| Technology | How it is used | Why it matters |
|---|---|---|
| **Node.js 20+** | Runtime with native `fetch`, `AbortController` and `node:test`. | Fewer dependencies and modern APIs. |
| **Express 4** | REST API, middleware and route composition. | Simplicity and explicit control over the flow. |
| **MongoDB + Mongoose 9** | User and e-book persistence, schemas, indexes and timestamps. | Flexible modeling for long HTML documents. |
| **JWT (HS256)** | Token issuing and verification with configurable expiry. | Stateless, easy-to-scale authentication. |
| **bcryptjs** | Salted password hashing. | Never store plaintext passwords. |
| **dotenv** | Per-environment configuration. | Deploy without secrets in code. |
| **CORS + Morgan + cookie-parser** | Origin policy, HTTP logs and cookie parsing. | Operational base ready for development. |
| **EJS** | Legacy views from the Express scaffold. | Compatibility with the initial structure. |

### AI and quality

| Technology | How it is used | Why it matters |
|---|---|---|
| **OpenRouter** | Primary provider through an OpenAI-compatible endpoint. | Access to free models through a single interface. |
| **Google Gemini** | Cross-provider fallback through an OpenAI-compatible endpoint. | Continuity when the OpenRouter free quota runs out. |
| **`nvidia/nemotron-3.5-super-vl:free`** | Default free model for long HTML chapters. | Fast, free and reasoning-capable; produces complete chapters without cost. |
| **Nemotron Lightning + Gemini Flash-Lite** | Model and provider fallbacks. | Graceful degradation instead of errors. |
| **`node:test`** | 127 backend tests. | Native, fast tests without an extra framework. |
| **Frontend tests** | 68 tests for validation, API clients, library store, preferences, user profile/password/account deletion, EPUB/ZIP and palettes. | UI and error contracts covered. |

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser[Frontend React 19]
    UI["Landing + 8 signed-in screens"]
    Router["React Router 7"]
    Client["ebookApi · libraryStore · userApi · preferences · epub/zip"]
    UI --> Router --> Client
  end

  subgraph Server[Backend Express 4]
    API["REST API"]
    Auth["JWT + bcrypt"]
    Limit["Rate limit per user"]
    Gen["ebookGenerator"]
    Provider["aiProvider"]
    Repo["ebookRepository · userRepository"]
    API --> Auth --> Limit
    Limit --> Gen --> Provider
    API --> Repo
  end

  Client -->|"HTTPS · Bearer token"| API
  Provider --> OR["OpenRouter · nemotron-3.5-super-vl"]
  Provider -.->|"fallback"| NM["Nemotron 3.5 Lightning"]
  Provider -.->|"fallback"| GM["Gemini 3.8 Flash"]
  GM -.->|"fallback"| GL["Gemini 3.5 Flash-Lite"]
  Repo --> DB[("MongoDB")]
  Auth --> DB
```

### Generation flow

1. The user submits the brief and options through the UI.
2. The frontend validates the prompt and opens an `AbortController`.
3. The API authenticates the JWT and applies the per-user rate limit.
4. `ebookGenerator` builds the JSON outline and validates its structure.
5. Introduction, chapters and conclusion are generated sequentially, preserving the outline context.
6. The final HTML is rendered with cover, table of contents, typography and the theme palette.
7. The e-book is persisted in MongoDB, linked to the user, and opened directly in the reader, where it can also be edited or exported.
8. If the client cancels, the signal propagates all the way to the AI provider request.

> Generation is sequential by design: every chapter receives the full outline and the section summary, which preserves coherence and avoids unnecessary cost from parallel calls.

---

## AI pipeline

```mermaid
flowchart LR
  B["Brief"] --> O["JSON outline"]
  O --> I["Introduction"]
  I --> C["Chapter 1…N"]
  C --> F["Conclusion"]
  F --> H["Final HTML"]
```

### Fallback chain

| Level | Provider | Model | Role |
|---|---|---|---|
| 1 | OpenRouter | `nvidia/nemotron-3.5-super-vl:free` | Primary: free, reasoning-capable and fast for long chapters. |
| 2 | OpenRouter | `nvidia/nemotron-3.5-lightning:free` | Same provider, when the primary fails or truncates. |
| 3 | Google Gemini | `gemini-3.8-flash` | Provider switch when OpenRouter does not respond. |
| 4 | Google Gemini | `gemini-3.5-flash-lite` | Larger quota when 3.8 Flash is exhausted. |

**Resilience implemented:**

- Fallback **across models** and **across providers**, with the correct key, base URL, model and headers for each one.
- **In-memory cooldown** for models with an exhausted daily quota, avoiding the slow 429 on every call.
- **Retries** with backoff only for recoverable errors.
- **Configurable timeouts** and propagated cancellation.
- **Truncated response detection** (`finish_reason: length`) and empty response detection.
- **Adjustable reasoning effort** per provider so it does not consume the output budget.
- Models, providers, timeouts and limits configurable through environment variables.

### Free tier limits

| Provider | Observed limit |
|---|---|
| OpenRouter (models `:free`) | 20 req/min · 50 req/day for accounts with less than US$ 10 in credits |
| Gemini 3.8 Flash | 20 req/day |
| Gemini 3.5 Flash-Lite | Larger quota, used as the last layer |

Because an e-book consumes `N + 3` calls (outline + introduction + N chapters + conclusion), the cross-provider fallback is what keeps the product usable on free accounts.

---

## Security

- **Passwords** are never stored in plaintext: bcrypt with salt and `select: false` in the schema.
- **HS256 JWT** with configurable expiry and explicit algorithm verification.
- **Private routes** protected by middleware; the frontend also redirects invalid sessions.
- **Per-user isolation**: every e-book read, create, update and delete is filtered by `req.user.id` in the repository layer.
- **Input validation** on every route: title (200), prompt (2,000), HTML (2 MB), chapter (1–20), profile name (2–80) and new password (8–128, current password re-verified with bcrypt).
- **Rate limit** per user for generation (5 requests / 15 min by default), with `RateLimit-*` and `Retry-After` headers.
- **AI-generated HTML** is parsed and sanitized to a small editorial allowlist (`sanitizeChapterHtml`) before preview, editing, reading and EPUB export: scripts, iframes, event handlers and unsafe URLs are removed. The legacy preview dialog keeps an extra sandboxed `iframe` and removes `opener` on new tabs.
- **Secrets** live only in the backend, via `.env` (gitignored). No AI key ever reaches the browser.
- **AbortController** cancels the provider request when the client cancels or disconnects.

> For production, the next steps are restricting CORS to an allowlist, moving the rate limit to Redis and adding security headers (Helmet/CSP).

---

## API

Local base: `http://localhost:3000`

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Service status and MongoDB connection. |
| `POST` | `/signUp` | Public | Creates a user and returns JWT + profile. |
| `POST` | `/login` | Public | Authenticates and returns JWT + profile. |
| `POST` | `/generateEbook` | Bearer + rate limit | Generates the e-book and returns HTML, title and metadata. |
| `GET` | `/ebooks` | Bearer | Lists the authenticated user's e-books. |
| `POST` | `/ebooks` | Bearer | Persists a generated e-book. |
| `GET` | `/ebooks/:id` | Bearer | Returns one of the user's e-books, including HTML. |
| `PATCH` | `/ebooks/:id` | Bearer | Partially updates the e-book title and/or HTML. |
| `DELETE` | `/ebooks/:id` | Bearer | Deletes one of the user's e-books. |
| `PATCH` | `/users/me` | Bearer | Updates the authenticated user's display name. |
| `PATCH` | `/users/me/password` | Bearer | Verifies the current password and sets a new one. |
| `DELETE` | `/users/me` | Bearer + rate limit | Verifies the password and permanently deletes the user's e-books, the account and its session. |

### Example — generate an e-book

```http
POST /generateEbook
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "description": "A practical guide to building a daily reading habit, even with a busy schedule.",
  "language": "Portuguese (Brazil)",
  "languageId": "pt-BR",
  "numberOfChapters": 8,
  "writingStyle": "Educational: didactic, structured and progressive",
  "theme": "Modern: contemporary color blocks, precise typography and a strong visual presence",
  "themeId": "prisma"
}
```

```json
{
  "success": true,
  "msg": "Ebook generated successfully!",
  "response": "<!DOCTYPE html>...",
  "title": "Read Every Day in 10 Minutes",
  "meta": {
    "chapters": 8,
    "language": "pt-BR",
    "theme": "prisma",
    "generatedAt": "2026-12-07T18:00:00.000Z"
  }
}
```

### Error codes

| Code | Meaning |
|---|---|
| `AUTH_REQUIRED` / `AUTH_INVALID` | Missing, invalid or expired token. |
| `INVALID_INPUT` | Required fields missing or out of bounds (`fields` lists invalid inputs). |
| `INVALID_PASSWORD` | Current password does not match on `PATCH /users/me/password` or `DELETE /users/me`. |
| `RATE_LIMITED` | Per-user generation limit or account deletion attempts limit reached. |
| `NOT_FOUND` | E-book does not exist or belongs to another user. |
| `USER_NOT_FOUND` | Authenticated user no longer exists. |
| `AI_MODEL_UNAVAILABLE` | Model blocked or unavailable at the provider. |
| `AI_RATE_LIMITED` | AI provider usage limit. |
| `AI_CREDITS_EXHAUSTED` | Provider credits or quota exhausted. |
| `AI_AUTH_FAILED` | Invalid API key or insufficient permission. |
| `AI_TIMEOUT` | Provider exceeded the time limit. |
| `AI_INCOMPLETE` / `AI_EMPTY` | Truncated or empty response. |
| `AI_PROVIDER_ERROR` | Temporary transport failure or 5xx. |
| `AI_NOT_CONFIGURED` | Missing or invalid key for the active provider. |
| `AUTH_NOT_CONFIGURED` | `JWT_SECRET` missing from the server environment. |
| `SERVER_ERROR` | Unexpected failure while processing the request. |
| `ABORTED` | Generation cancelled by the client. |

---

## Data model

```text
User
├── name         string, 2–80
├── email        string, unique, lowercase
├── password     string, bcrypt hash, select:false
└── timestamps

Ebook
├── user         ObjectId → User (required)
├── title        string, up to 200
├── prompt       string, up to 2,000
├── html         string, full document
├── status       "ready"
├── settings     { style, theme, language, chapters }
├── generatedAt  date
├── timestamps
└── index        { user: 1, createdAt: -1 }
```

The composite index `{ user, createdAt }` covers the library's most frequent query: listing a user's e-books in reverse chronological order.

---

## Design system

**Soft Indigo & Sage** is the product's single visual identity across landing, authentication and the signed-in studio. Tokens are centralized in `frontend/tailwind.config.js` and `frontend/src/index.css`.

| Token | Value | Usage |
|---|---|---|
| **Primary** | `#5266B8` (light `#E9EDFF`) | Primary actions, active navigation, focus rings |
| **Sage** | `#DDEDE5` | Success states and editorial accents |
| **Lavender** | `#EDE8FA` | Support surfaces and theme highlights |
| **Canvas** | `#F7F8FC` | Application background |
| **Surface** | `#FFFFFF` | Cards, panels and inputs |
| **Ink** | `#252B3B` (secondary `#697386`) | Primary and secondary text |
| **Line** | `#E9EBF1` | Borders and dividers |
| **Success / Warning / Error** | `#287A55` / `#B77924` / `#C34F58` | Semantic feedback |

Typography:

| Role | Typeface | Usage |
|---|---|---|
| **Display** | Instrument Serif | Landing display headings |
| **Headings** | Manrope | Screen titles, cards and labels |
| **Interface** | Inter | Navigation, forms, buttons and body UI |
| **Editorial** | Literata | Reader, editor preview and exported prose |

**Implementation details:** sidebar + compact header + centered content; mobile navigation drawer with focus trap and Escape handling; eight theme palettes in `frontend/src/data/themePalettes.js` (mirrored in `backend/services/ebookFormat.js`); layered shadows, custom easing, `focus-visible` on every control, loading skeletons, illustrated empty states and `prefers-reduced-motion` support.

---

## Project structure

```text
e-book-gen/
├── backend/
│   ├── bin/www                  # HTTP bootstrap
│   ├── config/
│   │   ├── ai.js                # retries, fallback, cooldown, errors
│   │   ├── aiProvider.js        # presets and environment resolution
│   │   └── db.js                # MongoDB connection
│   ├── vercel.json              # Vercel Function duration and included views
│   ├── middleware/
│   │   ├── auth.js              # HS256 JWT
│   │   ├── ensureDatabase.js    # lazy Atlas connection for serverless (Vercel)
│   │   └── rateLimit.js         # in-memory sliding window
│   ├── models/                  # User and Ebook
│   ├── repositories/            # ebookRepository, userRepository (user-scoped)
│   ├── routes/                  # index (auth/generation), ebooks (CRUD + PATCH), users
│   ├── services/
│   │   ├── ebookGenerator.js    # pipeline orchestration
│   │   ├── ebookPrompts.js      # per-stage prompts
│   │   └── ebookFormat.js       # parsing, HTML and themes
│   ├── scripts/
│   │   ├── checkAi.js           # real provider diagnostics
│   │   └── initDb.js            # collections and indexes
│   └── app.js
├── frontend/
│   ├── vercel.json              # Vercel Vite build and SPA rewrites
│   ├── .env.example             # VITE_API_BASE_URL reference
│   └── src/
│       ├── components/          # app shell, auth, ebook reader/cards, landing, ui
│       ├── data/                # theme palettes, styles, languages, templates
│       ├── hooks/               # forms, titles, ebook loading, media queries
│       ├── lib/                 # API clients, session, library, document, EPUB/ZIP, preferences, reader
│       ├── pages/               # Landing, auth, Dashboard, Generate, Ebooks, Editor, Viewer, Export, Templates, Settings
│       └── index.css            # Soft Indigo & Sage tokens, prose and Tailwind layers
├── Dockerfile                   # multi-stage API and Nginx images
├── docker-compose.yml           # API + web containers for a VPS
├── docker-compose.easypanel.yml # Compose stack for Easypanel (Traefik network/alias)
├── nginx.conf                   # SPA fallback and /api proxy
├── docs/
│   ├── banner.svg
│   ├── LEVANTAMENTO-TECNICO.md  # technical study guide (PT-BR)
│   └── screenshots/             # landing, dashboard, generator, login and mobile
├── AGENTS.md / CLAUDE.md        # repository guidance
└── README.md
```

---

## Getting started

### Prerequisites

- **Node.js 20+**
- A **MongoDB Atlas** cluster (`mongodb+srv://…`) — local MongoDB is intentionally not supported
- An **OpenRouter** and/or **Google AI Studio** key

### 1. Backend

```bash
git clone https://github.com/<your-user>/e-book-gen.git
cd e-book-gen/backend

npm install
cp .env.example .env
chmod 600 .env
# edit .env with JWT_SECRET, the Atlas DBURI, DB_NAME and the AI keys

npm run db:init
npm start
```

API at `http://localhost:3000` · health check at `GET /health`.

**Secure MongoDB Atlas setup (cloud only):**

1. In Atlas → **Database Access**, create a dedicated application user with the
   **Read and write to database** role on `EbookFlow` only. Do not use an
   `atlasAdmin`/`readWriteAnyDatabase` user for the API.
2. In Atlas → **Network Access**, allow only your current IP (avoid `0.0.0.0/0` in
   production).
3. Paste the driver connection string into `DBURI` in `backend/.env` and keep
   `DB_NAME=EbookFlow`. Atlas SRV strings usually have no database path, so without
   `DB_NAME` the driver would fall back to the default `test` database.
4. Keep `backend/.env` private (`chmod 600`) and never commit it.

`config/db.js` accepts **only** `mongodb+srv://` URIs on `*.mongodb.net` with credentials,
forces TLS, `retryWrites` and `w=majority`, rejects insecure TLS flags, pings the cluster on
boot and redacts the URI from connection errors. Missing or local URIs fail fast; there is no
local fallback.

### 2. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

App at `http://localhost:5173`. The client points to `http://localhost:3000` in `frontend/src/helper.js`.

### 3. Verify the AI chain (optional)

```bash
cd ../backend
npm run ai:check
```

The command prints provider, model, fallbacks, endpoint and key status, then makes a real call — including showing the provider switch when needed.

### 4. Docker (VPS)

The repository includes a multi-stage `Dockerfile` and `docker-compose.yml` that run the full stack as two containers:

- **`api`** — Express backend on the internal port `3000`, built from `node:22-alpine` and running as the non-root `node` user.
- **`web`** — Nginx serving the built React SPA and proxying `/api/*` to the backend (prefix stripped, timeouts raised for long generations).

```bash
# 1. Prepare the private runtime environment (never baked into the image)
cp backend/.env.example backend/.env
chmod 600 backend/.env
# edit backend/.env with JWT_SECRET, Atlas DBURI/DB_NAME and the AI keys

# 2. Build and start
docker compose up -d --build

# Check status and logs
docker compose ps
docker compose logs -f api
```

The app is available at `http://<server-ip>/` (change the public port with `WEB_PORT=8080 docker compose up -d`). There is **no MongoDB container**: the backend connects only to MongoDB Atlas through `DBURI`. The frontend is built with `VITE_API_BASE_URL=/api`; the API itself is not published to the host, only reached through Nginx.

For production on a VPS, put a TLS reverse proxy (Caddy, Traefik or another Nginx) in front of port `80` (or bind Compose to `127.0.0.1` and proxy to it), and restrict the Atlas Network Access list to the server's IP.

> **Troubleshooting:** start both containers together with `docker compose up -d --build` from the repository root. If `web` logs `host not found in upstream "api"` or `api could not be resolved`, check `docker compose ps -a` and `docker compose logs api`: the API container must be running on the same Compose network (a missing/invalid `backend/.env` or an Atlas connection failure makes it exit). Nginx resolves `api` at request time through Docker's DNS, so it no longer crashes when the API container restarts.

#### Easypanel

Do not deploy this repository as an Easypanel **App**: the Dockerfile's default final stage is the Nginx frontend only, so the Express API is never started and `/api/*` returns `502`. Use an Easypanel **Compose** service instead:

1. Create a project named `ebook` and a **Compose** service named `compose` using the Git source for this repository, **Build Path** `/` and **Docker Compose File** `docker-compose.easypanel.yml`. The names matter: the compose file attaches `web` to the external `easypanel` network with the alias `ebook_compose_web`, matching Easypanel's `<project>_<service>_<internal-service>` target. Keep these names, or update the alias in `docker-compose.easypanel.yml` to match.
2. In **Environment**, paste the backend variables from `backend/.env.example` (`JWT_SECRET`, `DBURI`, `DB_NAME`, AI keys, etc.) with real values and enable **Create `.env` file**. The file is written to the repository root and injected into the `api` container; it is not baked into the images.
3. Deploy and check the internal stack before adding a domain: both `ebook_compose-api-1` and `ebook_compose-web-1` must be healthy, `ebook_compose-web-1` must be on `ebook_compose_default` and `easypanel`, and `docker exec ebook_compose-web-1 wget -qO- http://127.0.0.1/api/health` must return `database: "connected"`.
4. In **Domains**, add the public hostname with **Internal Service** `web`, **Port** `80` and **Internal Protocol** `HTTP` (the public HTTPS certificate is terminated by Traefik with Let's Encrypt — do not select HTTPS for the internal `web:80` connection). Save and deploy.
5. Confirm the generated Traefik route in `/etc/easypanel/traefik/config/main.yaml` points to `http://ebook_compose_web:80/` — not `ebook_compose_undefined` or `https://...:80`.
6. Test `https://<domain>/api/health`; it should return `database: "connected"`.

> **Troubleshooting:** if the domain returns Easypanel's "Service is not reachable" or "Service is not started" page, inspect the Traefik route and container networks as shown in steps 3 and 5. If the generated internal service name is `ebook_compose_undefined`, the domain's internal service was not saved as `web`; if it is `https://...:80`, the internal protocol is set to HTTPS instead of HTTP. Keep the Atlas Network Access list restricted to the VPS public IP and use a least-privilege database user.

### 5. Vercel (two projects)

Vercel does not build or run `Dockerfile` deployments. Deploy the API and the SPA as two Vercel projects connected to the same repository:

**Project 1 — API (`backend`)**

1. Import the repository, set **Root Directory** to `backend` and keep the detected Express framework preset.
2. `app.js` exports the Express app and runs as one Vercel Function. `backend/vercel.json` sets `maxDuration: 300` and includes `views/**` in the function bundle.
3. In **Settings → Environment Variables**, add the backend variables from `backend/.env.example` for Production and Preview (`JWT_SECRET`, `DBURI`, `DB_NAME`, AI keys, etc.). Never upload a `.env` file: `backend/.vercelignore` keeps env files out of the deployment.
4. Deploy and confirm `https://<api-project>.vercel.app/health` returns `database: "connected"`.

On Vercel, `bin/www` is not used. When `VERCEL=1` (set automatically by Vercel), `app.js` opens the Atlas connection lazily on the first request through `middleware/ensureDatabase.js`; concurrent requests share the connection, and an Atlas failure returns `503` with `code: "DATABASE_UNAVAILABLE"` so the next request can retry.

**Project 2 — Frontend (`frontend`)**

1. Import the same repository into a second Vercel project, set **Root Directory** to `frontend` and use the **Vite** framework preset (`frontend/vercel.json` sets `npm ci`, `npm run build` and output `dist`).
2. Add `VITE_API_BASE_URL=https://<api-project>.vercel.app` in **Settings → Environment Variables** for Production and Preview before deploying. Vite inlines this value at build time, so redeploy after changing it (a trailing slash is normalized by `src/helper.js`).
3. `frontend/vercel.json` rewrites client-side React Router routes to `/index.html` while serving hashed assets with long-lived immutable caching.

Only `VITE_API_BASE_URL` belongs in the frontend project. Never add `JWT_SECRET`, `DBURI` or AI provider keys there, because `VITE_*` values are embedded in the public browser bundle.

> **Duration limit:** e-book generation is sequential and can take several minutes for long books. Vercel Functions are capped at 300 seconds on Hobby (and default to 300 on Pro); requests that exceed the limit return `504`. Keep `backend/vercel.json` at `300` for Hobby, or raise `maxDuration` on Pro (up to `800`) when generating long e-books. For unrestricted generation time, use the Docker setup on a VPS.

> **Atlas Network Access:** Vercel Functions use dynamic egress IPs by default. To keep the Atlas allowlist restrictive on Vercel, use Vercel Static IPs/Secure Compute and allow only those egress IPs in Atlas; otherwise prefer the fixed-IP VPS Docker setup for database network isolation.

---

## Environment variables

File: `backend/.env` (start from `.env.example`).

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | API port. |
| `DBURI` | Yes | — | MongoDB Atlas `mongodb+srv://` URI with database user credentials. Local `mongodb://` URIs are rejected. |
| `DB_NAME` | No | `EbookFlow` (or the database path in `DBURI`) | Database name; needed when the Atlas URI has no database path. |
| `JWT_SECRET` | Yes | — | JWT signing secret. |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiry. |
| `AI_PROVIDER` | No | `openrouter` | Primary provider (`openrouter` or `gemini`). |
| `OPEN_ROUTER_API_KEY` | Yes* | — | OpenRouter key. |
| `OPEN_ROUTER_BASE_URL` | No | `https://openrouter.ai/api/v1` | OpenAI-compatible endpoint. |
| `OPEN_ROUTER_MODEL` | No | `nvidia/nemotron-3.5-super-vl:free` | Primary model. |
| `OPEN_ROUTER_FALLBACK_MODELS` | No | `nvidia/nemotron-3.5-lightning:free` | Same-provider fallbacks (comma-separated). |
| `OPEN_ROUTER_REASONING_EFFORT` | No | `none` | `none`, `low`, `medium` or `high`. |
| `AI_FALLBACK_PROVIDER` | No | `gemini` | Provider used when the primary fails. |
| `GEMINI_API_KEY` | Yes* | — | Google AI Studio key. |
| `GEMINI_MODEL` | No | `gemini-3.8-flash` | Primary Gemini model. |
| `GEMINI_FALLBACK_MODELS` | No | `gemini-3.5-flash-lite` | Model fallback within Gemini. |
| `GEMINI_REASONING_EFFORT` | No | `low` | Gemini reasoning level. |
| `AI_TIMEOUT_MS` | No | `180000` | Timeout per AI call. |
| `AI_MAX_RETRIES` | No | `2` | Attempts per model. |
| `GENERATION_RATE_LIMIT_MAX` | No | `5` | Generations allowed per window. |
| `GENERATION_RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window (15 min). |

\* At least one AI key is required. `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_APP_NAME`, `AI_SITE_URL` and `AI_REASONING` work as advanced overrides.

Frontend build-time variable: `VITE_API_BASE_URL` (optional, defaults to `http://localhost:3000`; set by Docker to `/api` or on Vercel to `https://<api-project>.vercel.app`). See `frontend/.env.example`.

---

## Scripts

### Backend

| Command | What it does |
|---|---|
| `npm start` | Starts the API with the Express bootstrap. |
| `npm run db:init` | Creates collections and syncs indexes. |
| `npm test` | Runs the 127 tests with `node:test`. |
| `npm run ai:check` | Diagnoses provider, key, fallbacks and real connectivity. |

### Frontend

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with HMR. |
| `npm run build` | Production build. |
| `npm run preview` | Serves the build locally. |
| `npm test` | Runs the 68 lib, export and validation tests. |
| `npm run lint` | Oxlint across the project. |
| `npm run typecheck` | `tsc --noEmit` with `strict`. |

---

## Tests

| Layer | Tests | Behavior covered |
|---|---:|---|
| Backend | 127 | Auth, rate limit, repository, e-book routes and update, user profile/password/account deletion, Atlas-only DB config, serverless DB guard, generation, prompts, outline parser, provider, fallback, cooldown, timeouts and HTTP errors. |
| Frontend | 68 | Form validation, generation client, error translation, library store, preferences, user profile/password/account deletion, EPUB/ZIP building, palettes and session. |
| **Total** | **195** | All passing. |

```bash
# backend
cd backend && npm test

# frontend
cd frontend && npm test && npm run lint && npm run typecheck && npm run build
```

The strategy relies on **injectable dependencies** (`createAuthMiddleware`, `createRateLimiter`, `createEbooksRouter`, `sendPrompt`) to test business rules without starting a server or calling the real AI.

---

## Engineering decisions

1. **Provider-agnostic adapter.** OpenRouter and Gemini expose OpenAI-compatible endpoints, so the same HTTP client serves both. Changing model or provider is an environment change, not a code change.
2. **Cascading fallback.** Model → model → provider → budget model. Every target carries its own key, base URL, timeout and reasoning configuration.
3. **Quota cooldown.** When a model exhausts its daily quota, it enters an in-memory cooldown. Without it, every call would pay tens of seconds on the provider's 429.
4. **Isolation at query time.** The repository already filters by `user` in the query; there is no risk of fetching everything and filtering later.
5. **End-to-end cancellation.** The browser's `AbortController` reaches the provider `fetch`, freeing resources and avoiding orphaned generations.
6. **Safe content pipeline.** AI-generated HTML is untrusted content: it is parsed and sanitized to an editorial allowlist (`sanitizeChapterHtml`) before reading, editing and EPUB export. The legacy preview dialog keeps an extra sandboxed `iframe` with no access to `opener`.
7. **Sequential generation.** The full outline travels with every chapter, preserving coherence. The cost is latency; the benefit is editorial quality.
8. **Explicit error contracts.** Codes such as `AI_RATE_LIMITED` and `AI_INCOMPLETE` are translated into product messages in the frontend instead of leaking stack traces.
9. **Tests without heavy infrastructure.** `node:test` + dependency injection keep the suite fast and deterministic.

---

## Roadmap

- [ ] Distributed rate limit with Redis for multiple instances.
- [ ] Background generation with a job queue and real progress via SSE/WebSocket.
- [x] Content editor with section-by-section review and live preview.
- [x] Export to PDF (print), EPUB 3 (client-side) and HTML.
- [ ] Cover upload and image library.
- [ ] OAuth (Google/GitHub) and password recovery.
- [ ] Per-plan quotas and billing.
- [x] Docker Compose (VPS), Easypanel and Vercel deployment configuration.
- [ ] CI pipeline.
- [ ] Playwright E2E tests.
- [ ] Extra code splitting for the main bundle (>500 kB) and performance analysis.
- [ ] CORS allowlist and security headers in production.

---

## License

A portfolio project built for study and demonstration. The code is available for reference; get in touch before reusing it in production.

---

<div align="center">
  <sub>Built with React, Node.js, MongoDB and a healthy dose of resilience.</sub>
</div>
