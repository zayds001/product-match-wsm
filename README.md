# Product Match – Guess and Design a Product

An Industrial Engineering educational simulation aligned with **IISE Body of Knowledge – Area 13: Product Design and Development**, powered by the Weighted Scoring Model (`WSM = Σ (wᵢ × sᵢ)`), **Express**, **EJS**, **React**, and **Sequelize + PostgreSQL**.

## Live Demo
- **Deployed Website:** https://product-match-wsm-based-1.vercel.app

## Team Members
**Class A · Team 1**  
Programming Logic Capstone Project — Industrial Engineering Study Program, Faculty of Engineering, Universitas Pembangunan Nasional "Veteran" Jakarta (2026)

| No. | Name | NIM |
| :-: | :--- | :--- |
| 1 | Zahratu Asyita | 2610312007 |
| 2 | Arinta Kalyca Atinnaputri | 2610312026 |
| 3 | Abdulkareem Zayd Saleem | 2610312901 |

## Architecture

- **Server-Rendered EJS Pages (`views/layout.ejs`)**:
  - `/` (`views/home.ejs`) — Home & mission overview
  - `/register` (`views/register.ejs`) — New player registration & session recovery
  - `/results` (`views/results.ejs`) — Weighted Scoring Model evaluation breakdown & engineering feedback
- **Interactive React Views (mounted inside `views/app.ejs`)**:
  - `/studio/:level`, `/missions`, `/catalog`, `/progress`, `/instructions`, `/congratulations`, `/certificate`
  - Instant client-side `pushState` navigation between React views without full page reloads
- **Database (`src/server/db.ts`, `src/server/models.ts`)**:
  - Sequelize ORM connected to PostgreSQL via `DATABASE_URL`
  - Models: `Player`, `EvaluationAttempt`, `Certificate`, and `Material`
  - Associations: `Player.hasMany(EvaluationAttempt)` and `Player.hasOne(Certificate)`
- **Static Assets**:
  - Served from `/public/images` and `/dist/assets`

## Prerequisites

- **Node.js** 20+ (tested on Node 22)
- **PostgreSQL** database (Neon, Supabase, Vercel Postgres, RDS, or local PostgreSQL)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` and configure:
   - `DATABASE_URL` — PostgreSQL connection string
   - `SESSION_SECRET` — Random 32+ character string for signing guest session cookies/tokens

3. Start the Express + EJS + Vite development server:
   ```bash
   npm run dev
   ```
   Optional manual schema sync:
   ```bash
   npm run db:sync
   ```

## Type Check, Build & Production Start

```bash
npm run lint
npm run build
npm start
```

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. In Vercel **Project Settings → Environment Variables**, add:
   - `DATABASE_URL` — PostgreSQL connection string (SSL enabled automatically for remote hosts)
   - `SESSION_SECRET` — Random 32+ character secret for signing `HttpOnly` guest session cookies/tokens
3. Redeploy with **Use existing Build Cache** unchecked. `vercel.json` builds client assets (`npm run build` -> `dist/`) and serves all Express routes, EJS views (`views/**`), public images (`public/**`), and `/api/*` endpoints via `api/index.ts`.
