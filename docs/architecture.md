# System Architecture: Rushikesh Kothawade AI Engineering Portfolio

## 1. Architectural Overview

This application is engineered as a modern, decoupled monorepo composed of a high-performance **Next.js 14 App Router** frontend and an asynchronous **Python FastAPI** backend powered by a grounded RAG knowledge engine and SQLite/PostgreSQL storage.

```mermaid
flowchart TD
    subgraph Client ["Client Browser"]
        UI["Next.js 14 Frontend\n(Dark/Light, Canvas, Command Palette)"]
        ChatUI["Ask Rushikesh AI Modal"]
        AdminUI["Management Portal (/admin)"]
    end

    subgraph Backend ["FastAPI Microservice (Port 8000)"]
        Router["FastAPI Router Engine"]
        ProfileService["Profile & Knowledge Service"]
        ChatbotService["Grounded RAG Chatbot Service"]
        ContactService["Spam-Guarded Contact Service"]
        AdminService["Admin CRUD Controller"]
    end

    subgraph Data ["Data & Knowledge Tier"]
        DB[("SQLite / PostgreSQL\n(Async SQLAlchemy)")]
        KB["Structured Knowledge Base\n(profile.json)"]
    end

    subgraph AI ["AI Inference Layer"]
        Gemini["Google Vertex AI / Gemini 1.5"]
        OpenAI["OpenAI GPT-4o-mini"]
        LocalEngine["Deterministic Grounded RAG Engine"]
    end

    UI -->|REST /api/profile| Router
    ChatUI -->|POST /api/chat| Router
    AdminUI -->|REST /api/admin/*| Router
    Router --> ProfileService
    Router --> ChatbotService
    Router --> ContactService
    Router --> AdminService

    ProfileService --> DB
    ProfileService --> KB
    ChatbotService --> KB
    ChatbotService --> Gemini
    ChatbotService --> OpenAI
    ChatbotService --> LocalEngine
    ContactService --> DB
    AdminService --> DB
```

---

## 2. Frontend Engineering (`frontend/`)

### 2.1 Design System & Typography
- **Dark Mode Default Palette**:
  - Background: `#101110`
  - Secondary / Card Surface: `#181A18`, `#141614`
  - Primary Typography: `#F2F2EC`
  - Secondary Typography: `#999E97`
  - Accent: `#B8F36B` (neon lime)
  - Borders: `#292D28`
- **Light Theme**:
  - Background: `#F7F7F2`
  - Text: `#171917`
  - Accent: `#729E3C`
- **Typography**: Clean sans-serif pairings with monospace technical metadata (`JetBrains Mono` / `Geist Mono`).

### 2.2 Hero Topology Canvas (`SystemNetworkCanvas.tsx`)
Rather than relying on generic AI illustrations or avatar photos, the Hero features an interactive HTML5 Canvas simulating an active agentic workflow topology:
- Visualizes orchestrators (`LangGraph`), vector stores (`BigQuery`), inference engines (`Vertex AI Gemini`), microservices (`FastAPI`), and telemetry (`Langfuse`).
- Particles traverse directed edges indicating live packet transport.
- Gentle physics response to cursor movements while remaining restrained and performant.

### 2.3 Command Palette (`Cmd + K`)
Keyboard-driven navigation inspired by Linear and Raycast. Allows visitors and hiring managers to instantly jump to specific sections, launch the AI assistant, or download Rushikesh's curriculum vitae.

---

## 3. Backend Architecture (`backend/`)

### 3.1 FastAPI + Async SQLAlchemy
- Modular routers separated cleanly:
  - `app/api/routes_profile.py`: Profile, projects, experience, skills, certifications, and education.
  - `app/api/routes_chat.py`: Grounded AI chatbot endpoint.
  - `app/api/routes_contact.py`: Validated contact form submission.
  - `app/api/routes_admin.py`: Secure CRUD endpoints for projects, skills, certifications, and message reviews.
  - `app/api/routes_health.py`: Liveness check.

### 3.2 Database Engine & Auto-Seeding
- Default engine uses asynchronous SQLite via `aiosqlite` (`sqlite+aiosqlite:///./portfolio.db`), allowing out-of-the-box local and container execution without requiring an external PostgreSQL instance running.
- Easily switchable to enterprise PostgreSQL via `DATABASE_URL=postgresql+asyncpg://...`.
- On startup lifespan, if tables are empty, the backend automatically seeds all verified profile details from `profile.json`.

---

## 4. Grounded Chatbot Architecture ("Ask Rushikesh")

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant UI as Chat Modal
    participant API as /api/chat
    participant RAG as RAG Context Retriever
    participant LLM as AI Provider (Gemini/OpenAI/Grounded)

    Visitor->>UI: Enters question ("Tell me about BidCraft")
    UI->>API: POST { message, history }
    API->>API: Rate Limit Check (20 req/min)
    API->>API: Off-topic / Guardrail Check
    API->>RAG: Retrieve grounded context from verified profile
    RAG-->>API: Filtered project, experience & skills context
    API->>LLM: System instructions + Grounded Context + User Query
    LLM-->>API: Grounded factual response
    API-->>UI: Response with provider & sources metadata
    UI-->>Visitor: Rendered Markdown message with source tags
```

### 4.1 Strict Guardrails & Anti-Hallucination
- System prompt strictly constrains assistant to facts present in the verified knowledge base.
- Refuses to fabricate credentials, unearned degrees, or confidential internal Deloitte client data.
- Courteously filters out general-purpose off-topic prompts.
- When external API keys (`GEMINI_API_KEY` / `OPENAI_API_KEY`) are not set, a semantic grounded fallback engine responds accurately based on pre-compiled factual profiles.

---

## 5. Admin Management Portal (`/admin`)

The user requested a simple UI to add skills, projects, and metadata that reflect immediately on the live website:
- Protected via secret key authentication (`x-admin-key`).
- **Skills**: Add or remove skills within engineering domains.
- **Projects**: Publish new engineering products with title, tagline, architecture, problem statement, and technology tags.
- **Profile**: Dynamically update status indicator, headline, and bio.
- **Inbox**: View messages sent through the contact form with email and timestamp.
