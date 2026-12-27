# Test Results — Krikbuzz Live (Phases 1–4)

All automated test suites were originally executed against MySQL (`krikbuzz_live`) on **2026-12-23**; the project has since been migrated to PostgreSQL.

## Phase 1 (`npm run test:auth`) — PASSED
- `GET /api/health` → `200`
- `POST /api/auth/signup` (`201`, `FAN` role enforced, password stripped)
- Duplicate email rejection (`409`)
- Incorrect password rejection (`401`)
- `POST /api/auth/login` (`200`, JWT issued)
- Protected `/api/auth/me` & unauthorized/expired token rejection (`401`)
- Fan/Admin RBAC (`403` on `/api/dashboard/admin` for `FAN`)
- `POST /api/auth/logout` (`200`)
- Invalid Google OAuth token rejection (`401`)

## Phase 2 (`npm run test:phase2`) — PASSED
- Normal run calculations & strike rotation
- Wide, no-ball, and bye calculations
- Wicket & all-out innings completion
- Over completion, maidens & bowler rotation
- Target & match result calculations (win & tie)
- Database sequence ordering & duplicate `(matchId, seq)` rejection (`P2002`)
- Missed-ball recovery (`afterSeq`) & API validation (`400`/`404`)
- WebSocket broadcasting & **50 simultaneous connected clients** with reconnect sync

## Phase 3 (`npm run test:phase3`) — PASSED
- Locked over prediction rejection (`400`)
- Prediction submission, distribution & duplicate rejection (`409`)
- Atomic over settlement, duplicate-award prevention & leaderboard accuracy
- AI chat moderation (blocks abusive language, allows cricket chat), pagination & 5 msgs / 10s rate limiting (`429`)
- Cricket AI Assistant (`POST /api/ai/ask`)

## Phase 4 E2E & 50-Client Load Benchmark (`npm run test:phase4`) — PASSED
Recorded measurement (`2026-12-23T17:59:11.638Z`):
- `healthMs`: `13 ms`
- `signupMs`: `277 ms`
- `demoScorecardMs`: `16 ms`
- `askAiMs`: `31 ms`
- `reloginMs`: `224 ms`
- `ws50ClientsMaxLatencyMs`: `77 ms` (all 50 simultaneous clients received broadcast under 1s target)
- `ws50ClientsTotalMs`: `637 ms`
- `status`: `PASSED`
