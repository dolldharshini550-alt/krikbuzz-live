# Architecture Overview — Krikbuzz Live

## High-Level Flow
1. **React + Vite SPA (`frontend/`)**: Communicates with Express via Axios (`/api/*` with Bearer JWT) and native WebSocket (`/ws`).
2. **Express + WebSocket Server (`backend/`)**:
   - **REST Layer:** Auth, RBAC (`FAN` / `ADMIN`), Matches, Scorecard, Missed Balls, Predictions, Leaderboard, Chat, and Gemini AI.
   - **Cricket Scoring Engine (`src/services/cricketEngine.js`):** Pure deterministic state machine computing batting/bowling tables, extras, maidens, strike rotation, targets, and match results from ordered `Ball` rows.
   - **Demo Simulator (`src/services/demoSimulator.js`):** Emits one ball every 3 seconds, persists to PostgreSQL with unique `(matchId, seq)`, settles completed overs atomically, and triggers non-blocking Gemini AI commentary.
   - **WebSocket Sync (`src/services/wsServer.js`):** Broadcasts `BALL_EVENT`, `PREDICTION_UPDATE`, `OVER_SETTLED`, `LEADERBOARD_UPDATE`, `CHAT_MESSAGE`, `AI_COMMENTARY`, and `ONLINE_COUNT`. On reconnect, `SYNC_STATE` returns all `missedBalls` where `seq > lastSeq`.
3. **PostgreSQL + Prisma ORM (`backend/prisma/schema.prisma`)**:
   - Tables: `User`, `Match`, `Ball`, `Prediction`, `Chat` with foreign keys (`ON DELETE CASCADE`) and unique constraints (`User.email`, `User.googleId`, `Ball(matchId, seq)`, `Prediction(userId, matchId, innings, over)`).
