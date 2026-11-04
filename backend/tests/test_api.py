import pytest
import pytest_asyncio
from fastapi import FastAPI
from httpx import AsyncClient, ASGITransport
from app.main import app, mount_local_frontend_assets
from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.services import chatbot_service
from app.services.profile_service import seed_database_if_empty

@pytest_asyncio.fixture(autouse=True, scope="function")
async def setup_test_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        await seed_database_if_empty(session)
    yield

@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Rushikesh" in data["service"]

@pytest.mark.asyncio
async def test_get_profile():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/profile")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Rushikesh Kothawade"
    assert "Deloitte" in data["currentRole"]
    assert "projects" in data
    assert len(data["projects"]) >= 4

@pytest.mark.asyncio
async def test_get_projects_and_slug():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/projects")
    assert response.status_code == 200
    projects = response.json()
    assert len(projects) >= 4
    
    # Test individual project
    slug = projects[0]["slug"]
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res_single = await ac.get(f"/api/projects/{slug}")
    assert res_single.status_code == 200
    assert res_single.json()["slug"] == slug

@pytest.mark.asyncio
async def test_chat_uses_gemini(monkeypatch):
    async def fake_gemini(query, history, context, api_key):
        assert query == "Tell me about your experience at Deloitte"
        assert "Deloitte" in context
        assert api_key == "test-gemini-key"
        return "Gemini response grounded in the verified Deloitte profile.", "gemini-2.5-flash"

    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-gemini-key")
    monkeypatch.setattr(chatbot_service, "answer_with_gemini", fake_gemini)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/chat", json={"message": "Tell me about your experience at Deloitte"})
    assert response.status_code == 200
    data = response.json()
    assert data["reply"] == "Gemini response grounded in the verified Deloitte profile."
    assert "gemini-2.5-flash" in data["provider"]

@pytest.mark.asyncio
async def test_chat_fallback_to_grounded_engine(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/chat", json={"message": "Tell me about your experience at Deloitte"})
    assert response.status_code == 200
    data = response.json()
    assert "Deloitte" in data["reply"]
    assert data["provider"] == "grounded-rag-engine"

@pytest.mark.asyncio
async def test_chat_scope_refusal_does_not_call_gemini(monkeypatch):
    async def unexpected_gemini_call(*args, **kwargs):
        pytest.fail("Gemini must not be called for an out-of-scope question")

    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-gemini-key")
    monkeypatch.setattr(chatbot_service, "answer_with_gemini", unexpected_gemini_call)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/chat", json={"message": "Can you give me a recipe for chocolate chip cookies?"})
    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "scope-guardrail"

@pytest.mark.asyncio
async def test_contact_submission():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {
            "name": "Jane Doe",
            "email": "jane@techrecruiter.com",
            "subject": "AI Engineer Opportunity",
            "message": "We were impressed by your multi-agent BidCraft and RAG experience. Let us connect!",
            "honeypot": ""
        }
        response = await ac.post("/api/contact", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True

@pytest.mark.asyncio
async def test_admin_verify():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Invalid key
        res_fail = await ac.post("/api/admin/verify", json={"key": "wrong-key"})
        assert res_fail.status_code == 401
        
        # Valid key
        res_ok = await ac.post("/api/admin/verify", json={"key": settings.ADMIN_SECRET_KEY})
        assert res_ok.status_code == 200
        assert res_ok.json()["authenticated"] is True

def test_missing_frontend_assets_do_not_block_backend_startup(tmp_path):
    app_without_frontend = FastAPI()
    public_dir = tmp_path / "frontend" / "public"

    mount_local_frontend_assets(app_without_frontend, public_dir)

    assert not public_dir.exists()
    assert not any(route.path in {"/projects", "/logos", "/certificates"} for route in app_without_frontend.routes)
