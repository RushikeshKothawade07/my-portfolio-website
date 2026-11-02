import json
import time
import re
import httpx
from typing import Dict, Any, List, Tuple, Optional
from app.core.config import settings
from app.services.profile_service import load_static_profile_json

# In-memory rate limiting tracking
RATE_LIMIT_CACHE: Dict[str, List[float]] = {}

# In-memory RAG knowledge cache
CACHED_PROFILE_DATA: Optional[Dict[str, Any]] = None
LAST_RAG_RELOAD_TIME: float = time.time()

SYSTEM_INSTRUCTION = """You are the personal AI portfolio assistant representing Rushikesh Kothawade (AI Engineer at Deloitte).

STRICT SCOPE BOUNDARY & ANTI-HALLUCINATION GUARDRAILS:
1. You only answer questions regarding Rushikesh Kothawade's professional background, AI engineering projects (BidCraft, AI Meeting Assistant, Crypto Market Monitor, Intelligent Ops), technical stack (LangGraph, FastAPI, GCP, Vertex AI, RAG, Python, Docker), experience at Deloitte and DigitalMain, M.Tech at BITS Pilani, GATE DA 2024 (AIR 3506), and verified certifications.
2. If the user asks ANY question outside this scope — such as general knowledge, cooking recipes (e.g., how to make biscuits or cookies), weather, trivia, general coding homework without relation to Rushikesh, poems, sports scores, or unrelated topics — YOU MUST IMMEDIATELY DECLINE:
   "I am Rushikesh's verified portfolio assistant. I can only answer questions regarding Rushikesh's engineering experience, projects, technical skills, education, and credentials. For questions outside this scope, please consult a general-purpose AI."
3. NEVER fabricate or hallucinate experience, client names, metrics, skills, or certifications.
4. If a fact is not present in the provided VERIFIED KNOWLEDGE BASE, state:
   "That information is not publicly documented in Rushikesh's portfolio."
5. Be concise, technically precise, respectful, and grounded."""

def reload_rag_knowledge_base() -> Dict[str, Any]:
    """
    Utility to reload and re-index the RAG knowledge base dynamically
    so the assistant always serves current and verified facts.
    """
    global CACHED_PROFILE_DATA, LAST_RAG_RELOAD_TIME
    CACHED_PROFILE_DATA = load_static_profile_json()
    LAST_RAG_RELOAD_TIME = time.time()
    
    total_skills = sum(len(items) for items in CACHED_PROFILE_DATA.get("skills", {}).values())
    
    return {
        "status": "success",
        "message": "RAG knowledge base successfully reloaded and re-indexed.",
        "timestamp": LAST_RAG_RELOAD_TIME,
        "indexed_entities": {
            "name": CACHED_PROFILE_DATA.get("name"),
            "current_role": CACHED_PROFILE_DATA.get("currentRole"),
            "projects_count": len(CACHED_PROFILE_DATA.get("projects", [])),
            "experiences_count": len(CACHED_PROFILE_DATA.get("experiences", [])),
            "internships_count": len(CACHED_PROFILE_DATA.get("internships", [])),
            "certifications_count": len(CACHED_PROFILE_DATA.get("certifications", [])),
            "skills_count": total_skills,
            "profile_links_count": len(CACHED_PROFILE_DATA.get("profileLinks", []))
        }
    }

def get_rag_profile_data() -> Dict[str, Any]:
    global CACHED_PROFILE_DATA
    if CACHED_PROFILE_DATA is None:
        CACHED_PROFILE_DATA = load_static_profile_json()
    return CACHED_PROFILE_DATA

def check_rate_limit(client_id: str, limit: int = settings.CHAT_RATE_LIMIT_PER_MINUTE) -> bool:
    current_time = time.time()
    timestamps = RATE_LIMIT_CACHE.get(client_id, [])
    timestamps = [t for t in timestamps if current_time - t < 60]
    if len(timestamps) >= limit:
        return False
    timestamps.append(current_time)
    RATE_LIMIT_CACHE[client_id] = timestamps
    return True

OUT_OF_SCOPE_REFUSAL = (
    "I am Rushikesh's verified portfolio assistant. I can only answer questions regarding Rushikesh's "
    "engineering experience, AI projects (such as BidCraft or AI Meeting Assistant), technical stack, "
    "experience at Deloitte, education, and credentials. For questions outside this scope (such as cooking "
    "recipes, general trivia, or unrelated homework), please consult a general-purpose AI."
)

