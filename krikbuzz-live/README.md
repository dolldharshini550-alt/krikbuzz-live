# Krikbuzz Live — AI Powered Live Cricket Match Centre

Krikbuzz Live is a full-stack, real-time cricket match centre featuring **JWT + bcrypt + Google OAuth 2.0 authentication**, a **continuous 3-second ball-by-ball demo match simulator**, **WebSocket live scorecard with missed-ball recovery**, **next-over predictions & live leaderboard**, **AI-moderated fan chat**, and a **Gemini Cricket AI assistant**.

## Technology Stack

- **Frontend:** React.js 18, Vite 6, Tailwind CSS, React Router DOM, Axios, Lucide React, `@react-oauth/google`
- **Backend:** Node.js, Express.js, `ws` (WebSockets), `bcrypt`, `jsonwebtoken`, `google-auth-library`
- **Database:** PostgreSQL + Prisma ORM + Prisma Migrations
- **AI:** Google Gemini API (`gemini-2.0-flash` with deterministic telemetry/policy fallback)

## Project Structure

```text
krikbuzz-live/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── config/          # prisma.js
│   │   ├── controllers/     # auth, match, dashboard, prediction, chat, ai
│   │   ├── middleware/      # protect, authorize, errorHandler
│   │   ├── routes/          # auth, matches, dashboard, predictions, chat, ai
│   │   ├── services/        # cricketEngine, demoSimulator, wsServer, predictionService, geminiService
│   │   ├── utils/           # seedAdmin.js, testAuth.js, testPhase2.js, testPhase3.js, testPhase4.js
│   │   └── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # LiveScorecard, MatchAnalytics, NotificationCenter, NextOverPrediction, LiveLeaderboard, LiveFanChat, CricketAiAssistant
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── layouts/         # AuthSplitLayout, DashboardLayout
│   │   ├── pages/           # HomePage, LoginPage, SignupPage, FanDashboardPage, AdminDashboardPage
│   │   └── services/        # api, authService, matchService, scorecardService, phase3Service
│   └── .env.example
├── SETUP_GUIDE.md
├── ARCHITECTURE.md
├── API_DOCUMENTATION.md
├── TEST_RESULTS.md
├── DEPLOYMENT_GUIDE.md
└── DEMO_WALKTHROUGH.md
```

## Quick Start

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for full instructions.

```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed:admin
npm start

# 2. Frontend
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Documentation Index

- [SETUP_GUIDE.md](./SETUP_GUIDE.md) — Local installation, PostgreSQL, Google OAuth & Gemini setup
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, WebSocket sync & database schema
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Complete Phase 1–4 REST & WebSocket API contracts
- [TEST_RESULTS.md](./TEST_RESULTS.md) — Executed Phase 1–4 test reports and 50-client latency metrics
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Production deployment checklist for Frontend, Backend & PostgreSQL
- [DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md) — Step-by-step presentation flow for evaluation
