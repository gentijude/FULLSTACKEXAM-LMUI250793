# PropSpace

A property-listing app: Express + MongoDB API in `/backend`, React + Vite
frontend in `/frontend`. They're two independent servers — there's no build
step that merges them into one app. You run both, and the frontend talks to
the backend over HTTP using the URL in its `.env`.

```
propspace/
├── backend/    # Express API — runs on :5000
└── frontend/   # React app — runs on :5173, calls the API over HTTP
```

## 1. Start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and fill in real values:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/propspace
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=15m
```

`MONGO_URI` needs an actual MongoDB instance — either install MongoDB
locally, run it in Docker (`docker run -d -p 27017:27017 mongo`), or use a
free Atlas cluster and paste its connection string here. `JWT_SECRET` can be
any long random string (e.g. `openssl rand -hex 32`).

```bash
npm run dev      # nodemon, restarts on file changes
# or: npm start
```

Confirm it's up:

```bash
curl http://localhost:5000/api/health
# {"success":true,"status":"ok"}
```

## 2. Start the frontend

In a **second terminal**, leaving the backend running:

```bash
cd frontend
npm install
cp .env.example .env
```

`frontend/.env` should point at the backend you just started:

```
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Register an
account, and you're talking to your local API and database.

## How they're connected

There's no proxy or shared server — the frontend is a static site that makes
`fetch`/Axios calls straight to whatever `VITE_API_URL` points at
(`src/services/api.js`). That's it. This means:

- **Both must be running at once** during development — the backend on
  :5000, the frontend on :5173.
- **CORS is already handled.** The backend calls `app.use(cors())` with no
  restrictions, so the browser won't block cross-origin requests from
  :5173 → :5000.
- **Changing the backend's port or host** only requires updating
  `frontend/.env`'s `VITE_API_URL` — nothing in the frontend code is
  hardcoded to `localhost:5000` outside that one fallback in `api.js`.

## Deploying

Since they're separate servers, they deploy separately too:

- **Backend**: any Node host (Render, Railway, Fly.io, a VPS, etc.) plus a
  MongoDB instance (Atlas is the easiest managed option). Set the same env
  vars as above, but with production values — a real `MONGO_URI` and a
  fresh `JWT_SECRET`.
- **Frontend**: `npm run build` in `frontend/` produces a static `dist/`
  folder you can host anywhere static files are served (Vercel, Netlify,
  Cloudflare Pages, an S3 bucket, etc.). Before building, set
  `VITE_API_URL` to your deployed backend's URL — Vite bakes env vars in at
  build time, so this has to be set *before* `npm run build`, not after.

## Troubleshooting

- **Frontend shows "Could not reach the server"** — the backend isn't
  running, or `VITE_API_URL` doesn't match where it's actually listening.
  Check the backend terminal for errors and re-confirm with `curl
  http://localhost:5000/api/health`.
- **CORS error in the browser console** — almost always means the frontend
  is pointed at the wrong port, not an actual CORS misconfiguration (the
  backend allows all origins by default).
- **Login works but kicks you out after ~15 minutes** — expected. The
  backend issues short-lived tokens (`JWT_EXPIRES_IN=15m`); there's no
  refresh-token flow in this scaffold, so sign in again when that happens.
- **Mongoose connection errors on backend startup** — `MONGO_URI` isn't
  reachable. Confirm MongoDB is actually running (`mongosh` should connect)
  before starting the backend.
