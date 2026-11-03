import os
import re
import time
import uuid
from pathlib import Path

from fastapi import HTTPException
from vercel import blob

from app.core.config import settings


async def upload_persistent_file(
    contents: bytes,
    filename: str,
    content_type: str = "application/octet-stream",
    subfolder: str = "uploads",
) -> str:
    token = settings.BLOB_READ_WRITE_TOKEN.strip() or os.getenv(
        "BLOB_READ_WRITE_TOKEN", ""
    ).strip()
    clean_name = re.sub(r"[^a-zA-Z0-9_.-]", "_", filename)
    on_vercel = os.getenv("VERCEL") == "1"
    store_id = os.getenv("BLOB_STORE_ID", "").strip()
    oidc_token = os.getenv("VERCEL_OIDC_TOKEN", "").strip()

    if token or store_id or oidc_token or on_vercel:
        if on_vercel and not (token or (store_id and oidc_token)):
            raise HTTPException(
                status_code=503,
                detail="Connect a Vercel Blob store to this project before uploading files",
            )

        try:
            result = await blob.put_blob(
                f"{subfolder}/{clean_name}",
                contents,
                access="public",
                content_type=content_type,
                add_random_suffix=True,
            )
        except blob.BlobCredentialsError as error:
            raise HTTPException(
                status_code=503,
                detail="Vercel Blob credentials are unavailable",
            ) from error
        except blob.BlobError as error:
            raise HTTPException(
                status_code=502,
                detail="File upload to Vercel Blob failed",
            ) from error

        if not result.url.startswith("https://"):
            raise HTTPException(
                status_code=502,
                detail="Blob storage returned an invalid file URL",
            )
        return result.url

    if settings.ENVIRONMENT.lower() == "production":
        raise HTTPException(
            status_code=503,
            detail="Persistent file storage is not configured",
        )

    frontend_public = (
        Path(__file__).resolve().parent.parent.parent.parent
        / "frontend"
        / "public"
    )
    target_dir = frontend_public / subfolder
    try:
        target_dir.mkdir(parents=True, exist_ok=True)
        (target_dir / clean_name).write_bytes(contents)
    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to save uploaded file",
        ) from error
    return f"/{subfolder}/{clean_name}?t={int(time.time())}"
