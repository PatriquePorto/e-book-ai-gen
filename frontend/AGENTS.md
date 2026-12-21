# Frontend

## Overview

React 19 SPA built with Vite 8. The public landing page is TypeScript with GSAP and Framer Motion. After login, app screens cover the dashboard, the guided e-book creator, library, templates gallery, reader, chapter editor, export and settings, all in the Soft Indigo & Sage identity (Manrope headings, Inter UI, Literata reading). Styling uses Tailwind CSS 3 with tokens defined in `src/index.css` and `tailwind.config.js`.

## Key files

| File | Owns |
|---|---|
| `src/App.jsx` | Routes: `/` landing, `/landing` redirect, `/login`, `/signup`, protected `/dashboard`, `/generate`, `/ebooks`, `/ebooks/:id`, `/ebooks/:id/editor`, `/ebooks/:id/export`, `/templates`, `/settings` (aliases `/create`, `/library`) |
| `src/pages/Landing.tsx` | Public landing page, lazy loaded |
| `src/pages/Dashboard.jsx`, `MyEbooks.jsx`, `GenerateEbook.jsx` | Dashboard, library with search/filters, 3-step generator wizard |
| `src/pages/EbookViewer.jsx`, `EbookEditor.jsx`, `EbookExport.jsx` | Reading view, chapter editor with live preview, PDF/EPUB/HTML export |
| `src/pages/TemplatesGallery.jsx`, `Settings.jsx` | Template gallery with preview dialog; profile, password, preferences and account deletion |
| `src/components/app/RequireAuth.jsx`, `AppLayout.jsx`, `AppSidebar.jsx` | Auth guard, app shell, desktop sidebar and mobile navigation drawer |
| `src/components/ebook/**` | `EbookReader`, `EbookCover`, `EbookCard` and shared reading/cover presentation |
| `src/lib/session.js`, `userApi.js` | Session persistence (`clearSession` on logout/account deletion) and profile/password/account deletion API calls |
| `src/lib/ebookApi.js`, `ebookDocument.js` | Generation client, error code mapping, chapter parser/sanitizer/serializer |
| `src/lib/libraryStore.js`, `preferences.js` | Library CRUD (`list`/`get`/`save`/`update`/`delete`) and persisted app preferences |
| `src/lib/epub.js`, `zip.js`, `download.js` | Client-side EPUB 3 builder, stored ZIP writer, HTML download and print-to-PDF helper |
| `src/lib/validation.js`, `format.js` | Form rules and formatting helpers |
| `src/data/themePalettes.js` | Single source for the eight theme palettes |
| `src/data/generationOptions.js`, `templates.ts` | Selectable themes, styles, languages, templates |
| `src/components/landing/**` | Landing sections, animations, demo, and layout |
| `src/components/ebook/EbookCover.jsx` | Cover art per theme variant |

## Conventions

- App, auth, and ebook screens are JSX and shared libs are `.js`; landing files and shared landing helpers are `.ts` or `.tsx` under strict TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`).
- The API base URL comes from `src/helper.js`: `import.meta.env.VITE_API_BASE_URL` when set at build time (Docker passes `/api`; Vercel sets the deployed API URL), otherwise `http://localhost:3000` for local development and tests.
- Protected routes render inside `RequireAuth`. The guard stores the intended path in router state so login can return there. Template links from the landing/signup carry the chosen theme through login state to `/generate?theme=<id>`.
- User facing strings, toasts, and validation messages are PT-BR. Toasts use Sonner through `AppToaster` (bottom-right).
- Icons come from `lucide-react`. Animations use GSAP or Framer Motion and respect reduced motion; prefer `transform` and `opacity`.
- The eight picker themes are `atlas` (Editorial), `mono` (Minimalista), `prisma` (Moderno), `noir` (Luxuoso), `vetor` (Negócios), `fauve` (Criativo), `catedra` (Acadêmico), and `folha` (Revista). `prisma` is the initial selection.
- Writing styles are `professional`, `conversational`, `educational`, and `storytelling`. Languages are `pt-BR`, `en`, `es`, and `fr`. Chapters range from 1 to 20.
- Editor saves go through `PATCH /ebooks/:id`; chapter HTML is sanitized/serialized with `ebookDocument.js`. Reading font size (`sm|md|lg`) and creation defaults persist in `localStorage` (`ebookflow:preferences`).
- Export is dependency-free: HTML download, EPUB 3 built client-side with `zip.js`/`epub.js`, and PDF via the browser print dialog (`printHtmlDocument`).

## Agent skills

- [vercel-react-best-practices](../.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, React performance and code splitting patterns
- [vercel-composition-patterns](../.agents/skills/vercel-composition-patterns/): `vercel-labs/agent-skills`, component composition and React 19 APIs
- [react-router](../.agents/skills/react-router/): `remix-run/react-router`, routes, navigation and declarative mode for React Router 7
- [vite](../.agents/skills/vite/): `antfu/skills`, Vite 8 config, plugins and build
- [tailwind-design-system](../.agents/skills/tailwind-design-system/): `wshobson/agents`, Tailwind design systems and tokens (written for v4, project uses v3)
- [typescript-advanced-types](../.agents/skills/typescript-advanced-types/): `wshobson/agents`, advanced TypeScript types and generics
- [ask-sonner](../.agents/skills/ask-sonner/): `emilkowalski/skills`, Sonner toasts, promises, theming and positioning

## Gotchas

- `/` is the landing page, not a redirect to login. Links back to the site point to `/`, and `/landing` redirects to `/`.
- Legacy theme aliases (`minimal`, `modern`, `elegant`, `creative`) stay in `generationOptions.js` so old ebooks keep their look. Do not remove them.
- `src/data/themePalettes.js` is imported by `templates.ts` and `generationOptions.js`. The backend has its own copy in `backend/services/ebookFormat.js`; update both when palettes change.
- `npm test` runs an explicit list of test files (`validation`, `ebookApi`, `libraryStore`, `preferences`, `userApi`, `epub`, `themePalettes`). Add new test files to the script.
- `npm run lint` uses oxlint with React hook rules; there is no ESLint config.
- Session tokens live in `localStorage`. `session.js` handles unavailable storage and expired tokens; `updateSessionUser` emits `ebookflow:user-updated` so the shell refreshes profile info after settings changes. Account deletion (`DELETE /users/me` with password + typing `EXCLUIR`) clears the session and local preferences, then returns to `/`.
- The landing chunk is lazy loaded behind a Suspense fallback. Keep that fallback accessible.
- Legacy components (`EbookPreviewDialog`, `TextField`, `PasswordField`, `Dialog`) still map through legacy Tailwind aliases (`night`, `mist`, `iris`, `paper`, `pine`, `clay`) that `tailwind.config.js` remaps to Soft Indigo & Sage tokens.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
