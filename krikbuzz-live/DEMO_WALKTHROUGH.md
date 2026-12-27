# Project Walkthrough & Demo Flow — Krikbuzz Live

1. **Welcome Gateway (`/`)**: Show the custom 3D Cricket + AI shield logo, Light/Dark theme toggle, and clean Login / Sign Up entry.
2. **Authentication (`/signup` & `/login`)**: Demonstrate split-screen Fan registration, duplicate-email protection, Google OAuth, and JWT session persistence.
3. **Fan Dashboard (`/dashboard`)**: Show personalized welcome banner, Total/Live/Upcoming match cards, and the scrollable sidebar.
4. **Live Cricket Scorecard**: Watch the 3-second automated demo simulator stream ball-by-ball updates over WebSockets (`/ws`) without refreshing, highlighting Recent 12 Balls, Batting Table (`*` striker), and Bowling Figures.
5. **Match Analytics & Alerts**: Show real-time boundary %, extras, and live wicket/boundary/settlement alerts.
6. **Next-Over Predictions & Leaderboard**: Submit a `0-5`, `6-10`, or `11+` prediction before the over locks, and watch the Podium Leaderboard update automatically when the over completes.
7. **Live Fan Chat & Gemini AI Moderation**: Send a cricket message (rate-limited to 5 msgs/10s) and demonstrate blocking of abusive text, then query **Gemini Cricket AI** (`Ask the Match`).
8. **Admin Command (`/admin`)**: Log in as Admin to show user statistics and PostgreSQL match management.
