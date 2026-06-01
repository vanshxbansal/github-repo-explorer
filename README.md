# GitHub Repo Explorer

Studio Graphene Full Stack Developer assessment — **Exercise 3: GitHub Repo Explorer**.

A small full-stack web app where you enter a GitHub username and view their public profile plus repositories. The React frontend never calls GitHub directly; a Node.js/Express backend proxies the GitHub REST API, adds a 60-second cache, and handles rate limits and errors gracefully.

## Live Demo Links

- **Frontend:** https://github-repo-explorer-sg.netlify.app
- **Backend API:** https://github-repo-explorer-sg.netlify.app/api (Express proxied via Netlify Functions)
- **GitHub repo:** https://github.com/vanshxbansal/github-repo-explorer

> **Note:** The API runs as Netlify serverless functions (same Node/Express codebase as local `server/`). Upstash Redis is enabled in production (`/api/health` returns `"cache": "redis"`). Optional: deploy `server/` separately to Render using [`render.yaml`](render.yaml).

> **Cold starts:** First API request after idle may take a few seconds on the free tier. Loading skeletons are shown in the UI.

## Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Frontend | Vite, React, TypeScript, Tailwind CSS | Fast dev experience, type safety, responsive UI without heavy UI libraries |
| Backend | Express, TypeScript | Matches assessment brief; clear REST API layer |
| Cache | In-memory (default) + Upstash Redis (optional) | 60s TTL reduces GitHub API calls; Redis survives server restarts |
| Rate limiting | `express-rate-limit` | Protects our API from abuse |
| GitHub access | Server-side `fetch` + optional `GITHUB_TOKEN` | Hides token from browser; raises rate limit from 60 to 5000 req/hr |
| Tests | Vitest (backend) | Validates username rules and cache behaviour |
| Deploy | Netlify (frontend + API functions) + optional Render (`render.yaml`) | Netlify CLI deploy; Render blueprint available for dedicated backend |

## How to Run Locally

**Prerequisites:** Node.js 18+ and npm.

### 1. Clone and install

```bash
git clone https://github.com/vanshxbansal/github-repo-explorer.git
cd github-repo-explorer
```

### 2. Start the backend

```bash
cd server
cp .env.example .env
# Optional: add GITHUB_TOKEN for higher GitHub rate limits
npm install
npm run dev
```

Server runs at `http://localhost:3001`.

### 3. Start the frontend (new terminal)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### 4. Run tests

```bash
cd server && npm test
cd ../client && npm test
```

## API Documentation

Base URL (local): `http://localhost:3001`

### `GET /api/health`

Health check for deployment smoke tests.

**Response `200`:**

```json
{ "status": "ok", "cache": "redis" }
```

`cache` is `"redis"` when Upstash is connected, otherwise `"memory"`.

---

### `GET /api/github/users/:username`

Fetch a GitHub user's profile and a page of public repositories.

**Query parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `reposPage` | number | `1` | Page of repos (30 per page) |
| `sort` | string | `updated` | `stars`, `name`, or `updated` |

**Response `200`:**

```json
{
  "data": {
    "profile": {
      "login": "octocat",
      "name": "The Octocat",
      "avatarUrl": "https://avatars.githubusercontent.com/u/583231?v=4",
      "bio": "...",
      "followers": 9000,
      "following": 9,
      "publicRepos": 8,
      "htmlUrl": "https://github.com/octocat"
    },
    "repos": [
      {
        "id": 1296269,
        "name": "Hello-World",
        "description": "...",
        "language": "JavaScript",
        "stars": 2000,
        "updatedAt": "2024-01-01T00:00:00Z",
        "htmlUrl": "https://github.com/octocat/Hello-World"
      }
    ],
    "pagination": {
      "page": 1,
      "perPage": 30,
      "hasMore": false
    }
  },
  "meta": {
    "cached": false,
    "cacheAgeSeconds": 0
  }
}
```

**Headers:** `X-Cache: HIT` or `X-Cache: MISS`

**Error responses:**

| Status | Code | Description |
|--------|------|-------------|
| 400 | `VALIDATION_ERROR` | Invalid username format |
| 404 | `USER_NOT_FOUND` | GitHub user does not exist |
| 429 | `GITHUB_RATE_LIMIT` | GitHub API quota exhausted |
| 429 | `RATE_LIMIT_EXCEEDED` | Our API rate limit hit |
| 502 | `UPSTREAM_ERROR` | GitHub unreachable or unexpected upstream failure |

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "GitHub user not found",
    "retryAfter": 3600
  }
}
```

---

### `GET /api/github/repos/:owner/:repo`

Lazy-load extra repository details (used when expanding a repo row).

**Response `200`:**

```json
{
  "data": {
    "id": 1296269,
    "name": "Hello-World",
    "description": "...",
    "language": "JavaScript",
    "stars": 2000,
    "updatedAt": "2024-01-01T00:00:00Z",
    "htmlUrl": "https://github.com/octocat/Hello-World",
    "openIssues": 3,
    "defaultBranch": "main"
  }
}
```

## Project Structure

```
studio/
├── client/                 # Vite + React frontend
├── server/                 # Express backend (local dev + Render deploy)
├── netlify/
│   └── functions/api.ts    # Serverless wrapper for production API
├── netlify.toml            # Netlify build + /api redirects
├── package.json            # Root build scripts
├── render.yaml             # Optional Render backend blueprint
└── README.md
```

## Deployment

### Backend (Render)

1. Create a Web Service from this repo; set **Root Directory** to `server`.
2. Build: `npm install && npm run build` | Start: `npm start`
3. Environment variables:
   - `GITHUB_TOKEN` — GitHub personal access token (recommended)
   - `CLIENT_URL` — your Vercel frontend URL
   - `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — optional Upstash Redis

