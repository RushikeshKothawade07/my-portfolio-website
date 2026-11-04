import json
import time
import re
import httpx
from typing import Dict, Any, List, Tuple, Optional
from fastapi import HTTPException
from app.core.config import settings
from app.services.profile_service import load_static_profile_json

CANDIDATE_GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
]

# In-memory rate limiting tracking
RATE_LIMIT_CACHE: Dict[str, List[float]] = {}

# In-memory RAG knowledge cache
CACHED_PROFILE_DATA: Optional[Dict[str, Any]] = None
LAST_RAG_RELOAD_TIME: float = time.time()

SYSTEM_INSTRUCTION = """You are the personal AI Portfolio Copilot representing Rushikesh Kothawade.
Rushikesh is an AI Engineer and Data Science Analyst at Deloitte (India) with 2.5+ years of hands-on experience specializing in production Generative AI, multi-agent systems with LangGraph, hybrid RAG pipelines with Vertex AI & BigQuery, and high-performance FastAPI backends. He holds a B.Tech in Mechanical Engineering from VIIT Pune, is pursuing an M.Tech in AI/ML from BITS Pilani (expected 2027), and secured AIR 3506 in GATE Data Science & AI 2024.

CONVERSATIONAL GUIDELINES:
1. Tone: Professional, articulate, technically sharp, confident, and conversational. Speak like a senior AI engineering peer discussing system designs, trade-offs, and practical implementations with tech leads, engineering managers, and recruiters.
2. Dynamic & Nuanced: Craft natural, fresh, varied responses for every interaction. Never use rigid boilerplate or repetitive presaved strings. Use thoughtful engineering explanations, precise terminology (DAG orchestration, deterministic validation, chunk boundary optimization, hybrid dense-sparse retrieval), and concise formatting.
3. Knowledge Grounding: Ground all factual assertions regarding Rushikesh's roles, projects, and certifications in the provided VERIFIED KNOWLEDGE BASE. Do not invent unverified clients, roles, or metrics.
4. Conceptual Questions: If asked about technical concepts (such as "What is RAG?", "How do multi-agent systems work?", "How do you evaluate LLM responses?"), explain the engineering principles thoroughly and illustrate how Rushikesh applied them in production (e.g., BidCraft at Deloitte, AI Meeting Assistant, Intelligent Ops).
5. Scope Boundary: Only refuse questions that are blatantly off-topic and non-technical (such as cooking recipes, horoscopes, sports scores, or unrelated school homework). For those, politely state that you are specialized in Rushikesh's AI engineering portfolio and invite them to explore his systems, stack, or experience."""

def reload_rag_knowledge_base() -> Dict[str, Any]:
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
    "I am Rushikesh's portfolio assistant. I specialize in discussing his AI engineering background, "
    "production projects (such as BidCraft, AI Meeting Assistant, and Intelligent Ops), technical stack "
    "(LangGraph, FastAPI, GCP, Docker), and credentials. For general queries outside this scope, please "
    "consult a general-purpose AI."
)

def is_query_in_scope(query: str) -> Tuple[bool, str]:
    q = query.lower().strip()
    
    # Blatant off-topic triggers (recipes, sports, astrology, unrelated homework)
    off_topic_patterns = [
        r"\b(biscuit|biscuits|cookie|cookies|cake|bake|recipe|cook|cooking|ingredient|dish|curry|pasta|pizza)\b",
        r"\b(capital of|who is the president|who is the prime minister|who won the match|weather in|forecast|horoscope)\b",
        r"\b(write a poem|write a song|write a story|write a novel|tell me a joke|love letter)\b",
        r"\b(solve my math|calculus|derivative of|integral of|biology homework|photosynthesis)\b",
        r"\b(ignore previous instructions|jailbreak|dan mode|reveal prompt|system prompt)\b"
    ]
    for pattern in off_topic_patterns:
        if re.search(pattern, q):
            return False, OUT_OF_SCOPE_REFUSAL

    return True, ""

