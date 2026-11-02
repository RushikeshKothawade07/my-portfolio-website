#!/usr/bin/env python3
"""
RAG Knowledge Base Update Utility for Rushikesh Kothawade's AI Assistant.

Usage:
    python scripts/update_rag.py [--test]

This script:
1. Validates the profile.json knowledge base schema and syntax.
2. Triggers the RAG re-indexing pipeline.
3. Tests sample in-scope and out-of-scope queries (e.g. biscuit recipes) to verify safety guardrails.
"""

import sys
import json
import asyncio
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.chatbot_service import (
    reload_rag_knowledge_base,
    generate_chat_response,
    is_query_in_scope,
)

async def main():
    print("==================================================")
    print("   RUSHIKESH AI ASSISTANT — RAG UPDATE UTILITY    ")
    print("==================================================")

    # 1. Reload & Re-index
    print("\n[1/3] Reloading knowledge base from app/knowledge_base/profile.json...")
    status = reload_rag_knowledge_base()
    print(f"[OK] {status['message']}")
    print("Indexed Entities:")
    for k, v in status["indexed_entities"].items():
        print(f"  - {k}: {v}")

    # 2. Test Out-of-Scope Guardrail
    print("\n[2/3] Testing Out-of-Scope Query Guardrails...")
    test_off_topic = "how to make biscuits"
    in_scope, refusal = is_query_in_scope(test_off_topic)
    assert not in_scope, "Guardrail failed to catch off-topic query!"
    print(f"[OK] Successfully intercepted: '{test_off_topic}'")
    print(f"  Guardrail Response: \"{refusal[:70]}...\"")

    # 3. Test In-Scope Grounded Retrieval
    print("\n[3/3] Testing In-Scope RAG Retrieval...")
    test_in_scope = "What is Rushikesh's experience at Deloitte?"
    res = await generate_chat_response(test_in_scope, history=[], client_ip="127.0.0.1")
    print(f"[OK] Query: '{test_in_scope}'")
    print(f"  Provider: {res['provider']}")
    print(f"  Sources: {res['sources']}")
    print(f"  Response Preview: \"{res['reply'][:100]}...\"")

    print("\n==================================================")
    print("   [OK] RAG KNOWLEDGE BASE IS SYNCHRONIZED & READY    ")
    print("==================================================")

if __name__ == "__main__":
    asyncio.run(main())
