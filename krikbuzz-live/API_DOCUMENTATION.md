# API Documentation — Krikbuzz Live

Base URL: `http://localhost:5000/api` (proxied at `http://localhost:5173/api`)

## Health
- `GET /api/health` → `200` `{"status":"ok","database":"postgresql"}`

## Authentication (Phase 1)
- `POST /api/auth/signup` — Body: `{ name, email, password, confirmPassword }` → `201` `{ token, user }` (Always creates `FAN`; `409` on duplicate email)
- `POST /api/auth/login` — Body: `{ email, password }` → `200` `{ token, user }` (`401` on invalid credentials)
- `POST /api/auth/google` — Body: `{ idToken }` → `200` `{ token, user }` (Verifies Google ID token on backend; `401` on invalid token)
- `GET /api/auth/me` — Header: `Authorization: Bearer <token>` → `200` `{ user }`
- `POST /api/auth/logout` — Header: `Authorization: Bearer <token>` → `200` `{ message }`

## Dashboards (RBAC)
- `GET /api/dashboard/fan` — `FAN` or `ADMIN` → `200` `{ user, stats, matches }`
- `GET /api/dashboard/admin` — `ADMIN` only → `200` `{ admin, stats, users, matches }` (`403` for `FAN`)

## Matches & Live Scorecard (Phase 2)
- `GET /api/matches` → `200` `{ matches }`
- `GET /api/matches/demo/live` → `200` `{ scorecard }`
- `GET /api/matches/:id/scorecard` → `200` `{ scorecard }` (`400` invalid ID, `404` not found)
- `GET /api/matches/:id/balls?afterSeq=0` → `200` `{ matchId, afterSeq, balls }`
- `POST /api/matches` (`ADMIN`) → `201` `{ match }`
- `PATCH /api/matches/:id/status` (`ADMIN`) → `200` `{ match }`

## Predictions, Chat & Gemini AI (Phase 3)
- `GET /api/predictions/:matchId` (Auth) → `200` `{ context, stats, recentUserPredictions }`
- `POST /api/predictions` (Auth) — Body: `{ matchId, innings, over, bucket }` → `201` `{ prediction, stats }` (`400` locked over, `409` duplicate)
- `GET /api/predictions/leaderboard` → `200` `{ leaderboard }`
- `GET /api/chat/:matchId?limit=20&beforeId=...` (Auth) → `200` `{ messages, hasMore, nextCursor, onlineUsers }`
- `POST /api/chat/:matchId` (Auth) — Body: `{ message }` → `201` `{ chatMessage }` (`400` empty/moderated, `429` >5 msgs in 10s)
- `POST /api/ai/ask` (Auth) — Body: `{ matchId, question }` → `200` `{ answer, source }`

## WebSocket (`/ws?matchId=<id>&lastSeq=<seq>`)
- Server → Client events: `SYNC_STATE`, `BALL_EVENT`, `PREDICTION_UPDATE`, `OVER_SETTLED`, `LEADERBOARD_UPDATE`, `CHAT_MESSAGE`, `AI_COMMENTARY`, `ONLINE_COUNT`.
