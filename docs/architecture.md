# System Architecture & Technical Specifications

This document outlines the architecture, data flows, and technical decisions underpinning Rushikesh Kothawade's AI Engineer Portfolio.

---

## 1. High-Level Architecture Topology

```mermaid
flowchart TD
    Client["Client Browser (Next.js 14)"]
    Admin["Admin User (Management Portal)"]
    
    subgraph Frontend ["Frontend Tier (Vercel Edge / Node)"]
        UI["React Server / Client Components"]
        Canvas["Interactive LangGraph Canvas"]
        ChatModal["Ask Rushikesh AI Modal"]
    end

    subgraph Backend ["Backend Tier (FastAPI Asynchronous Microservice)"]
        Router["FastAPI Application Router"]
        ProfileService["Profile & Knowledge Aggregator"]
        ChatbotService["Grounded RAG / Chatbot Engine"]
        ContactService["Inquiry Validation & Dispatcher"]
        AdminService["Content & Storage Management"]
    end

    subgraph DB ["Persistence Tier (Neon Serverless PostgreSQL)"]
        Postgres[(PostgreSQL Database)]
        VercelBlob[(Vercel Blob Storage)]
    end

    subgraph AI ["AI Inference Layer"]
        Gemini["Google Gemini API (Gemini 2.5 Flash / Flash Latest)"]
    end

    UI -->|REST /api/profile| Router
    ChatModal -->|REST /api/chat| Router
    UI -->|REST /api/contact| Router
    Admin -->|Authenticated REST /api/admin| Router

    Router --> ProfileService
    Router --> ChatbotService
    Router --> ContactService
    Router --> AdminService

    ProfileService --> Postgres
    ChatbotService --> Postgres
    ChatbotService --> Gemini
    ContactService --> Postgres
    AdminService --> Postgres
    AdminService --> VercelBlob
```

---

## 2. Core Subsystems

### 2.1 Grounded AI Portfolio Assistant (`AskRushikesh`)
The portfolio features an conversational AI assistant constrained to Rushikesh's verified career data:

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant UI as Chat Modal
    participant API as /api/chat
    participant RAG as RAG Context Retriever
    participant LLM as Google Gemini API

    Visitor->>UI: Enters question ("Tell me about BidCraft")
    UI->>API: POST { message, history }
    API->>API: Rate Limit Check
    API->>API: Off-topic / Guardrail Check
    API->>RAG: Retrieve grounded context from verified profile
    RAG-->>API: Filtered project, experience & skills context
    API->>LLM: Ingest System Instruction + Context + Query
    LLM-->>API: Streamed structured response
    API-->>UI: JSON { reply, provider, sources }
    UI->>Visitor: Render response with provider badge and sources
```

#### Guardrails & Anti-Hallucination Measures:
- System prompt strictly constrains assistant to facts present in the verified knowledge base.
- Refuses to fabricate credentials, unearned degrees, or confidential internal Deloitte client data.
- Courteously filters out general-purpose off-topic prompts.
- In-scope questions utilize Google Gemini 2.5 Flash with live grounded context. When API keys are unconfigured, a deterministic grounded fallback engine responds accurately based on pre-compiled factual profiles.
- Response includes the active provider badge (`gemini-2.5-flash (Live LLM)`).

---

## 3. Database Schema

Managed via SQLAlchemy 2.0 with asynchronous drivers (`asyncpg` for PostgreSQL on Neon, `aiosqlite` for local dev).

- **`profiles`**: Master candidate persona (headline, bio, summary, career direction, contact info, engineering links, achievements).
- **`projects`**: Featured engineering products (slug, problem, architecture, technologies, challenges, live links, screenshot URLs).
- **`skills`**: Normalized technical capability catalog categorized across GenAI, Backend, Cloud & Platforms.
- **`experiences`**: Chronological work history and internships with spotlight projects and company logos.
- **`certifications`**: Verified industry credentials and exam ranks (GATE DA 2024, GCP, AWS) with Credly URLs and badge images.
- **`contact_messages`**: Inbound recruiter inquiries with anti-bot honeypots, IP tracking, and timestamp metadata.
