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

@pytest.mark.asyncio
async def test_admin_profile_focus_and_stats():
    headers = {"x-admin-key": settings.ADMIN_SECRET_KEY}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Update focus, location, experience
        res = await ac.put(
            "/api/admin/profile",
            json={
                "location": "India / Remote",
                "yearsOfExperience": "3+",
                "focus": "GenAI Systems & Agents"
            },
            headers=headers
        )
        assert res.status_code == 200

        # Verify via GET /api/profile
        res_prof = await ac.get("/api/profile")
        assert res_prof.status_code == 200
        data = res_prof.json()
        assert data["location"] == "India / Remote"
        assert data["yearsOfExperience"] == "3+"
        assert data["focus"] == "GenAI Systems & Agents"

@pytest.mark.asyncio
async def test_admin_education_crud():
    headers = {"x-admin-key": settings.ADMIN_SECRET_KEY}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Add new education record
        res_add = await ac.post(
            "/api/admin/education",
            json={
                "institution": "Test University",
                "program": "Computer Science",
                "degree": "M.S. in AI",
                "period": "2024 - 2026",
                "status": "In Progress",
                "details": "Specializing in distributed LLM architectures.",
                "logoUrl": "https://example.com/logo.png"
            },
            headers=headers
        )
        assert res_add.status_code == 200
        edu_id = res_add.json()["education_id"]

        # Verify in GET /api/education
        res_list = await ac.get("/api/education")
        assert res_list.status_code == 200
        edus = res_list.json()
        assert any(e["institution"] == "Test University" for e in edus)

        # Update education
        res_upd = await ac.put(
            f"/api/admin/education/{edu_id}",
            json={"status": "Completed"},
            headers=headers
        )
        assert res_upd.status_code == 200

        # Delete education
        res_del = await ac.delete(f"/api/admin/education/{edu_id}", headers=headers)
        assert res_del.status_code == 200

@pytest.mark.asyncio
async def test_admin_recommendations_crud():
    headers = {"x-admin-key": settings.ADMIN_SECRET_KEY}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Verify initial seeded Eric Hayes recommendation exists
        res_init = await ac.get("/api/recommendations")
        assert res_init.status_code == 200
        recs = res_init.json()
        assert len(recs) >= 1
        assert any("Eric Hayes" in r["authorName"] for r in recs)

        # Add new recommendation
        res_add = await ac.post(
            "/api/admin/recommendations",
            json={
                "authorName": "Jane Doe",
                "authorTitle": "Staff AI Architect",
                "authorLinkedin": "https://linkedin.com/in/janedoe",
                "connectionDegree": "1st",
                "relationship": "Jane managed Rushikesh directly",
                "text": "Exceptional systems thinker with deep agentic workflow expertise.",
                "type": "received"
            },
            headers=headers
        )
        assert res_add.status_code == 200
        rec_id = res_add.json()["recommendation_id"]

        # Update recommendation
        res_upd = await ac.put(
            f"/api/admin/recommendations/{rec_id}",
            json={"connectionDegree": "1st · Team Lead"},
            headers=headers
        )
        assert res_upd.status_code == 200

        # Delete recommendation
        res_del = await ac.delete(f"/api/admin/recommendations/{rec_id}", headers=headers)
        assert res_del.status_code == 200
