# Production Deployment Guide

This guide describes how to deploy the portfolio to production using Docker Compose or modern cloud platforms (Vercel + Render/Railway/Fly.io/GCP Cloud Run).

---

## Option 1: Docker Compose (Single Host / VPS)

The repository includes a ready-to-run `docker-compose.yml` with built-in networking, volume persistence, and automatic restarts.

### 1. Build and Run Containers

Copy `backend/.env.example` to `backend/.env` and set a unique `ADMIN_SECRET_KEY` before starting Compose.

On your VPS (e.g., Ubuntu, Debian, AWS EC2, or DigitalOcean Droplet):

```bash
docker compose up -d --build
```

### 2. Verify Container Health

```bash
docker compose ps
```

- Frontend container is exposed on port `3000`
- Backend container is exposed on port `8000`

### 3. Setup Reverse Proxy with Nginx & Let's Encrypt SSL

```nginx
server {
    server_name rushikesh.dev;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Issue free SSL certificate:
```bash
sudo certbot --nginx -d rushikesh.dev
```

---

## Option 2: Cloud Native (Vercel + Render / Railway / Cloud Run)

### 2.1 Backend on Render / Railway / Google Cloud Run
1. Connect your GitHub repository to Render / Railway.
2. Set Root Directory to `backend`.
3. Set Build Command: `pip install -r requirements.txt`.
4. Set Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
5. Configure Environment Variables:
   - `ENVIRONMENT=production`
   - `ADMIN_SECRET_KEY=your-secure-custom-key`
   - `CORS_ORIGINS=["https://your-vercel-site.vercel.app"]`
   - `GEMINI_API_KEY=your_gemini_api_key`
   - `OPENAI_API_KEY=your_openai_api_key`
6. Note your backend URL (e.g. `https://rushikesh-api.onrender.com`).

### 2.2 Frontend on Vercel
1. Connect your repository to Vercel.
2. Set Root Directory to `frontend`.
3. Framework Preset: Next.js.
4. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL`: `https://rushikesh-api.onrender.com`
5. Click **Deploy**.

---

## Option 3: External Database Configuration (PostgreSQL)

To use managed cloud PostgreSQL (AWS RDS, Supabase, Neon, or GCP Cloud SQL) instead of SQLite:

1. Install `asyncpg` in backend:
   ```bash
   pip install asyncpg
   ```
2. Update `.env` or container environment:
   ```env
   DATABASE_URL=postgresql+asyncpg://user:password@host:5432/portfolio_db
   ```
FastAPI and SQLAlchemy will automatically create tables and seed the database on first boot.
