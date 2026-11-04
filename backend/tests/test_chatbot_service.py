import httpx
import pytest
from app.services.chatbot_service import CANDIDATE_GEMINI_MODELS, answer_with_gemini


@pytest.mark.asyncio
async def test_answer_with_gemini_sends_key_in_header_and_uses_system_instruction(monkeypatch):
    request_data = {}

    async def fake_post(self, url, json=None, headers=None):
        request_data.update({"url": url, "payload": json, "headers": headers})
        return httpx.Response(
            200,
            json={"candidates": [{"content": {"parts": [{"text": "Gemini answer"}]}}]},
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(httpx.AsyncClient, "post", fake_post)
    answer, model = await answer_with_gemini(
        "Tell me about your Deloitte experience",
        [{"role": "user", "content": "What do you do?"}],
        "Verified Deloitte experience context",
        "test-secret",
    )

    assert answer == "Gemini answer"
    assert model in CANDIDATE_GEMINI_MODELS
    assert "test-secret" not in request_data["url"]
    assert request_data["headers"]["x-goog-api-key"] == "test-secret"
    assert request_data["payload"]["systemInstruction"]["parts"][0]["text"].endswith(
        "Verified Deloitte experience context"
    )
    assert request_data["payload"]["contents"][-1] == {
        "role": "user",
        "parts": [{"text": "Tell me about your Deloitte experience"}],
    }


@pytest.mark.asyncio
async def test_answer_with_gemini_falls_back_on_error(monkeypatch):
    calls = []

    async def fake_post(self, url, json=None, headers=None):
        calls.append(url)
        # First model fails with 404, second succeeds
        if len(calls) == 1:
            return httpx.Response(
                404,
                json={"error": {"message": "Model not found."}},
                request=httpx.Request("POST", url),
            )
        return httpx.Response(
            200,
            json={"candidates": [{"content": {"parts": [{"text": "Fallback answer"}]}}]},
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(httpx.AsyncClient, "post", fake_post)
    answer, model = await answer_with_gemini(
        "Hello",
        [],
        "Context",
        "test-secret",
    )

    assert answer == "Fallback answer"
    assert len(calls) == 2
