# Local Setup Guide

This guide walks you through running the complete Rushikesh Kothawade AI Engineer portfolio on your local workstation.

---

## Prerequisites

- **Node.js**: `v18.0.0` or higher (`v20+` recommended)
- **npm**: `v9.0.0+`
- **Python**: `3.10` or higher (`3.11` / `3.12` / `3.14` supported)
- **Git**

---

## 1. Clone & Directory Setup

```bash
cd d:/portfolio
```

The workspace contains two primary application directories:
- `backend/`: FastAPI REST API and RAG engine
- `frontend/`: Next.js 14 App Router client

---

## 2. Backend Setup (Python FastAPI)

### 2.1 Activate Virtual Environment

**On Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**On macOS / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

### 2.2 Install Dependencies

```bash
pip install -r requirements.txt
```

### 2.3 Environment Configuration

Copy `.env.example` to `.env` in `backend/`, then set a unique admin key:
```env
ENVIRONMENT=development
DATABASE_URL=sqlite+aiosqlite:///./portfolio.db

ADMIN_SECRET_KEY=replace-with-your-own-long-random-secret
```
The other optional settings and API keys are documented in `.env.example`. Never commit `.env` or use the placeholder in production.

### 2.4 Run Backend Unit & Integration Tests

```bash
pytest
```
*Expected: 8 passed in < 1s.*

### 2.5 Start Backend Server

```bash
uvicorn app.main:app --reload --port 8000
```
- API is running at: `http://localhost:8000`
- Interactive OpenAPI Docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/health`

---

## 3. Frontend Setup (Next.js 14)

Open a second terminal window:

```bash
cd frontend
npm install
```

### 3.1 Start Development Server

```bash
npm run dev
```

- Web application is running at: `http://localhost:3000`
- Admin Management Portal: `http://localhost:3000/admin`
  *(Use the `ADMIN_SECRET_KEY` configured in `backend/.env`.)*

### 3.2 Production Build Verification

To verify production bundle compilation:
```bash
npm run build
npm start
```

---

## 4. Testing End-to-End Functionality

1. **Visit Portfolio**: Open `http://localhost:3000`
2. **Interactive Canvas**: Move your mouse over the abstract agent topology in the Hero section.
3. **Command Palette**: Press `Cmd + K` (or `Ctrl + K`) on your keyboard to navigate anywhere.
4. **AI Assistant**: Click **Ask Rushikesh AI** in the bottom-right corner and test questions such as *"Tell me about BidCraft"* or *"What is his experience with RAG?"*.
5. **Admin Portal**: Open `http://localhost:3000/admin`, log in with the `ADMIN_SECRET_KEY` configured in `backend/.env`, and add a new skill (e.g., `DeepSeek R1`). Return to the home page to see it appear live under **Stack**!
6. **Contact Form**: Scroll to **Get in Touch**, submit a test message, and check the admin portal inbox to verify persistence.
