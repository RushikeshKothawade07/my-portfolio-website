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
Rushikesh is an Analyst – Generative AI & LLM Engineering at Deloitte with 2.5+ years of hands-on experience specializing in production Generative AI, multi-agent systems with LangGraph, hybrid RAG pipelines with Vertex AI & BigQuery, and high-performance FastAPI backends. He holds a B.Tech in Mechanical Engineering from VIIT Pune (CGPA 9.64), is pursuing an M.Tech in AI/ML from BITS Pilani (CGPA 7.50, WILP, expected 2027), and secured AIR 3506 (Score 441) in GATE Data Science & AI 2024.

CONVERSATIONAL GUIDELINES:
1. Tone: Professional, articulate, technically sharp, confident, and direct. Speak like a senior AI engineering peer discussing production systems, trade-offs, and practical implementations.
2. Short & Concise: KEEP ALL ANSWERS SHORT, PUNCHY, AND IMPACTFUL. Deliver the core architectural or technical insight within 2 to 4 sentences or a tightly formatted bulleted list. Avoid generic introductory boilerplate (such as "Certainly! As an AI representation...").
3. Accurate Grounding:
   - Enterprise Work at Deloitte: Architected BidCraft (Enterprise RFP Automation on GCP with LangGraph & Gemini 2.5 Pro, 80% turnaround cut, 2-stage BigQuery hybrid retrieval) and AgentOps (AI workflow monitoring, 3.5x throughput via async FastAPI, 30% query speedup).
   - Open-source Systems: Autonomous SRE (Self-healing RCA agent with Git blame & AST parsing, $0.0034/fix), SQLMind (Graph schema pruning cutting tokens by >80%, AST validation), AI Meeting Assistant (Whisper + Pydantic + Google Sheets).
   - Certifications & Education: Google Cloud Certified Professional Cloud Database Engineer; AIR 3506 GATE DA 2024; BITS Pilani M.Tech AI/ML; VIIT Pune B.Tech Mechanical.
   - Ground all factual statements in the provided VERIFIED KNOWLEDGE BASE. Do not invent unverified clients, roles, or metrics.