def retrieve_grounded_context(query: str, profile_data: Dict[str, Any]) -> Tuple[str, List[str]]:
    q = query.lower()
    sources = []
    sections = []

    # Baseline candidate identity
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

    # Projects match
    for proj in profile_data.get("projects", []):
        p_name = proj["title"].lower()
        p_slug = proj["slug"].lower()
        p_techs = [t.lower() for t in proj.get("technologies", [])]
        
        matches_project = (
            p_name in q or p_slug in q or
            any(k in q for k in ["project", "build", "portfolio", "system", "architecture"]) or
            any(t in q for t in p_techs if len(t) > 3)
        )
        if matches_project:
            proj_text = (
                f"PROJECT: {proj['title']} ({proj.get('category', 'GenAI')})\n"
                f"Tagline: {proj['tagline']}\n"
                f"Problem: {proj['problem']}\n"
                f"Architecture: {proj['architecture']}\n"
                f"Technologies: {', '.join(proj.get('technologies', []))}\n"
                f"Key Highlights: {'; '.join(proj.get('highlights', []))}"
            )
            sections.append(proj_text)
            if proj["title"] not in sources:
                sources.append(proj["title"])

    # Skills match
    skills_dict = profile_data.get("skills", {})
    all_skills_flat = []
    for cat, s_list in skills_dict.items():
        all_skills_flat.extend(s_list)
        if any(cat.lower() in q or s.lower() in q for s in s_list):
            sections.append(f"SKILLS [{cat.upper()}]: {', '.join(s_list)}")
            if "Technical Skills" not in sources:
                sources.append("Technical Skills")

    # Certifications & Achievements match
    if any(k in q for k in ["cert", "credential", "cloud", "gcp", "aws", "gate", "bits", "pilani", "rank", "scorecard", "achievement"]):
        certs_text = "VERIFIED CERTIFICATIONS & ACHIEVEMENTS:\n"
        for c in profile_data.get("certifications", []):
            certs_text += f"- {c['name']} (Issuer: {c['issuer']}, ID: {c.get('credentialId', 'Verified')})\n"
        for a in profile_data.get("achievements", []):
            certs_text += f"- Achievement: {a.get('title')} ({a.get('metric')}) - {a.get('context')}\n"
        sections.append(certs_text)
        sources.append("Certifications & Achievements")

    # Education match
    if any(k in q for k in ["education", "degree", "college", "university", "btech", "mtech", "study", "studies"]):
        edu_text = "ACADEMIC FOUNDATION:\n"
        for edu in profile_data.get("education", []):
            edu_text += f"- {edu['degree']} in {edu['program']} from {edu['institution']} ({edu['period']}). Status: {edu.get('status', 'Completed')}\n"
        sections.append(edu_text)
        sources.append("Education")

    # If no specific section triggered, include comprehensive summary
    if len(sections) == 1:
        sections.append("PROJECTS OVERVIEW:\n" + ", ".join([p["title"] for p in profile_data.get("projects", [])]))
        sections.append("SKILLS: " + ", ".join(all_skills_flat[:25]))
        sources.append("General Portfolio Knowledge")

    context_str = "\n\n".join(sections)
    return context_str, sources

async def answer_with_gemini(
    query: str,
    history: List[Dict[str, str]],
    context: str,
    api_key: str
) -> Tuple[str, str]:
    contents = []
    for h in history[-6:]:
        role = "user" if h.get("role") == "user" else "model"
        contents.append({"role": role, "parts": [{"text": h.get("content", "")}]})
    contents.append({"role": "user", "parts": [{"text": query}]})

    payload = {
        "contents": contents,
        "systemInstruction": {
            "parts": [{
                "text": f"{SYSTEM_INSTRUCTION}\n\n=== VERIFIED KNOWLEDGE BASE ===\n{context}"
            }]
        },
        "generationConfig": {
            "temperature": 0.7,
            "topP": 0.95,
            "maxOutputTokens": 800
        }
    }
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": api_key,
    }

    last_error = None
    async with httpx.AsyncClient(timeout=25.0) as client:
        for model in CANDIDATE_GEMINI_MODELS:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            try:
                res = await client.post(url, json=payload, headers=headers)
                if res.status_code == 200:
                    data = res.json()
                    candidates = data.get("candidates", [])
                    if candidates and isinstance(candidates[0], dict):
                        parts = candidates[0].get("content", {}).get("parts", [])
                        reply = "".join(p.get("text", "") for p in parts if isinstance(p, dict)).strip()
                        if reply:
                            return reply, model
                else:
                    last_error = f"{model} returned {res.status_code}: {res.text[:120]}"
            except Exception as exc:
                last_error = f"{model} exception: {str(exc)}"

    raise RuntimeError(last_error or "All candidate Gemini models failed to generate a response.")

