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

## Option 2: Vercel + Neon

Deploy the frontend and backend as separate Vercel projects from the same repository.

### 2.1 Backend API on Vercel
1. Create a Vercel project and set its Root Directory to `backend`.
2. Let Vercel detect the FastAPI app and install dependencies from `requirements.txt`.
3. Create a Neon PostgreSQL database and set `DATABASE_URL` in the Vercel project environment variables to its connection string.
4. Set `ADMIN_SECRET_KEY` to a unique secret and `CORS_ORIGINS` to a JSON array containing the frontend's production URL.
5. Create a **public** Vercel Blob store and connect it to the backend project. The Python SDK uses Vercel's project credentials to persist admin uploads.
6. Set `GEMINI_API_KEY` in the backend project's Production environment, then deploy and verify `/api/health`. In-scope chatbot answers require this key; it must not be added to the frontend project. Configure SMTP variables separately if email notifications are needed.

### 2.2 Frontend on Vercel
1. Create another Vercel project from the same repository with Root Directory `frontend`.
2. Set `NEXT_PUBLIC_API_URL` to the backend Vercel deployment URL and deploy.
3. Test profile loading, admin edits, and file uploads. Server-side uploads are limited to 4 MB to stay below Vercel Function request size limits.

Vercel Functions have read-only filesystems. The backend therefore does not create or serve frontend asset directories in production; checked-in assets are served by Next.js and admin uploads go to Blob.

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
