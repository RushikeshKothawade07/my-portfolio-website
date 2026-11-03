import pytest
from fastapi import HTTPException
from types import SimpleNamespace
from vercel import blob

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
    monkeypatch.delenv("BLOB_STORE_ID", raising=False)
    monkeypatch.delenv("VERCEL_OIDC_TOKEN", raising=False)

    with pytest.raises(HTTPException) as exc_info:
        await upload_persistent_file(b"file", "resume.pdf", "application/pdf", "documents")

    assert exc_info.value.status_code == 503


@pytest.mark.asyncio
async def test_upload_uses_public_vercel_blob(monkeypatch):
    captured = {}
    monkeypatch.setattr(settings, "BLOB_READ_WRITE_TOKEN", "")
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("BLOB_STORE_ID", "store_test")
    monkeypatch.setenv("VERCEL_OIDC_TOKEN", "test-token")

    async def put_blob(pathname, body, **kwargs):
        captured.update(pathname=pathname, body=body, **kwargs)
        return SimpleNamespace(url="https://store.public.blob.vercel-storage.com/image.png")

    monkeypatch.setattr(blob, "put_blob", put_blob)

    url = await upload_persistent_file(b"image", "image.png", "image/png", "projects")

    assert url.startswith("https://store.public.blob.vercel-storage.com/")
    assert captured["pathname"] == "projects/image.png"
    assert captured["body"] == b"image"
    assert captured["access"] == "public"
    assert captured["content_type"] == "image/png"
    assert captured["add_random_suffix"] is True
