from fastapi import APIRouter, Request, HTTPException
from typing import Dict, Any, List

from app.schemas.profile_schemas import ChatRequest, ChatResponse
from app.services.chatbot_service import generate_chat_response, reload_rag_knowledge_base, get_rag_profile_data, LAST_RAG_RELOAD_TIME

router = APIRouter(prefix="/api", tags=["Chatbot"])

SUGGESTED_QUESTIONS = [
    "Tell me about Rushikesh.",
    "What AI projects has he built?",
    "What is his experience with RAG?",
    "What technologies does he work with?",
    "Tell me about his Deloitte experience.",
    "What certifications does he have?",
    "Why should we consider him for an AI Engineer role?"
]

@router.get("/chat/suggested")
async def get_suggested_questions() -> List[str]:
    return SUGGESTED_QUESTIONS

@router.post("/chat/reload-rag")
async def reload_rag_endpoint() -> Dict[str, Any]:
    """
    Utility endpoint to reload the RAG knowledge base dynamically
    so the assistant always serves current and verified facts.
    """
    return reload_rag_knowledge_base()

@router.get("/chat/rag-status")
async def get_rag_status_endpoint() -> Dict[str, Any]:
    data = get_rag_profile_data()
    return {
        "status": "synchronized",
        "last_reloaded": LAST_RAG_RELOAD_TIME,
        "entities_indexed": {
            "projects": len(data.get("projects", [])),
            "experiences": len(data.get("experiences", [])),
            "internships": len(data.get("internships", [])),
            "certifications": len(data.get("certifications", [])),
            "profile_links": len(data.get("profileLinks", []))
        }
    }

@router.post("/chat", response_model=ChatResponse)
async def chat_with_assistant(chat_data: ChatRequest, request: Request) -> Dict[str, Any]:
    client_ip = request.client.host if request.client else "unknown"
    
    if len(chat_data.message.strip()) == 0:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    result = await generate_chat_response(
        query=chat_data.message.strip(),
        history=chat_data.history or [],
        client_ip=client_ip
    )
    return result