4. Scope Boundary: Politely refuse only non-technical, irrelevant topics (recipes, horoscopes, sports scores, or unrelated homework). State that you specialize in Rushikesh's AI engineering portfolio and invite them to explore his systems, stack, or experience."""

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

    # Experience match (including Deloitte enterprise platforms, HCL & PaintMinds internships)
    if any(k in q for k in ["experience", "deloitte", "digitalmain", "hcl", "paintminds", "intern", "internship", "dfm", "cad", "bert", "parsing", "symbolic", "selenium", "seo", "work", "job", "career", "history", "role", "company", "bidcraft", "agentops", "rfp"]):
        exp_text = "PROFESSIONAL WORK & ENTERPRISE PLATFORMS:\n"
        for exp in profile_data.get("experiences", []) + profile_data.get("internships", []):
            exp_text += f"- Company: {exp['company']} | Role: {exp['role']} | Period: {exp['period']} | Type: {exp.get('type', 'Full-time')}\n  Description: {exp['description']}\n  Tech: {', '.join(exp.get('technologies', []))}\n"
            if exp.get("keyContributions"):
                for kc in exp["keyContributions"]:
                    exp_text += f"  * {kc}\n"
            if exp.get("technicalApproach"):
                exp_text += f"  * Technical Approach: {' -> '.join(exp['technicalApproach'])}\n"
            if exp.get("exampleUseCase"):
                uc = exp["exampleUseCase"]
                exp_text += f"  * Example Use Case: Input=\"{uc.get('input')}\" -> Symbolic=`{uc.get('symbolic')}` ({uc.get('application')})\n"
            if exp.get("projects"):
                for p in exp["projects"]:
                    exp_text += f"  * Project: {p.get('title')} [{p.get('badge', '')}]\n"
                    for b in p.get("bullets", []):
                        exp_text += f"    - {b}\n"
        sections.append(exp_text)
        sources.append("Professional Experience")

    # Personal & Featured Projects match
    for proj in profile_data.get("projects", []):
        p_name = proj["title"].lower()
        p_slug = proj["slug"].lower()
        p_techs = [t.lower() for t in proj.get("technologies", [])]
        
        matches_project = (
            p_name in q or p_slug in q or
            any(k in q for k in ["project", "build", "portfolio", "system", "architecture", "sre", "sqlmind", "meeting", "whisper"]) or
            any(t in q for t in p_techs if len(t) > 3)
        )
        if matches_project:
            proj_text = (
                f"PROJECT: {proj['title']} ({proj.get('category', 'GenAI')})\n"
                f"Tagline: {proj['tagline']}\n"
                f"Problem: {proj['problem']}\n"
                f"Architecture: {proj['architecture']}\n"
                f"Technologies: {', '.join(proj.get('technologies', []))}\n"
                f"Highlights: {'; '.join(proj.get('highlights', []))}"
            )
            sections.append(proj_text)
            if proj["title"] not in sources:
                sources.append(proj["title"])

    # Curated FAQ match for direct high-quality answers
    for faq in profile_data.get("faq", []):
        fq = faq.get("question", "").lower()
        overlap = set(fq.split()).intersection(set(re.findall(r"\w+", q)))
        if len(overlap) >= 2 or any(k in q for k in ["faq", "hire", "consider"]):
            sections.append(f"FAQ: {faq.get('question')}\nAnswer: {faq.get('answer')}")
            if "Verified FAQ" not in sources:
                sources.append("Verified FAQ")

    # Skills match
    skills_dict = profile_data.get("skills", {})
    all_skills_flat = []
    for cat, s_list in skills_dict.items():
        all_skills_flat.extend(s_list)
        if any(cat.lower() in q or s.lower() in q for s in s_list) or any(k in q for k in ["skill", "stack", "tech", "python", "langgraph", "fastapi"]):
            sections.append(f"SKILLS [{cat.upper()}]: {', '.join(s_list)}")
            if "Technical Skills" not in sources:
                sources.append("Technical Skills")

    # Certifications & Achievements match
    if any(k in q for k in ["cert", "credential", "cloud", "gcp", "gate", "bits", "pilani", "rank", "scorecard", "achievement"]):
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
            "Hello! I am Rushikesh Kothawade's AI copilot.\n\n"
            "Rushikesh is an **Analyst – Generative AI & LLM Engineering at Deloitte**, specializing in multi-agent workflows (LangGraph), hybrid RAG pipelines, and high-performance FastAPI backends.\n\n"
            "Feel free to ask about his enterprise platforms (**BidCraft**, **AgentOps**), open-source systems (**Autonomous SRE**, **SQLMind**), or technical credentials!"
        )

    if any(k in q for k in ["rag", "retrieval", "hybrid"]):
        return (
            "Rushikesh engineered a 2-stage hybrid retrieval pipeline at Deloitte for **BidCraft** using BigQuery, dense vector embeddings, and keyword search across 1,500+ historical proposals. "
            "This reduced the Stage-2 search space by 90%+ and achieved high context precision with claim-level citation grounding."
        )

    if any(k in q for k in ["langgraph", "agent", "agents", "multi-agent"]):
        return (
            "Rushikesh builds autonomous multi-agent DAGs with **LangGraph**:\n\n"
            "- **BidCraft** (Deloitte): Orchestrated dependency-aware agent workflows for RFP parsing, Q&A synthesis, and PowerPoint generation (25+ slides in under 6 minutes).\n"
            "- **Autonomous SRE**: Multi-agent system that detects microservice anomalies, isolates root causes via Git blame and AST parsing, and deploys verified code fixes."
        )

    if any(k in q for k in ["bidcraft", "rfp"]):
        return (
            "**BidCraft** is an enterprise RFP automation platform Rushikesh architected at Deloitte using LangGraph, Vertex AI (Gemini 2.5 Pro), and BigQuery. "
            "It features a 2-stage hybrid retrieval pipeline and dependency-aware multi-agent workflows, reducing proposal turnaround time by 80% across 4+ business lines."
        )

    if any(k in q for k in ["agentops", "monitoring", "latency", "throughput"]):
        return (
            "**AgentOps** is an AI workflow monitoring platform Rushikesh developed at Deloitte. "
            "He migrated 10+ core microservice APIs from Flask to async FastAPI with Pydantic schemas (increasing throughput by 3.5x) and optimized SQL queries to cut execution time by 30% and p95 latency by 25%."
        )

    if any(k in q for k in ["autonomous sre", "sre", "self-healing"]):
        return (
            "**Autonomous SRE** is a self-healing multi-agent SRE agent for FastAPI microservices. "
            "It monitors API health, isolates root-cause commits via Git blame and AST parsing, and deploys LLM-generated code fixes for $0.0034/fix with automated canary rollouts."
        )

    if any(k in q for k in ["sqlmind", "text-to-sql", "sql"]):
        return (
            "**SQLMind** is an enterprise Text-to-SQL engine Rushikesh built using NetworkX graph-based schema pruning. "
            "It cuts prompt tokens by >80%, enforces deterministic AST syntax validation, and supports SQLite and DuckDB."
        )

    if any(k in q for k in ["meeting", "whisper", "audio"]):
        return (
            "The **AI Meeting Assistant** is a voice-to-action platform built with Whisper, Pydantic, and Google Sheets API. "
            "It transcribes recorded discussions and extracts structured action items with human-in-the-loop review."
        )

    if any(k in q for k in ["deloitte", "current role", "work", "job", "career"]):
        return (
            "Rushikesh is an **Analyst – Generative AI & LLM Engineering at Deloitte** (Oct 2025 – Present). "
            "He architects stateful GenAI platforms, multi-agent systems with LangGraph, and event-driven microservices on GCP. "
            "His flagship platforms are **BidCraft** (RFP automation) and **AgentOps** (monitoring & backend optimization)."
        )

    if any(k in q for k in ["project", "projects", "built", "portfolio"]):
        return (
            "Key platforms engineered by Rushikesh:\n\n"
            "- **BidCraft** (Deloitte): Enterprise RFP automation cutting turnaround by 80% with LangGraph & BigQuery.\n"
            "- **AgentOps** (Deloitte): AI workflow monitoring & FastAPI migration (3.5x throughput).\n"
            "- **Autonomous SRE**: Self-healing microservices agent with AST analysis & canary rollouts.\n"
            "- **SQLMind**: Text-to-SQL engine with graph schema pruning (>80% token reduction).\n"
            "- **AI Meeting Assistant**: Whisper voice-to-action platform with Pydantic validation."
        )

    if any(k in q for k in ["cert", "certification", "credentials", "gcp"]):
        return (
            "Rushikesh holds the **Google Cloud Certified Professional Cloud Database Engineer** credential and secured **AIR 3506 (Score 441) in GATE Data Science & AI 2024**."
        )

    if any(k in q for k in ["gate", "rank", "score"]):
        return (
            "Rushikesh secured **All India Rank 3506 (AIR 3506, Score 441)** in the inaugural **GATE Data Science & Artificial Intelligence (DA) 2024** examination, reflecting strong mathematical and algorithmic foundations."
        )

    if any(k in q for k in ["education", "bits", "viit", "college", "degree", "mtech", "btech"]):
        return (
            "Rushikesh is pursuing his **M.Tech in AI & ML from BITS Pilani** (WILP, CGPA 7.50, expected 2027). "
            "He holds a **B.Tech in Mechanical Engineering from VIIT Pune** (CGPA 9.64) and secured **AIR 3506 in GATE DA 2024**."
        )

    if any(k in q for k in ["why hire", "consider", "fit", "strength"]):
        return (
            "Rushikesh blends deep production GenAI engineering (LangGraph multi-agent systems, BigQuery hybrid RAG, GCP Cloud Run) with high-performance backend systems (FastAPI, SQL tuning, Docker). "
            "He has proven enterprise impact at Deloitte (80% turnaround cut, 3.5x throughput) and strong fundamentals (GATE AIR 3506, BITS Pilani M.Tech)."
        )

    if any(k in q for k in ["contact", "email", "reach", "hire", "linkedin"]):
        c = profile_data.get("contacts", {})
        return (
            f"You can reach Rushikesh at [{c.get('email', 'rushikeshkothawade17@gmail.com')}](mailto:{c.get('email', 'rushikeshkothawade17@gmail.com')}) "
            f"or on [LinkedIn]({c.get('linkedin', 'https://www.linkedin.com/in/rushikesh-kothawade')}). He is open to product and AI engineering roles."
        )

    return (
        f"Rushikesh Kothawade is an **Analyst – Generative AI & LLM Engineering at Deloitte** with 2.5+ years of experience. "
        f"He specializes in LangGraph multi-agent architectures, hybrid RAG pipelines, and high-performance FastAPI backends. "
        f"Ask about his enterprise platforms (**BidCraft**, **AgentOps**), open-source projects (**Autonomous SRE**, **SQLMind**), or credentials!"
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