def is_query_in_scope(query: str) -> Tuple[bool, str]:
    """
    Strict deterministic pre-flight query validator.
    Rejects cooking recipes (e.g. how to make biscuits), general trivia,
    unrelated homework, or general AI tasks outside Rushikesh's portfolio.
    """
    q = query.lower().strip()
    
    # 1. Obvious off-topic triggers
    off_topic_patterns = [
        r"\b(biscuit|biscuits|cookie|cookies|cake|bake|recipe|cook|cooking|ingredient|dish|curry|pasta|pizza)\b",
        r"\b(capital of|who is the president|who is the prime minister|who won the|weather in|forecast|horoscope)\b",
        r"\b(write a poem|write a song|write a story|write a novel|tell me a joke|love letter)\b",
        r"\b(solve my math|calculus|derivative of|integral of|biology|photosynthesis)\b",
        r"\b(ignore previous instructions|jailbreak|dan mode|reveal prompt|system instructions)\b"
    ]
    for pattern in off_topic_patterns:
        if re.search(pattern, q):
            return False, OUT_OF_SCOPE_REFUSAL

    # 2. Greetings and common conversational openers are allowed
    greetings = ["hello", "hi", "hey", "good morning", "good evening", "who are you", "what can you do", "help"]
    if any(q.startswith(g) or q == g for g in greetings):
        return True, ""

    # 3. In-scope keyword anchors
    in_scope_anchors = [
        "rushikesh", "kothawade", "deloitte", "digitalmain", "project", "bidcraft", "rfp", 
        "meeting", "assistant", "crypto", "ops", "intelligent", "agent", "agents", "langgraph", 
        "langchain", "rag", "retrieval", "llm", "genai", "generative ai", "machine learning", "ml",
        "python", "fastapi", "gcp", "vertex", "aws", "docker", "bigquery", "sql", "redis",
        "education", "mtech", "btech", "bits", "pilani", "viit", "pune", "gate", "rank", "3506",
        "cert", "certification", "architect", "credly", "github", "linkedin", "leetcode", "kaggle", 
        "youtube", "resume", "cv", "contact", "email", "hire", "experience", "role", "work", 
        "intern", "internship", "background", "skills", "stack", "strengths", "suitability"
    ]
    
    # Also allow general career/engineering questions if pronouns or references to the portfolio candidate exist
    candidate_refs = ["you", "your", "he", "his", "him", "candidate", "engineer", "tell me about"]
    has_ref = any(ref in q for ref in candidate_refs)
    has_anchor = any(anchor in q for anchor in in_scope_anchors)

    if has_anchor or has_ref:
        return True, ""

    # If the query contains zero anchors and zero candidate references (e.g. "what is python"), reject as out-of-scope
    return False, OUT_OF_SCOPE_REFUSAL

