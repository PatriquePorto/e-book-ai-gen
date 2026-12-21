# Backend

## Overview

Express 4 API for E-bookFlow. It handles signup and login in `routes/index.js`, authenticated ebook CRUD and chapter updates in `routes/ebooks.js`, user profile/password/account deletion in `routes/users.js`, and the synchronous AI generation endpoint. It persists users and ebooks in MongoDB through Mongoose and returns JSON for the React SPA.

## Key files

| File | Owns |
|---|---|
| `app.js` | App wiring, CORS, JSON body limit (5mb), error handler |
| `routes/index.js` | Health check, signup, login, `POST /generateEbook` (auth lives here despite the file name) |
| `routes/ebooks.js` | Authenticated CRUD: list, create, get by id, update title/html, delete, input validation, serialization |
| `routes/users.js` | Authenticated `PATCH /users/me` (name, 2–80 chars), `PATCH /users/me/password` (bcrypt verification, new password 8–128) and `DELETE /users/me` (password check, deletes owned e-books + user, rate limited), mounted at `/users` |
| `middleware/auth.js` | JWT HS256 verification, sets `req.user`, returns `{ success, code, msg }` |
| `middleware/ensureDatabase.js` | On Vercel (`VERCEL=1`), lazily opens the Atlas connection on the first request, shares one attempt across concurrent requests and returns `503 DATABASE_UNAVAILABLE` when connection fails |
| `middleware/rateLimit.js` | Per user or IP fixed window limiter in memory, sets `RateLimit-*` headers |
| `repositories/ebookRepository.js`, `repositories/userRepository.js` | Every ebook query scoped by user id; user lookups/updates and account deletion; `deleteByUser` cascades ebooks when an account is removed |
| `models/userModel.js`, `models/ebookModel.js` | Mongoose schemas. Password is `select: false` and stripped from JSON |
| `services/ebookGenerator.js` | Pipeline: outline, introduction, chapters, conclusion |
| `services/ebookPrompts.js`, `services/ebookFormat.js` | Prompt construction, HTML rendering and themes |
| `config/ai.js`, `config/aiProvider.js` | Provider config, retries, cooldown, cross provider fallback, error codes |
| `config/db.js` | Atlas-only MongoDB connection: requires `mongodb+srv://` with credentials on `*.mongodb.net`, rejects local URIs and insecure TLS flags, resolves `DB_NAME`, forces TLS/retryWrites/majority, boot ping and URI redaction |
| `scripts/initDb.js`, `scripts/checkAi.js` | Database seed and AI config smoke check |

## Conventions

- CommonJS (`require` and `module.exports`) throughout. `routes/ebooks.js` exports `{ router }`.
- Routes parse and validate input first, then call services or repositories. Repositories never format HTTP responses.
- Ebook endpoints require auth and derive the owner from `req.user.id`. List and detail shapes are `{ id, title, prompt, status, createdAt, generatedAt, settings }`; `html` is included only on detail, create and update responses. `PATCH /ebooks/:id` accepts partial `{ title?, html? }` with the same 200-char title and 2 MB HTML limits.
- User endpoints require auth and never accept a user id from the body. `PATCH /users/me` returns `{ success, user: { id, name, email } }`; `PATCH /users/me/password` and `DELETE /users/me` return `{ success, msg }`. `DELETE /users/me` requires `{ password }`, removes all e-books owned by the user before deleting the account, and is limited to 10 attempts per 15 minutes per user.
- Auth failures use explicit codes (`AUTH_REQUIRED`, `AUTH_INVALID`, `AUTH_NOT_CONFIGURED`). Generation failures use `AI_*` codes plus `INVALID_INPUT`, `RATE_LIMITED`, and `ABORTED`. Profile/password endpoints use `INVALID_INPUT` (with `fields`), `INVALID_PASSWORD`, and `USER_NOT_FOUND`.
- The generation handler aborts work when the client disconnects (`res.on('close')` plus `AbortController`).
- Tests use `node:test` and `node:assert/strict` in files next to the module under test. Add a test file beside new logic.

## Agent skills

- [mongodb](../.agents/skills/mongodb/): `mongodb/agent-skills`, official MongoDB and Atlas guide that routes to the specific installed skills
- [mongodb-schema-design](../.agents/skills/mongodb-schema-design/): `mongodb/agent-skills`, schema design, embed vs reference, indexes
- [mongodb-query-optimizer](../.agents/skills/mongodb-query-optimizer/): `mongodb/agent-skills`, query and index optimization
- [mongodb-connection](../.agents/skills/mongodb-connection/): `mongodb/agent-skills`, connection pools, timeouts and connection errors
- [mongodb-natural-language-querying](../.agents/skills/mongodb-natural-language-querying/): `mongodb/agent-skills`, writing find queries and aggregation pipelines
- [mongodb-mcp-setup](../.agents/skills/mongodb-mcp-setup/): `mongodb/agent-skills`, configuring the MongoDB MCP server
- [mongodb-search-and-ai](../.agents/skills/mongodb-search-and-ai/): `mongodb/agent-skills`, Atlas Search, Vector Search and hybrid search
- [mongodb-atlas-stream-processing](../.agents/skills/mongodb-atlas-stream-processing/): `mongodb/agent-skills`, Atlas Stream Processing workflows
- [mongodb-qe-size-estimation](../.agents/skills/mongodb-qe-size-estimation/): `mongodb/agent-skills`, Queryable Encryption size estimates
- [openrouter-models](../.agents/skills/openrouter-models/): `openrouterteam/skills`, OpenRouter models, pricing, latency and limits
- [gemini-api-dev](../.agents/skills/gemini-api-dev/): `google-gemini/gemini-skills`, Gemini API usage and structured output
- [jwt-security-review](../.agents/skills/jwt-security-review/): `securityskills/skills`, JWT algorithm confusion, secret strength and validation review
- [nodejs-backend-patterns](../.agents/skills/nodejs-backend-patterns/): `wshobson/agents`, middleware, error handling, auth and API design in Node and Express

## Gotchas

- `routes/index.js` is mounted at `/` and holds all auth and generation routes; `routes/users.js` is mounted at `/users` and `routes/ebooks.js` at `/ebooks`.
- `JWT_SECRET` is read at module load in `routes/index.js`. Tests use dependency factories with their own secret instead of real env values.
- On Vercel, `bin/www` is bypassed and `app.js` is the function entrypoint; `VERCEL=1` (set by Vercel) enables `ensureDatabase.js`. `backend/vercel.json` sets `maxDuration: 300` and includes `views/**` in the bundle.
- Rate limiting and model cooldowns live in memory, so they reset on restart and are not shared across instances.
- Unknown API paths fall through to the EJS error view, not a JSON 404.
- CORS is open (`app.use(cors())`). The frontend calls the URL in `frontend/src/helper.js`.
- The ebook listing fetches full documents including `html` before serializing. Watch payload size when touching list queries.
- `services/ebookFormat.js` duplicates the frontend theme palette list on purpose. Keep both aligned.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
