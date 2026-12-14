# SkillSwap — Admin Portal

Dedicated administrator web application for managing **SkillSwap**. It connects to the shared Express + MongoDB Atlas + SQLite backend in [tchitrayadav9-gif/SKILL_SWAP](https://github.com/tchitrayadav9-gif/SKILL_SWAP).

## Security Model
- Only the fixed administrator seeded in `server/.env` (`npm run seed:admin`) can sign in.
- Student accounts are rejected at login, and role promotion is disabled on the backend.

## Local Setup
```powershell
npm install
Copy-Item .env.example .env
npm run dev
```
Runs at `http://localhost:5174` (pointing to `VITE_API_URL=http://localhost:5000/api`).

## Deploy to Netlify
1. Import `tchitrayadav9-gif/SKILL_SWAP-_ADMIN` on Netlify.
2. Build command: `npm run build` | Publish directory: `dist`.
3. Add environment variable `VITE_API_URL=https://<your-backend-domain>/api`.
4. Add this Netlify URL to `CLIENT_URL` in your backend environment variables (comma-separated alongside your Student frontend URL).
