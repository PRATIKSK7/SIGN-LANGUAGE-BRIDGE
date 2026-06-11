# Sign Language Bridge

Real-time ASL gesture detection and translation web app powered by MediaPipe AI, with speech synthesis, prediction history, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/sign-lang run dev` — run the frontend (port 18367)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + TanStack Query + Framer Motion + Recharts
- Hand detection: @mediapipe/tasks-vision (GestureRecognizer, GPU delegate)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Auth: JWT via jsonwebtoken (SESSION_SECRET), bcryptjs for password hashing

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod validation schemas
- `lib/db/src/schema/` — Drizzle DB schema (users, predictions, user_settings)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middleware/auth.ts` — JWT middleware + signToken
- `artifacts/sign-lang/src/` — React frontend
- `artifacts/sign-lang/src/lib/handDetector.ts` — MediaPipe GestureRecognizer wrapper
- `artifacts/sign-lang/src/lib/gestureClassifier.ts` — ASL gesture name mapping
- `artifacts/sign-lang/src/lib/tts.ts` — Web Speech API TTS utility
- `artifacts/sign-lang/src/hooks/useAuth.ts` — Auth context + JWT localStorage
- `artifacts/sign-lang/src/hooks/useHandDetection.ts` — Camera + detection loop hook

## Architecture decisions

- JWT stored in localStorage; `setAuthTokenGetter` from `@workspace/api-client-react` auto-attaches it to every request
- MediaPipe runs entirely in-browser (GPU delegate, WASM from CDN) — no server-side vision processing
- Sentence builder debounces gesture saves (1.5s cooldown) to avoid spamming the DB
- All route mutations invalidate TanStack Query cache for optimistic UI feel
- Dark-only theme: identical CSS variables in `:root` and `.dark` — no theme toggle complexity

## Product

- **Landing**: Feature overview, demo credentials, call-to-action
- **Auth**: Register/login with JWT; demo account at demo@signlang.ai / demo1234
- **Detect**: Live webcam hand gesture detection with confidence meter, sentence builder, TTS speak button
- **Dashboard**: Stats overview (total, unique gestures, avg confidence, today), recent detections feed
- **History**: Paginated prediction log with individual/bulk delete
- **Analytics**: Bar charts (daily counts, top gestures), line chart (confidence trend)
- **Settings**: Language, voice speed, show landmarks/confidence, auto-speak toggles
- **Profile**: User info display (name, email, role, join date)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- MediaPipe WASM and model are loaded from CDN on first detect start — initial load takes a few seconds
- The sign-lang Vite dev server runs on port 18367 (set by workflow `PORT` env var)
- After any OpenAPI spec change, always re-run codegen before updating routes or hooks
- bcryptjs is a runtime dep of api-server, not a devDep

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