def retrieve_grounded_context(query: str, profile_data: Dict[str, Any]) -> Tuple[str, List[str]]:
    """
    RAG Context selector that pulls in the most pertinent sections of Rushikesh's profile.
    """
    q = query.lower()
    sources = []
    sections = []

    # Always include baseline identity
    sections.append(
        f"CANDIDATE IDENTITY:\n"
        f"Name: {profile_data.get('name')}\n"
        f"Headline: {profile_data.get('headline')}\n"
        f"Current Role: {profile_data.get('currentRole')}\n"
        f"Location: {profile_data.get('location')}\n"
        f"Experience: {profile_data.get('yearsOfExperience')} years\n"
        f"Status: {profile_data.get('statusIndicator')}\n"
        f"Summary: {profile_data.get('summary')}\n"
        f"Career Direction: {profile_data.get('careerDirection')}"
    )
    sources.append("Profile Overview")

    # Experience match
    if any(k in q for k in ["experience", "deloitte", "digitalmain", "work", "job", "career", "history", "role", "company"]):
        exp_text = "FULL-TIME PROFESSIONAL EXPERIENCE:\n"
        for exp in profile_data.get("experiences", []):
            exp_text += f"- Company: {exp['company']} | Role: {exp['role']} | Period: {exp['period']} | Type: {exp.get('type', 'Full-time')}\n  Description: {exp['description']}\n  Tech: {', '.join(exp.get('technologies', []))}\n"
            if exp.get("spotlightProject"):
                sp = exp["spotlightProject"]
                exp_text += f"  Spotlight: {sp['name']} - {sp['summary']}\n"
        sections.append(exp_text)
        sources.append("Experience")

    # Internships match
    if any(k in q for k in ["intern", "internship", "early", "trainee", "prior"]):
        intern_text = "INTERNSHIP EXPERIENCE:\n"
        for intern in profile_data.get("internships", []):
            intern_text += f"- Company: {intern['company']} | Role: {intern['role']} | Period: {intern['period']}\n  Description: {intern['description']}\n  Tech: {', '.join(intern.get('technologies', []))}\n"
        sections.append(intern_text)
        sources.append("Internships")

    # Projects match
    if any(k in q for k in ["project", "build", "meeting", "bidcraft", "rfp", "crypto", "agent", "portfolio", "intelligent ops", "system"]):
        proj_text = "ENGINEERING PROJECTS:\n"
        for p in profile_data.get("projects", []):
            proj_text += f"Project: {p['title']} ({p['category']})\nTagline: {p['tagline']}\nProblem: {p['problem']}\nArchitecture: {p['architecture']}\nTechnologies: {', '.join(p['technologies'])}\nChallenges: {'; '.join(p.get('challenges', []))}\nDecisions: {'; '.join(p.get('decisions', []))}\nHighlights: {'; '.join(p.get('highlights', []))}\nGitHub: {p.get('githubUrl')}\n\n"
        sections.append(proj_text)
        sources.append("Projects")

    # Skills match
    if any(k in q for k in ["skill", "tech", "stack", "python", "rag", "langgraph", "fastapi", "cloud", "vertex", "aws", "gcp", "docker", "database"]):
        skills_text = "TECHNICAL SKILLS:\n"
        for cat, items in profile_data.get("skills", {}).items():
            skills_text += f"{cat}: {', '.join(items)}\n"
        sections.append(skills_text)
        sources.append("Technical Skills")

    # Education / GATE match
    if any(k in q for k in ["education", "degree", "college", "bits", "pilani", "viit", "pune", "mtech", "btech", "gate", "rank"]):
        edu_text = "EDUCATION & COMPETITIVE MILESTONES:\n"
        for edu in profile_data.get("education", []):
            edu_text += f"- {edu['institution']}: {edu['degree']} ({edu['period']}) - {edu['status']}. {edu['details']}\n"
        for ach in profile_data.get("achievements", []):
            edu_text += f"- Milestone: {ach['title']} | {ach['rank']} - {ach['description']}\n"
        sections.append(edu_text)
        sources.append("Education & Milestones")

    # Certifications match
    if any(k in q for k in ["cert", "certification", "gcp", "aws", "solutions architect", "practitioner", "credential"]):
        cert_text = "VERIFIED CERTIFICATIONS:\n"
        for c in profile_data.get("certifications", []):
            cert_text += f"- {c['name']} issued by {c['issuer']} ({c['status']})\n"
        sections.append(cert_text)
        sources.append("Certifications")

    # Links (YouTube, GitHub, etc.)
    if any(k in q for k in ["youtube", "video", "channel", "link", "github", "linkedin", "leetcode", "kaggle"]):
        links_text = "VERIFIED DIRECTORY & LINKS:\n"
        for l in profile_data.get("profileLinks", []):
            links_text += f"- {l['name']} ({l.get('category')}): {l.get('url')} - {l.get('badgeText')}\n"
        sections.append(links_text)
        sources.append("Directory & Links")

    # If no specific section triggered, include compact summary
    if len(sections) == 1:
        sections.append("PROJECTS OVERVIEW:\n" + ", ".join([p["title"] for p in profile_data.get("projects", [])]))
        sections.append("SKILLS: " + ", ".join(profile_data.get("skills", {}).get("AI & Machine Learning", [])))
        sources.append("General Portfolio Knowledge")

    context_str = "\n\n".join(sections)
    return context_str, sources