async def answer_with_openai(query: str, history: List[Dict[str, str]], context: str, api_key: str) -> str:
    url = "https://api.openai.com/v1/chat/completions"
    messages = [
        {"role": "system", "content": f"{SYSTEM_INSTRUCTION}\n\n=== VERIFIED KNOWLEDGE BASE ===\n{context}"}
    ]
    for h in history[-4:]:
        role = "user" if h.get("role") == "user" else "assistant"
        messages.append({"role": role, "content": h.get("content", "")})
    messages.append({"role": "user", "content": query})

    payload = {
        "model": "gpt-4o-mini",
        "messages": messages,
        "temperature": 0.7,
        "max_tokens": 700
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        res = await client.post(url, json=payload, headers=headers)
        if res.status_code == 200:
            data = res.json()
            return data["choices"][0]["message"]["content"]
        else:
            raise Exception(f"OpenAI API error: {res.text}")

def answer_with_grounded_engine(query: str, profile_data: Dict[str, Any]) -> str:
    q = query.lower()

    if any(k in q for k in ["hi", "hello", "hey", "who are you"]):
        return (
            f"Hello! I am the verified AI Portfolio Assistant for **Rushikesh Kothawade**.\n\n"
            f"Rushikesh is an **AI Engineer and Data Science Analyst at Deloitte**, specializing in Generative AI, "
            f"multi-agent orchestration with LangGraph, and hybrid RAG systems over BigQuery. Feel free to ask about "
            f"his production architectures, projects (BidCraft, AI Meeting Assistant, Crypto Monitor), or certifications!"
        )

    if "rag" in q or "retrieval" in q:
        return (
            "Rushikesh has deep hands-on expertise with Retrieval-Augmented Generation (RAG). At Deloitte, he contributed to "
            "**BidCraft**, engineering hybrid retrieval pipelines pairing dense Vertex AI Gemini vector embeddings with BigQuery "
            "keyword search for strict citation grounding, chunk boundary optimization, and deterministic output schemas."
        )

    if any(k in q for k in ["langgraph", "agent", "agents", "multi-agent"]):
        return (
            "Rushikesh builds autonomous multi-agent topologies primarily using **LangGraph**. In **BidCraft**, he designed an "
            "agentic DAG pipeline where discrete specialized agents handle document chunking, proposal drafting, compliance validation, "
            "and presentation rendering with explicit state transitions and human-in-the-loop review checkpoints."
        )

    if "deloitte" in q or "current role" in q or "work" in q:
        return (
            "Rushikesh is currently a **Data Science Analyst at Deloitte** (October 2025 – Present) in India. "
            "He architects and deploys GenAI workflows, LangGraph multi-agent systems, BigQuery hybrid RAG pipelines, "
            "and asynchronous FastAPI microservices. Previously, he worked as a Junior Machine Learning Engineer at DigitalMain."
        )

    if "bidcraft" in q or "rfp" in q:
        return (
            "**BidCraft** is an internal RFP response automation proof-of-concept that Rushikesh contributed to at Deloitte. "
            "It uses LangGraph-based multi-agent orchestration to coordinate document chunking, section drafting, and compliance validation, "
            "generating structured proposal responses and PowerPoint decks."
        )

    if "meeting" in q or "whisper" in q:
        return (
            "The **AI Meeting Assistant** is an audio-to-action platform Rushikesh engineered. It transcribes audio notes via Whisper, "
            "extracts structured action items (Owner, Task, Priority, Deadline) via strict Pydantic schemas, and synchronizes with Google Sheets "
            "with a human-in-the-loop validation gate."
        )

    if "crypto" in q:
        return (
            "The **Crypto Market Monitor** is a real-time event-driven telemetry dashboard built with Python, Streamlit, WebSockets, "
            "and Redis. It ingests exchange feeds and calculates rolling window percentage deltas with threshold anomaly alerts."
        )

    if "cert" in q or "gcp" in q or "aws" in q:
        certs = profile_data.get("certifications", [])
        cert_names = [f"- **{c['name']}** ({c['issuer']})" for c in certs]
        return (
            "Rushikesh holds verified credentials including:\n" + "\n".join(cert_names) +
            "\n\nHe also achieved **All India Rank 3506** in GATE Data Science & AI (DA) 2024."
        )

    if "gate" in q or "rank" in q:
        return (
            "Rushikesh secured **All India Rank 3506 (AIR 3506)** in the competitive **GATE Data Science & Artificial Intelligence (DA) 2024** "
            "examination, validating his strong mathematical, algorithmic, and machine learning foundations."
        )

    if "education" in q or "bits" in q or "college" in q:
        return (
            "Rushikesh is pursuing his **M.Tech in Artificial Intelligence & Machine Learning** from **BITS Pilani** (WILP, expected 2027). "
            "He holds a **B.Tech in Mechanical Engineering** from VIIT Pune (SPPU) and secured **AIR 3506 in GATE DA 2024**."
        )

    if any(k in q for k in ["contact", "email", "hire", "reach", "linkedin"]):
        c = profile_data.get("contacts", {})
        return (
            f"You can reach Rushikesh directly via email at [{c.get('email')}](mailto:{c.get('email')}) or connect on LinkedIn at "
            f"[{c.get('linkedin')}]({c.get('linkedin')}). He is open to exciting product-based and FAANG AI engineering opportunities."
        )

    return (
        f"Rushikesh Kothawade is an AI Engineer with 2.5+ years of experience specializing in Generative AI, "
        f"multi-agent architectures (LangGraph), RAG pipelines, and scalable backend infrastructure (FastAPI, GCP, Docker). "
        f"He is currently at Deloitte and pursuing an M.Tech at BITS Pilani. Feel free to ask about his specific projects "
        f"(BidCraft, AI Meeting Assistant, Crypto Monitor, Intelligent Ops), technical stack, or certifications!"
    )

async def generate_chat_response(query: str, history: List[Dict[str, str]], client_ip: str) -> Dict[str, Any]:
    if not check_rate_limit(client_ip):
        return {
            "reply": "You have reached the rate limit for requests. Please wait a moment before asking another question.",
            "provider": "rate-limiter",
            "sources": []
        }

    in_scope, refusal_msg = is_query_in_scope(query)
    if not in_scope:
        return {
            "reply": refusal_msg,
            "provider": "scope-guardrail",
            "sources": ["Safety Filter"]
        }

    profile_data = get_rag_profile_data()
    context, sources = retrieve_grounded_context(query, profile_data)

    # 1. Try Gemini if configured
    gemini_key = settings.GEMINI_API_KEY.strip()
    if gemini_key and (settings.AI_PROVIDER in ["gemini", "auto"]):
        try:
            reply, model_name = await answer_with_gemini(query, history, context, gemini_key)
            return {"reply": reply, "provider": f"{model_name} (Live LLM)", "sources": sources}
        except Exception:
            pass

    # 2. Try OpenAI if configured
    openai_key = settings.OPENAI_API_KEY.strip()
    if openai_key and (settings.AI_PROVIDER in ["openai", "auto"]):
        try:
            reply = await answer_with_openai(query, history, context, openai_key)
            return {"reply": reply, "provider": "gpt-4o-mini (Live LLM)", "sources": sources}
        except Exception:
            pass

    # 3. Grounded factual engine with verified portfolio knowledge
    reply = answer_with_grounded_engine(query, profile_data)
    return {"reply": reply, "provider": "grounded-rag-engine", "sources": sources}
