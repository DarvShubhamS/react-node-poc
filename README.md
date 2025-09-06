# Travelly — Fullstack

React 19 + Node 22 + Mongo 8 with JWT auth, local image uploads, and deployment configs (Render, Vercel, Docker).

## Quick Start

### 1) Server
```bash
cd server
cp config.env.example config.env
# set DATABASE_URL (Mongo) and JWT_SECRET
npm i
npm run dev                       # http://localhost:3001/health
npm run seed                      # optional: seed sample tours
```

### 2) Client
```bash
cd ../client
cp .env.example .env              # VITE_API_URL=http://localhost:3001
npm i
npm run dev                       # http://localhost:5173
```

Login/Register at /login and /register. Then add tours at /admin/add (protected). Upload an image (stored under /uploads) or paste a URL.

## Deploy

### Render
- Use `render.yaml` as reference. Create two services: Node web (server/) and static site (client/).
- Set env vars: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`.

### Vercel (simple demo)
- `vercel.json` included: routes API to serverless function and serves client build.
- Alternatively deploy server separately (Render/railway) and client to Vercel with `VITE_API_URL` pointing to server.