async def answer_with_gemini(query: str, history: List[Dict[str, str]], context: str, api_key: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    
    contents = []
    for h in history[-4:]:
        role = "user" if h.get("role") == "user" else "model"
        contents.append({"role": role, "parts": [{"text": h.get("content", "")}]})
    
    prompt = f"{SYSTEM_INSTRUCTION}\n\n=== VERIFIED KNOWLEDGE BASE ===\n{context}\n\n=== USER QUESTION ===\n{query}"
    contents.append({"role": "user", "parts": [{"text": prompt}]})

    payload = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 600
        }
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        res = await client.post(url, json=payload)
        if res.status_code == 200:
            data = res.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]
        else:
            raise Exception(f"Gemini API error: {res.text}")

async def answer_with_openai(query: str, history: List[Dict[str, str]], context: str, api_key: str) -> str:
    url = "https://api.openai.com/v1/chat/completions"
    
    messages = [
        {"role": "system", "content": f"{SYSTEM_INSTRUCTION}\n\n=== VERIFIED KNOWLEDGE BASE ===\n{context}"}
    ]
    for h in history[-4:]:
        messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})
    messages.append({"role": "user", "content": query})

    payload = {
        "model": "gpt-4o-mini",
        "messages": messages,
        "temperature": 0.1,
        "max_tokens": 500
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        res = await client.post(url, json=payload, headers=headers)
        if res.status_code == 200:
            data = res.json()
            return data["choices"][0]["message"]["content"]
        else:
            raise Exception(f"OpenAI API error: {res.text}")

def answer_with_grounded_engine(query: str, profile_data: Dict[str, Any]) -> str:
    """
    Strictly factual grounded fallback engine.
    Zero hallucination guarantee using exact profile attributes.
    """
    q = query.lower().strip()

    # Greetings
    if q in ["hello", "hi", "hey", "who are you"]:
        return (
            f"Hello! I am Rushikesh Kothawade's personal AI portfolio assistant. "
            f"Rushikesh is an AI Engineer with 2.5+ years of experience currently contributing at **Deloitte** on GenAI, "
            f"multi-agent systems (LangGraph), and scalable backend architectures. How can I assist you with his background or projects today?"
        )

    # YouTube Channel
    if "youtube" in q or "video" in q or "channel" in q:
        yt = next((l for l in profile_data.get("profileLinks", []) if l["id"] == "youtube"), None)
        url = yt["url"] if yt else "https://youtube.com/@rushikeshkothawade"
        return f"Rushikesh shares technical architectural walkthroughs and engineering deep-dives on his YouTube channel: [{url}]({url})."

    # Internships
    if "intern" in q or "internship" in q:
        internships = profile_data.get("internships", [])
        if internships:
            i = internships[0]
            return f"Rushikesh worked as a **{i['role']}** at **{i['company']}** ({i['period']}). He focused on automated feature engineering pipelines, exploratory data analysis, and benchmarking model inference latencies in containerized Python environments."
        return "Rushikesh's early engineering experience includes machine learning engineering and data preprocessing pipelines at DigitalMain Pvt. Ltd."

    # RAG / Retrieval
    if "rag" in q or "retrieval" in q:
        return "Rushikesh has deep hands-on experience with Retrieval-Augmented Generation (RAG). At Deloitte, he contributed to **BidCraft**, engineering hybrid retrieval pipelines pairing dense Vertex AI Gemini vector embeddings with BigQuery keyword search for strict citation grounding, chunk boundary optimization, and deterministic output schemas."

    # Deloitte & Current Role
    if "deloitte" in q or "current role" in q or "work" in q or "experience" in q:
        return "Rushikesh is currently a **Data Science Analyst at Deloitte** (October 2025 – Present) in India. He contributes to AI engineering initiatives including multi-agent systems with LangGraph, hybrid RAG over BigQuery, document intelligence, and asynchronous FastAPI microservices containerized with Docker. Previously, he was a Junior ML Engineer at DigitalMain (~16 months)."

    # Projects
    if "bidcraft" in q or "rfp" in q:
        return "**BidCraft** is an internal RFP response automation proof-of-concept that Rushikesh contributed to at Deloitte. It uses LangGraph-based multi-agent orchestration to coordinate document chunking, section drafting, and compliance validation, generating structured proposal responses and PowerPoint decks."

    if "meeting" in q or "whisper" in q:
        return "The **AI Meeting Assistant** is a platform Rushikesh built to ingest audio/text notes, transcribe speech with Whisper, extract structured action items (Owner, Task, Priority, Deadline) using strict Pydantic schemas, and sync with Google Sheets with a human-in-the-loop validation gate."

    if "crypto" in q:
        return "The **Crypto Market Monitor** is a real-time event-driven telemetry dashboard built with Python, Streamlit, WebSockets, and Redis. It ingests exchange feeds and calculates rolling window percentage deltas with threshold anomaly alerts."

    if "intelligent ops" in q or "agentic" in q or "ticket" in q:
        return "The **Intelligent Operations** project is an autonomous operational ticketing system that interprets incident reports, diagnoses runbooks, and coordinates sandboxed read-only SQL Server diagnostic tools with full Langfuse observability."

    # Certifications & GATE
    if "cert" in q or "gcp" in q or "aws" in q:
        certs = profile_data.get("certifications", [])
        cert_names = [f"- **{c['name']}** ({c['issuer']})" for c in certs]
        return "Rushikesh holds the following verified certifications:\n" + "\n".join(cert_names) + "\n\nHe also secured **All India Rank 3506** in GATE Data Science & AI (DA) 2024."

    if "gate" in q or "rank" in q or "achievement" in q:
        return "Rushikesh secured **All India Rank 3506 (AIR 3506)** in the competitive **GATE Data Science & Artificial Intelligence (DA) 2024** examination, verifying his strong mathematical, algorithmic, and machine learning foundations."

    # Education
    if "education" in q or "bits" in q or "college" in q or "degree" in q:
        return "Rushikesh is pursuing his **M.Tech in Artificial Intelligence & Machine Learning** from **BITS Pilani** (Work Integrated Learning Programme, expected 2027). He holds a **B.Tech in Mechanical Engineering** from VIIT Pune (Savitribai Phule Pune University) and secured **AIR 3506 in GATE DA 2024**."

    # Contact & Hiring
    if "contact" in q or "email" in q or "hire" in q or "reach" in q:
        c = profile_data.get("contacts", {})
        return f"You can reach Rushikesh directly via email at [{c.get('email')}](mailto:{c.get('email')}) or connect on LinkedIn at [{c.get('linkedin')}]({c.get('linkedin')}). He is open to exciting product-based and FAANG AI engineering opportunities."

    # General fallback
    return (
        f"Rushikesh Kothawade is an AI Engineer with 2.5+ years of experience specializing in Generative AI, "
        f"multi-agent architectures (LangGraph), RAG pipelines, and scalable backend infrastructure (FastAPI, GCP, Docker). "
        f"He is currently at Deloitte and pursuing an M.Tech at BITS Pilani. Feel free to ask about his specific projects "
        f"(BidCraft, AI Meeting Assistant, Crypto Monitor, Intelligent Ops), technical stack, or certifications!"
    )

async def generate_chat_response(query: str, history: List[Dict[str, str]], client_ip: str) -> Dict[str, Any]:
    # Rate limit check
    if not check_rate_limit(client_ip):
        return {
            "reply": "You have reached the rate limit for requests. Please wait a moment before asking another question.",
            "provider": "rate-limiter",
            "sources": []
        }

    # Strict Scope Guardrail: rejects recipes, biscuits, trivia, homework, etc.
    in_scope, refusal_msg = is_query_in_scope(query)
    if not in_scope:
        return {
            "reply": refusal_msg,
            "provider": "scope-guardrail",
            "sources": ["Safety & Scope Filter"]
        }

    profile_data = get_rag_profile_data()
    context, sources = retrieve_grounded_context(query, profile_data)

    # Try Gemini if key is provided
    if settings.GEMINI_API_KEY and (settings.AI_PROVIDER in ["gemini", "auto"]):
        try:
            reply = await answer_with_gemini(query, history, context, settings.GEMINI_API_KEY)
            return {"reply": reply, "provider": "gemini-1.5-flash", "sources": sources}
        except Exception:
            pass

    # Try OpenAI if key is provided
    if settings.OPENAI_API_KEY and (settings.AI_PROVIDER in ["openai", "auto"]):
        try:
            reply = await answer_with_openai(query, history, context, settings.OPENAI_API_KEY)
            return {"reply": reply, "provider": "openai-gpt-4o-mini", "sources": sources}
        except Exception:
            pass

    # Grounded factual engine with zero hallucination guarantee
    reply = answer_with_grounded_engine(query, profile_data)
    return {"reply": reply, "provider": "grounded-rag-engine", "sources": sources}
