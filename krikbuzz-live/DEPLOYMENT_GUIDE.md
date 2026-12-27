# Deployment Guide — Krikbuzz Live

## 1. Managed PostgreSQL Database (Supabase / Neon / Railway / RDS)
1. Provision a PostgreSQL database and obtain `DATABASE_URL`.
2. Run migrations from `backend/`:
   ```bash
   npx prisma migrate deploy
   npm run seed:admin
   ```

## 2. Backend Hosting (Render / Railway / Fly.io)
1. Set root directory to `backend`, build command `npm install && npx prisma generate`, start command `npm start`.
2. Configure environment variables:
   - `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `GOOGLE_CLIENT_ID`, `GEMINI_API_KEY`, `CLIENT_URL` (your production frontend HTTPS URL).
3. Ensure WebSockets (`/ws`) are enabled on the host (supported natively by Render & Railway).

## 3. Frontend Hosting (Vercel / Netlify)
1. Set root directory to `frontend`, build command `npm run build`, output directory `dist`.
2. Configure environment variables:
   - `VITE_API_URL=https://<your-backend-domain>/api`
   - `VITE_GOOGLE_CLIENT_ID=<your-google-client-id>`
3. Add SPA rewrite (`/* -> /index.html`) for client-side routing (`/login`, `/signup`, `/dashboard`, `/admin`).

## 4. Google OAuth Production Setup
- In Google Cloud Console → OAuth 2.0 Client ID, add your production frontend URL to **Authorized JavaScript origins** and **Authorized redirect URIs**.
