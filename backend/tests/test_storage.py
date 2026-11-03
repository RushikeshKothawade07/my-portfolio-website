import pytest
import httpx
from fastapi import HTTPException
from pathlib import Path

from app.core.config import settings
from app.services.storage_service import upload_persistent_file


@pytest.mark.asyncio
async def test_upload_fails_without_persistent_storage_in_production(monkeypatch):
    monkeypatch.setattr(settings, "BLOB_READ_WRITE_TOKEN", "")
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.delenv("VERCEL", raising=False)

    with pytest.raises(HTTPException) as exc_info:
        await upload_persistent_file(b"file", "resume.pdf", "application/pdf", "documents")

    assert exc_info.value.status_code == 503


@pytest.mark.asyncio
async def test_vercel_upload_requires_connected_blob_store(monkeypatch):
    monkeypatch.setattr(settings, "BLOB_READ_WRITE_TOKEN", "")
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")
    monkeypatch.setenv("VERCEL", "1")

    with pytest.raises(HTTPException) as exc_info:
        await upload_persistent_file(b"file", "resume.pdf", "application/pdf", "documents")

    assert exc_info.value.status_code == 503


@pytest.mark.asyncio
async def test_upload_uses_public_vercel_blob(monkeypatch):
    captured = {}
    monkeypatch.setattr(settings, "BLOB_READ_WRITE_TOKEN", "test_rw_token")

    async def mock_put(self, url, headers=None, content=None, **kwargs):
        captured["url"] = url
        captured["headers"] = headers
        captured["content"] = content
        return httpx.Response(
            200,
            json={"url": "https://store.public.blob.vercel-storage.com/projects/test.png"},
            request=httpx.Request("PUT", url),
        )

    monkeypatch.setattr(httpx.AsyncClient, "put", mock_put)

    url = await upload_persistent_file(b"image_bytes", "test.png", "image/png", "projects")

    assert url == "https://store.public.blob.vercel-storage.com/projects/test.png"
    assert "https://blob.vercel-storage.com/projects/" in captured["url"]
    assert captured["headers"]["Authorization"] == "Bearer test_rw_token"
    assert captured["headers"]["x-content-type"] == "image/png"
    assert captured["content"] == b"image_bytes"
