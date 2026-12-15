# DevTrack Frontend

**One Problem. One Day. One Step Better.**

DevTrack is a deliberate coding-practice and developer-growth platform. It is built around one idea: DevTrack is not about helping people solve more coding problems. It is about helping them become better problem solvers, one day at a time.

This repository is the **React + TypeScript + Vite frontend**. It talks to the existing FastAPI + PostgreSQL + JWT backend only through the documented endpoints below. Features that do not have a backend endpoint yet are clearly labeled **Demo data** or **Prototype** and use the mock service layer in `src/mocks/` and `src/api/`.

## Tech stack

- React 18 + TypeScript 5 + Vite 6
- Tailwind CSS 3 (dark-first design system)
- React Router 6
- Monaco Editor via `@monaco-editor/react`
- Recharts for charts
- Axios with one centralized client (`src/api/client.ts`)
- `lucide-react` for icons

## Quick start

Requirements: Node.js 18+ and npm.

```bash
npm install
cp .env.example .env
# Edit .env if your backend is not at http://127.0.0.1:8000
npm run dev
```

The dev server runs on `http://localhost:3000`.

```bash
npm run build     # tsc --noEmit && vite build
npm run preview   # serve the production build locally
npm run typecheck # tsc --noEmit
```

### Environment variable

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Base URL of the FastAPI backend, without a trailing slash. Local default: `http://127.0.0.1:8000`. |

- The URL is read **only** from the environment in `src/api/client.ts`. Components never hardcode a backend URL.
- Vite inlines `VITE_*` variables at build time. Restart the dev server, or rebuild and redeploy, after changing it.
- For a deployed frontend, `VITE_API_BASE_URL` must be a **publicly reachable** backend URL (HTTPS recommended). `127.0.0.1` or `localhost` will point at the visitor's own machine and will not work.
- Only put public configuration in `VITE_*` variables. Never put secrets in them: they are included in the browser bundle.

## Real backend integration

Only these documented endpoints are used:

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/` | Backend status (not required by the UI). |
| `GET` | `/health` | API health probe for the backend status indicator. |
| `GET` | `/db-health` | Database health probe for the backend status indicator. |
| `POST` | `/register` | JSON `{ username, email, password }` → `{ message, user }`. |
| `POST` | `/login` | `application/x-www-form-urlencoded` with fields `username` (the user's **email**) and `password` → `{ access_token, token_type }`. Never sent as JSON. |
| `GET` | `/profile` | Protected with `Authorization: Bearer <token>` → `{ message, profile }`. |
| `GET` | `/users` | Development-only endpoint. It is intentionally **not** called or displayed in the UI. |

Auth behavior:

- Register: validates username, email format, and password length; shows backend duplicate-username/email errors; redirects to login on success.
- Login: stores the JWT, fetches `/profile`, then opens the dashboard.
- Session bootstrap: a stored token is verified against `/profile`; an invalid token is cleared.
- Logout: clears the token and returns to the landing page. No passwords or secrets are stored by the frontend.
- Protected routes redirect unauthenticated visitors to `/login` and return them to the requested page after login.
- One Axios instance attaches the Bearer token. A `401` on a protected call clears the token and redirects once to `/login` with no retry loop. A `401` from `/login` is shown as an invalid-credentials error and does not redirect.
- No endpoint is invented. If an endpoint is not in the table above, the feature uses demo data.

### Backend CORS

The deployed frontend and the public backend are on different origins, so FastAPI must allow the deployed frontend domain. Example:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-devtrack-frontend.vercel.app",  # your deployed frontend origin
        "http://localhost:3000",                      # local development
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
```

- Use the exact frontend origin (scheme + host, no trailing slash). If you use Vercel preview deployments, add each preview origin or use a stable production domain.
- The backend must be publicly reachable from the visitor's browser. A backend on `127.0.0.1` only works when both the backend and frontend run on the same local machine.
- Check that preflight `OPTIONS` requests for `POST /register` and `POST /login` are accepted.

## Real data vs. demo data

The UI never presents mock data as PostgreSQL data. Every screen backed by mocks shows a **Demo data** badge; community and advanced-learning screens also show a **Prototype** badge.

| Area | Source |
| --- | --- |
| Register, login, logout, session, `/profile` account details | **Real backend** |
| Backend / database status indicator | **Real backend** (`/health`, `/db-health`) |
| Dashboard metrics, charts, recommendations, badges | Demo data + per-account local progress |
| Practice Arena, Daily Quest, Skill Tree, ThinkTrace, Optimization Arena, Algorithm Memory, Analytics, initial assessment, Learning Assistant | Demo / prototype UI |
| Community feed, comments, likes, achievement sharing, weekly pulse | Demo / prototype UI; new posts and reactions live in the current browser tab only |
| Leaderboard and public developer profiles | Demo / prototype UI |
| Code execution | **Not implemented.** Run/Submit are disabled or clearly marked Demo mode. There is no fake compiler. Judge0 CE is planned for later. |

