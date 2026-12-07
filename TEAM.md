# TEAM.md — multi-agent coordination

> **Read this first** if you are one of several agents working on Hopbu (code name SugarCane) in parallel git worktrees. It says what the spec is, who owns which files, and the rules every agent follows.

---

## The spec

| What | Where |
|---|---|
| Visual and interaction spec | `../docs/design-system/index.html` (open it in a browser). Tokens, `hb-*` components, page layouts, and the do/don't rules under each one |
| Product rules and wording | `../docs/context/` — `decisions.md` (D1…), `glossary.md` (every UI word), `functional-requirements.md`, `user-journeys.md` |
| API contract | `../sugar-cane-service/API_STATUS.md` |

The design system is the source of truth. **If a page needs a style or component that isn't there, it is added to the design system first**, then copied into the app with `scripts/sync-design-css.sh`. Never edit `src/styles/hopbu.css` by hand, and don't style pages with one-off Tailwind classes or inline styles.

---

## Pages

| Page | Folder | Design system section |
|---|---|---|
| Home | `src/app/(site)/page.tsx` | Layouts → Home |
| Browse and search results | `src/app/(site)/browse/` | Layouts → Browse |
| Game page | `src/app/(site)/games/[slug]/` | Layouts → Game page |
| Add game and Edit | `src/app/(site)/games/new/`, `games/mine/[id]/edit/`, `games/_components/` | Layouts → Add game and Edit |
| My games | `src/app/(site)/games/mine/page.tsx` | Layouts → My games |
| My list | `src/app/(site)/my-list/` | Layouts → Other pages |
| Settings | `src/app/(site)/settings/` | Layouts → Settings |
| Developer profile | `src/app/(site)/u/[id]/` | Layouts → Other pages |
| Login and first-time profile | `src/app/(auth)/` | Layouts → Login |

An agent owns one page folder and may create, edit and delete freely inside it. Never touch another agent's page folder.

---

## Shared folders (coordinator only)

| Path | Contents |
|---|---|
| `src/styles/hopbu.css` | Generated from the design system — never edited directly |
| `src/app/globals.css` | Tokens, fonts, theme switching |
| `src/components/ui/` | `hb-*` components: Button, Field, Chip, GameCard, GameRow, Hero, Tabs/Segmented, Menu, Dialog, Toast, states (EmptyState, Alert, Skeleton) |
| `src/components/layout/`, `system/`, `brand/`, `game/` | App shell (header, tab bar, footer, search), 404/error, logos, shared game pieces (PlaySet, Reactions) |
| `src/lib/` | `api.ts` (all API calls), `strings.ts` (every UI string), `routes.ts`, `format.ts`, `catalog.ts`, `description.ts`, `theme.ts` |
| `src/types/api.ts` | Types mirroring the Go API |
| `src/middleware.ts`, layouts, config files | Auth gate, shells, infra |

If a page needs something in a shared folder: check whether it exists; if not, stop and report to the coordinator what you need and the interface you propose. The coordinator adds it once (design system first when it's visual) and tells everyone who needs it.

### Shared contracts

- **API:** every call goes through `serverApi` (server components, cookie forwarded) or `browserApi` (`credentials: "include"`). Errors are `ApiError` with `code` and `fields`; show them with `errorMessage(err)`.
- **Words:** every visible string lives in `src/lib/strings.ts` and follows the glossary: English keywords, Thai sentences.
- **Numbers and dates:** `compact()`, `fmtDate()`, `relTime()` from `src/lib/format.ts`.
- **Links:** `gameHref`, `editGameHref`, `userHref`, `browseHref` from `src/lib/routes.ts`. Developer links are only rendered when `isHttpUrl()`.
- **Game status:** the API says `drafted` / `published`; use `isPublished()` and show Draft / Published.

---

## Rules

### Merging

**Nothing commits, merges or pushes without explicit human approval**, each time. Agents report to the coordinator; the coordinator summarises the diff for the human, then commits after a yes. Destructive git operations need fresh confirmation.

### From CLAUDE.md (non-negotiable)

- Config from env vars only; never hardcode URLs.
- No tokens in localStorage; the session is an httpOnly cookie.
- Sanitize all user HTML before rendering (`src/lib/description.ts`).
- Ownership is enforced by the API, not the UI.
- No comments that explain what code does; only the non-obvious why.
- No raw `[px]` Tailwind values or hex colours (official provider logos excepted, D36).

### Communication

Agents can't talk to each other; everything goes through the coordinator. A report says what you built, what you need from shared folders, and anything a sibling should know. Keep it under 300 words.

---

## Definition of done (per page)

- `pnpm lint` and `pnpm build` pass.
- Checked in a browser at 390px and 1280px, light and dark, against the design system's mock and rules for that page.
- The golden path and the empty, error and loading states work against the real local API (no mocks).
- Pages stay testable by the owner's qa-test runs: real roles and labels on controls, no duplicate accessible names on one screen.