### Upstash Redis on Render (recommended, ~15 min)

Upstash gives you a **free** Redis instance over HTTP — ideal for Render’s free tier (no persistent disk). When configured, GitHub API responses are cached in Redis for **60 seconds**, so cache survives server restarts and spin-downs.

#### Step 1 — Create Upstash database

1. Go to [console.upstash.com](https://console.upstash.com) and sign up (no credit card required for free tier).
2. Click **Create Database**.
3. Name it e.g. `github-explorer-cache`.
4. Region: pick one **close to your Render region** (e.g. `us-east-1` if Render is Oregon/Virginia).
5. Type: **Regional** is fine for this project.
6. Create the database.

#### Step 2 — Copy credentials

On the database page, open the **REST API** section and copy:

| Upstash label | Render env var |
|---------------|----------------|
| `UPSTASH_REDIS_REST_URL` | `UPSTASH_REDIS_REST_URL` |
| `UPSTASH_REDIS_REST_TOKEN` | `UPSTASH_REDIS_REST_TOKEN` |

Use the exact variable names — `@upstash/redis` reads them via `Redis.fromEnv()`.

#### Step 3 — Add to Render

1. Open your Render service → **Environment**.
2. Add both variables (paste values from Upstash).
3. **Save** — Render will redeploy automatically.

Optional: add the same two vars to `server/.env` locally to test Redis before deploying.

#### Step 4 — Verify it works

After deploy finishes:

```bash
curl https://YOUR-RENDER-URL.onrender.com/api/health
```

Expected when Redis is connected:

```json
{ "status": "ok", "cache": "redis" }
```

If vars are missing or Redis is unreachable, you will see `"cache": "memory"` (server still works; cache resets on restart).

Then search a user twice within 60 seconds — second response should include header `X-Cache: HIT`.

Check Render **Logs** on startup for:

```
Cache: Upstash Redis connected
Cache backend: redis
```

#### Free tier limits (more than enough for this app)

- 500,000 commands/month
- Each cached search ≈ 1–2 commands
- No credit card unless you opt into paid plans

#### Troubleshooting

| Symptom | Fix |
|---------|-----|
| `"cache": "memory"` on Render | Confirm both env var names match exactly; redeploy after saving |
| Redis error in logs | Re-copy token from Upstash; check for trailing spaces |
| Still `MISS` every request | Wait for cold start to finish; repeat same URL within 60s |

Or use the included [`render.yaml`](render.yaml) Blueprint — it already declares the Upstash env var keys; you only paste values in the Render dashboard.

### Frontend (Netlify)

1. Import repo in [Netlify](https://app.netlify.com) (or use Netlify CLI).
2. Build settings (also in [`netlify.toml`](netlify.toml)): base `client`, build `npm install && npm run build`, publish `client/dist`.
3. Environment variable: `VITE_API_URL` = your Render backend URL (no trailing slash).
4. Deploy and test in an incognito window.

### Optional: Upstash Redis (free tier)

1. Create a free database at [upstash.com](https://upstash.com).
2. Copy REST URL and token into Render env vars.
3. Cache survives Render restarts; same 60s TTL applies per key.

## What Works

- Username search with profile (avatar, name, bio, followers, following, public repos)
- Repository list with language, stars, and last updated date
- Sort by stars, name, or last updated (stars sorted within each fetched page)
- Load more pagination (30 repos per page)
- Expandable repo rows with open issues and default branch
- 60-second server-side cache with `X-Cache` header (Upstash Redis on Render when configured)
- Distinct error states: user not found, GitHub rate limit, API rate limit, network/upstream errors
- Recent searches persisted in localStorage
- **Language chart** (Recharts pie chart) summarising languages across loaded repos
- **Debounced search-as-you-type** (450ms, min 3 characters)
- Mobile-responsive layout with loading skeletons
- Backend unit tests for validation and cache

## Next Steps (with more time)

- Stale-while-revalidate cache strategy
- E2E tests with Playwright
- GitHub token rotation and observability (metrics, structured logging)
- Optimistic UI and request deduplication for rapid sort changes

## Limitations (honest notes)

- **Sort by stars** applies to the current page of repos, not the user's entire catalog (GitHub API does not support star sorting on the user repos endpoint).
- **Render cold starts** on the free tier can delay the first API request after idle time.
- **In-memory cache** is used when Upstash env vars are unset; with Upstash on Render, cache persists across restarts.
- AI tools (Cursor) were used during development; all code paths are intended to be explainable in the technical interview.

## Environment Variables

See [`server/.env.example`](server/.env.example) and [`client/.env.example`](client/.env.example).
