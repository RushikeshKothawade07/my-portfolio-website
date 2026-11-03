import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.config import settings

@pytest.mark.asyncio
async def test_admin_skill_crud():
    headers = {"x-admin-key": settings.ADMIN_SECRET_KEY}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Add skill
        res_add = await ac.post("/api/admin/skills", json={"category": "AI & Machine Learning", "name": "DeepSeek R1"}, headers=headers)
        assert res_add.status_code == 200
        
        # Verify it reflects in /api/skills
        res_skills = await ac.get("/api/skills")
        assert res_skills.status_code == 200
        skills_data = res_skills.json()
        assert "DeepSeek R1" in skills_data.get("AI & Machine Learning", [])
        
        # Delete skill
        res_del = await ac.delete("/api/admin/skills/DeepSeek R1", headers=headers)
        assert res_del.status_code == 200

@pytest.mark.asyncio
async def test_admin_view_messages():
    headers = {"x-admin-key": settings.ADMIN_SECRET_KEY}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res = await ac.get("/api/admin/messages", headers=headers)
        assert res.status_code == 200
        messages = res.json()
        assert isinstance(messages, list)

@pytest.mark.asyncio
async def test_admin_disabled_without_secret(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_SECRET_KEY", "")
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        verify_res = await ac.post("/api/admin/verify", json={"key": "test-admin-secret"})
        protected_res = await ac.get(
            "/api/admin/messages",
            headers={"x-admin-key": "test-admin-secret"},
        )

    assert verify_res.status_code == 503
    assert protected_res.status_code == 503
