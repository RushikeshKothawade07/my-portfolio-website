# Rushikesh Kothawade — AI Engineer Portfolio

A complete, production-quality personal portfolio application engineered for an aspiring FAANG-level AI Engineer.

Built with an editorial visual identity, an interactive system architecture canvas, a grounded RAG AI chatbot, dedicated project case studies, and a real-time management portal.

---

## ⚡ Key Highlights

- **Design Philosophy**: Minimal, dark-first editorial layout inspired by Linear, Stripe, and Apple. No generic templates, no progress bars, no excessive gradients.
- **Asymmetric Hero Section**: Headline composition paired with an interactive HTML5 canvas simulating an active multi-agent system topology (`LangGraph`, `Vertex AI`, `BigQuery`, `FastAPI`).
- **Grounded AI Assistant ("Ask Rushikesh")**: Floating AI chatbot backed by a verified profile knowledge base and strict anti-hallucination guardrails. Supports Google Gemini 1.5, OpenAI GPT-4o-mini, and a deterministic local fallback.
- **Product-Grade Project Showcase**: Deep architecture breakdowns for:
  - **AI Meeting Assistant**: Whisper transcription + Pydantic action item extraction + Google Sheets sync.
  - **BidCraft (Deloitte PoC)**: Multi-agent RFP response automation with LangGraph, BigQuery hybrid search, and PowerPoint generation.
  - **Crypto Market Monitor**: Real-time websocket telemetry and volatility anomaly detection engine.
  - **Intelligent Operations**: Autonomous operational ticketing assistant with sandboxed SQL tools and Langfuse observability.
- **Simple Management Portal (`/admin`)**: Clean, password-protected UI to add new skills, publish projects, update profile metadata, and view visitor contact inquiries live!
- **Command Palette (`Cmd + K`)**: Keyboard-first modal for navigation and rapid actions.
- **Production Monorepo**: Next.js 14 App Router + TypeScript + Tailwind CSS on the frontend; FastAPI + SQLAlchemy (async SQLite/Postgres) on the backend.

---

## 🏗️ Repository Structure

```
portfolio/
├── frontend/                     # Next.js 14 App Router Application
│   ├── app/
│   │   ├── page.tsx              # Main editorial portfolio page
│   │   ├── layout.tsx            # Metadata, scroll progress, cursor
│   │   ├── globals.css           # Custom theme tokens & typography
│   │   ├── projects/[slug]/      # In-depth architectural case studies
│   │   ├── admin/                # Live management portal (add skills/projects)
│   │   ├── sitemap.ts            # Dynamic search engine sitemap
│   │   └── robots.ts             # Robots.txt configuration
│   ├── components/
│   │   ├── layout/               # Navbar, Footer, ThemeToggle, CommandPalette
│   │   ├── hero/                 # Hero text & SystemNetworkCanvas
│   │   ├── about/                # Narrative & "What I believe in"
│   │   ├── experience/           # Editorial timeline (Deloitte & DigitalMain)
│   │   ├── projects/             # Product showcase cards
│   │   ├── skills/               # Typography clusters grouped by domain
│   │   ├── education/            # BITS Pilani M.Tech, VIIT Pune & GATE AIR 3506
│   │   ├── certifications/       # GCP & AWS verified credentials
│   │   ├── interests/            # Currently Exploring research topics
│   │   ├── contact/              # Working form with honeypot spam protection
│   │   └── chatbot/              # "Ask Rushikesh" grounded AI assistant
│   ├── data/initialProfile.ts    # Typed baseline profile knowledge
│   └── lib/                      # API client, types & constants
│
├── backend/                      # Python FastAPI Application
│   ├── app/
│   │   ├── api/                  # Profile, Chat, Contact, Admin, Health routes
│   │   ├── core/                 # Config & async database session maker
│   │   ├── models/               # SQLAlchemy models (SQLite/PostgreSQL)
│   │   ├── schemas/              # Pydantic validation schemas
│   │   ├── services/             # Chatbot RAG, Profile & Contact services
│   │   ├── knowledge_base/       # profile.json source of truth
│   │   └── main.py               # FastAPI application lifecycle & auto-seeder
│   ├── tests/                    # Pytest test suite (all tests passing)
│   ├── requirements.txt          # Python dependencies
│   └── .env.example              # Environment variables template
│
├── docs/                         # Architecture, Setup & Deployment manuals
│   ├── architecture.md
│   ├── setup.md
│   └── deployment.md
│
├── docker-compose.yml            # Multi-container container orchestration
└── README.md
```

---

## 🚀 Quickstart

### 1. Start the FastAPI Backend
Copy `backend/.env.example` to `backend/.env` and set a unique `ADMIN_SECRET_KEY`.

```bash
cd backend

# Create & activate dedicated virtual environment:
python -m venv portfolio-venv

# On Windows (PowerShell):
.\portfolio-venv\Scripts\Activate.ps1
# On macOS/Linux:
# source portfolio-venv/bin/activate

pip install -r requirements.txt
pytest
uvicorn app.main:app --reload --port 8000
```
*API running at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.*

### 2. Start the Next.js Frontend
```bash
# In a new terminal:
cd frontend
npm install
npm run dev
```
*Portfolio accessible at `http://localhost:3000`.*
*Admin Management Portal at `http://localhost:3000/admin` (use the `ADMIN_SECRET_KEY` from `backend/.env`).*

### 3. Deploying to Vercel & Production

#### A. Frontend to Vercel:
1. Push this repository to GitHub (`git push -u origin main`).
2. Go to [Vercel](https://vercel.com) and click **"Add New Project"** -> import your GitHub repository.
3. In the project setup screen:
   - **Root Directory**: Select `frontend`.
   - **Framework Preset**: Next.js (auto-detected).
   - **Environment Variables**: Add `NEXT_PUBLIC_API_URL` pointing to your deployed backend (e.g. `https://your-api.vercel.app`).
4. Click **Deploy**. Vercel will build and host your portfolio with instant worldwide CDN caching.

#### B. Backend to Vercel:
1. Create a second Vercel project from the same GitHub repository.
2. Set **Root Directory**: `backend`; Vercel detects the FastAPI app and dependencies from `requirements.txt`.
3. Add `DATABASE_URL` with your Neon PostgreSQL connection string and `ADMIN_SECRET_KEY` with a unique, long secret.
4. Create and connect a **public** Vercel Blob store to this backend project for admin uploads.
5. Set `CORS_ORIGINS` to a JSON array containing your frontend's Vercel URL.
6. Add optional AI/email settings if you use those features.

### 4. Docker Deployment
Copy `backend/.env.example` to `backend/.env` and set a unique `ADMIN_SECRET_KEY` before starting Compose.

```bash
docker compose up -d --build
```

---

## 🔒 Security & Grounding

- **No API Key Leaks**: All AI calls occur strictly server-side through FastAPI.
- **Anti-Hallucination**: The AI assistant uses strict grounding prompt constraints and responds with verified facts only.
- **Spam Protection**: The contact form implements hidden honeypot validation to reject bots silently.
- **Safe Admin Portal**: All state mutation endpoints require the `x-admin-key` header.