How demo data is isolated:

- Mock data lives in `src/mocks/`.
- Pages call service objects (`authService`, `userService`, `questionService`, `submissionService`, `questService`, `skillService`, `progressService`, `communityService`, `leaderboardService`, `analyticsService`, and related prototype services) under `src/api/`. Mock-backed services can be replaced with real calls without rewriting the UI; the real backend services are kept separate.
- Local demo progress (XP, quests, reflections, streak, badges, assessment starting point, reviews) is stored per real account in `localStorage` under `devtrack_demo_state_v1:<userId>`. It is cleared from **Settings → Reset demo data** and never leaves the browser.
- The assessment result is a private starting point. It is never shown as a public ranking.
- Public developer profiles and leaderboard circles use sample people only. The signed-in user's entry in the leaderboard uses their live local demo state and links to their own demo profile preview.
- The community leaderboard intentionally has **no global rank** and never ranks by solve count alone. It compares practitioners only inside their circle (First steps, Building rhythm, Deep practice) by one chosen metric: XP, quest completion, consistency, skill growth, or independence.

## Pages and navigation

Authenticated routes use a responsive sidebar (a drawer on mobile):

| Route | Page |
| --- | --- |
| `/` | Landing page |
| `/login`, `/register` | Authentication |
| `/dashboard` | Dashboard |
| `/practice` | Practice Arena (demo editor, progressive hints, no execution) |
| `/daily-quest` | Daily story quests and reflections |
| `/skill-tree` | Interactive prerequisite skill tree |
| `/assessment` | Optional initial self-assessment |
| `/thinktrace` | ThinkTrace replay, version diff, errors, reflection |
| `/optimization` | Optimization Arena comparisons |
| `/memory` | Algorithm Memory spaced revision |
| `/community` | Prototype community feed |
| `/leaderboard` | Circle-based, multi-metric leaderboard |
| `/developers/:username` | Public developer profile |
| `/analytics` | Learning analytics |
| `/profile` | Real account profile plus demo progress |
| `/settings` | Preferences, reset demo data, account/session info |

Every sidebar item routes to a working page. Unknown routes show a 404 page. Screens include loading, error, empty, and toast states where relevant, confirmation dialogs for destructive actions, visible keyboard focus, and responsive layouts.

## Deployment

`vercel.json` is included with the build settings and an SPA rewrite so deep links such as `/developers/maya-builds` work on refresh:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Deploy with Vercel:

1. Import this repository in Vercel (or run `npx vercel link` / `npx vercel --prod` with an authenticated Vercel CLI or `VERCEL_TOKEN`).
2. Set the project environment variable **`VITE_API_BASE_URL`** to your public backend URL (for example `https://devtrack-api.example.com`). Set it for Production and any Preview environments you use.
3. Deploy. Vercel runs `npm run build` and serves `dist/`.
4. In FastAPI, add the deployed origin to CORS (see above) and make sure the backend is reachable from the public internet.
5. Verify register → login → dashboard, then refresh a deep link to confirm the SPA rewrite works.

Notes:

- Always redeploy after changing `VITE_API_BASE_URL`; it is baked into the built assets.
- A build made while `.env` points at `http://127.0.0.1:8000` will fail to reach the backend for remote visitors. Set the production env var in the hosting dashboard.
- Never commit Vercel/Netlify tokens or backend secrets.

## Project structure

```text
src/
  api/          # Central Axios client, real backend services, mock-backed service layer
  components/   # Reusable UI: layout pieces, editor, skill tree, dialogs, states, etc.
  context/      # Auth, demo progress, toasts
  hooks/        # Backend status, code workspace, document title
  layouts/      # AppLayout with sidebar + mobile drawer
  mocks/        # All demo data, clearly separate from real API calls
  pages/        # Route-level pages; App.tsx only defines routes
  types/        # Domain and API TypeScript types
  utils/        # Levels, circles, diff, charts, storage, preferences, formatting
```

## Known limitations

- No public backend was available while this frontend was built, so live register/login/profile verification must be done against the teammate's FastAPI service. Client behavior follows the documented contract above.
- Practice problems, quests, progress, community, leaderboard, and developer profiles are intentionally demo/prototype data until backend endpoints exist.
- Code cannot be executed yet. The editor is for writing and saving drafts only; Judge0 CE integration comes later.
- Monaco loads by default from its CDN loader. Offline environments may not show the editor until Monaco assets are reachable or bundled locally.
- The production JavaScript bundle is a single chunk and currently triggers Vite's chunk-size warning. This does not affect functionality; route-level code splitting is a future optimization.
