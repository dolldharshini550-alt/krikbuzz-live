# Setup Guide — Krikbuzz Live

## Prerequisites
- Node.js v20+ (tested on v22.14.0)
- PostgreSQL 15+

## 1. PostgreSQL Database
```sql
CREATE DATABASE IF NOT EXISTS krikbuzz_live;
```

## 2. Backend Environment (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your credentials:
- `DATABASE_URL`: `postgresql://postgres:<URL_ENCODED_PASSWORD>@localhost:5432/krikbuzz_live?schema=public`
- `JWT_SECRET`: Strong random string (at least 32 characters)
- `GOOGLE_CLIENT_ID`: Google Cloud OAuth 2.0 Web Client ID
- `GEMINI_API_KEY`: Google AI Studio Gemini API Key (optional; local fallback active if unset)
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Initial Admin account credentials

## 3. Install & Migrate Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed:admin
npm start
```

## 4. Frontend Environment (`frontend/.env`) & Start
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api and VITE_GOOGLE_CLIENT_ID
npm install
npm run dev
```

Open `http://localhost:5173/`.
