import os
import re
import time
import uuid
from pathlib import Path
import httpx
from fastapi import HTTPException

from app.core.config import settings


async def upload_persistent_file(
    contents: bytes,
    filename: str,
    content_type: str = "application/octet-stream",
    subfolder: str = "uploads",
) -> str:
    clean_name = re.sub(r"[^a-zA-Z0-9_.-]", "_", filename)
    token = (settings.BLOB_READ_WRITE_TOKEN or os.getenv("BLOB_READ_WRITE_TOKEN", "")).strip()
    is_vercel = os.getenv("VERCEL") == "1"

    # 1. Cloud Storage via Vercel Blob REST API (when token is configured)
    if token:
        unique_name = f"{uuid.uuid4().hex[:8]}_{clean_name}"
        blob_url = f"https://blob.vercel-storage.com/{subfolder}/{unique_name}"
        headers = {
            "Authorization": f"Bearer {token}",
            "x-content-type": content_type,
            "x-api-version": "7",
        }
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.put(blob_url, headers=headers, content=contents)
                if not res.is_success:
                    raise HTTPException(
                        status_code=502,
                        detail="Vercel Blob upload failed. Check your BLOB_READ_WRITE_TOKEN permissions.",
                    )
                data = res.json()
                uploaded_url = data.get("url", "")
                if not uploaded_url.startswith("https://"):
                    raise HTTPException(
                        status_code=502,
                        detail="Invalid URL returned from Blob storage.",
                    )
                return uploaded_url
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Storage network error: {str(exc)}",
            ) from exc

    # 2. Production or Vercel environment without token configured
    if is_vercel or settings.ENVIRONMENT.lower() == "production":
        raise HTTPException(
            status_code=503,
            detail="Vercel Blob storage is not configured. Add BLOB_READ_WRITE_TOKEN in Vercel project environment variables.",
        )

    # 3. Local Development (Save to local frontend/public directory)
    local_public = Path(__file__).resolve().parents[3] / "frontend" / "public"
    target_dir = local_public / subfolder
    try:
        target_dir.mkdir(parents=True, exist_ok=True)
        (target_dir / clean_name).write_bytes(contents)
    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to save uploaded file locally.",
        ) from error

    return f"/{subfolder}/{clean_name}?t={int(time.time())}"
