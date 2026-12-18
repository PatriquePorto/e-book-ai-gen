# E-bookFlow

## Stack

- **Language / Runtime**: JavaScript (CommonJS backend, ESM JSX and TSX frontend), Node 20+
- **Framework**: Express 4 (API), React 19 + Vite 8 + React Router 7 + Tailwind CSS 3 (SPA)
- **Key dependencies**: Mongoose 9 + MongoDB, jsonwebtoken + bcryptjs, OpenRouter SDK with Gemini fallback, GSAP + Framer Motion, Sonner, lucide-react
- **Package manager**: npm. Two independent projects, `backend/` and `frontend/`, with no root `package.json`.

## Build approach

React 19 SPA (`frontend/`) served by Vite, consuming an Express 4 API (`backend/`) that persists users and e-books in MongoDB and generates e-books with an OpenRouter → Gemini fallback chain. The product identity is **Soft Indigo & Sage**: Manrope headings, Inter UI, Literata editorial reading and Instrument Serif on the landing page. App screens are JSX with Tailwind tokens; the landing page is strict TypeScript/TSX.

## Commands

```bash
# Backend (run inside backend/)
npm install
npm start          # http://localhost:3000
npm run db:init    # seed the database
npm run ai:check   # verify AI provider config
npm test           # node --test

# Frontend (run inside frontend/)
npm install
npm run dev        # http://localhost:5173
npm test           # node --test on the listed test files
npm run lint       # oxlint
npm run typecheck  # tsc --noEmit
npm run build
```

## Specs

None yet. Convention when they arrive: `docs/specs/NNNN-title.md`. The project study lives in `docs/LEVANTAMENTO-TECNICO.md`.

## Rules

- Two separate npm projects. Run commands inside `backend/` or `frontend/`; there is no root `package.json`.
- Backend layering: `routes/` handles HTTP and validation, `services/` holds pipeline and rendering logic, `repositories/` is the only layer that queries Mongoose models. Scope every ebook query by `req.user.id` from the verified JWT.
- Auth uses JWT HS256 in `Authorization: Bearer <token>`. Never trust a user id from the client. Never commit `.env` or expose keys, tokens, or secrets in code, logs, docs, or responses.
- API errors return `{ success: false, code, msg }`. The frontend translates `code` into PT-BR messages in `frontend/src/lib/ebookApi.js`; update both sides when adding codes.
- UI copy is PT-BR. Landing files are strict TypeScript; app, auth, and ebook screens are JSX styled with Tailwind tokens from `frontend/src/index.css`.
- Every UI flow ships loading, empty, error, and success states. Use Sonner for toasts and animate only `transform` and `opacity`, honoring `prefers-reduced-motion`.
- Theme palettes have one frontend source, `frontend/src/data/themePalettes.js`. The backend keeps a manual copy in `backend/services/ebookFormat.js` because it runs as a separate process. Change both together.
- Tests use Node's built in runner (`node --test`). Frontend `npm test` lists its test files explicitly, so add new test files to that script.
- Design system: Soft Indigo & Sage tokens live in `frontend/tailwind.config.js` and `frontend/src/index.css` (primary `#5266B8`, sage `#DDEDE5`, lavender `#EDE8FA`, canvas `#F7F8FC`, ink `#252B3B`, line `#E9EBF1`). Prefer those tokens over ad-hoc colors.
- Signed-in routes: `/dashboard`, `/generate`, `/ebooks`, `/ebooks/:id`, `/ebooks/:id/editor`, `/ebooks/:id/export`, `/templates`, `/settings` (aliases `/create` → `/generate`, `/library` → `/ebooks`, `/landing` → `/`). User preferences (theme, style, language, chapters, reader font size) persist in `localStorage` under `ebookflow:preferences`.
- Frontend features are verified with unit tests plus a Playwright flow covering landing, auth, generator wizard, library, viewer, editor save/persist, exports, settings and mobile responsiveness.
- Verify before claiming done: backend `npm test`; frontend `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Do not add a dependency without saying why existing tools cannot do it.

## Agent skills

Backend and frontend skills are listed in [backend/AGENTS.md](backend/AGENTS.md) and [frontend/AGENTS.md](frontend/AGENTS.md).

MCP servers: mongodb-mcp-server (recommended), chrome-devtools-mcp (recommended)

## Context files

- [backend/AGENTS.md](backend/AGENTS.md): Express API, auth, repositories, AI pipeline and ebook rendering
- [frontend/AGENTS.md](frontend/AGENTS.md): React SPA, landing page, auth and ebook screens, theme palettes

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
