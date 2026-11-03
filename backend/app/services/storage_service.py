import os
import re
import time
import httpx
from pathlib import Path
from typing import Optional

from app.core.config import settings

async def upload_persistent_file(
    contents: bytes,
    filename: str,
    content_type: str = "application/octet-stream",
    subfolder: str = "uploads"
) -> str:
    """
    Uploads a file persistently.
    1. If BLOB_READ_WRITE_TOKEN is configured (Vercel Serverless environment),
       uploads to Vercel Blob Storage and returns the permanent CDN URL.
    2. Otherwise (local development), writes to the local frontend/public directory.
    """
    token = settings.BLOB_READ_WRITE_TOKEN.strip() or os.getenv("BLOB_READ_WRITE_TOKEN", "").strip()
    clean_name = re.sub(r'[^a-zA-Z0-9_.-]', '_', filename)
    pathname = f"{subfolder}/{clean_name}"
    
    # --- 1. VERCEL BLOB STORAGE ---
    if token:
        try:
            url = f"https://blob.vercel-storage.com/{pathname}"
            headers = {
                "authorization": f"Bearer {token}",
                "x-api-version": "7",
                "content-type": content_type,
            }
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.put(url, headers=headers, content=contents)
                if resp.status_code in [200, 201]:
                    data = resp.json()
                    blob_url = data.get("url")
                    if blob_url:
                        return blob_url
                else:
                    print(f"[STORAGE WARNING] Vercel Blob upload returned {resp.status_code}: {resp.text}")
        except Exception as e:
            print(f"[STORAGE ERROR] Vercel Blob upload failed: {e}")

    # --- 2. LOCAL FILESYSTEM FALLBACK (Local Development) ---
    frontend_public = Path(__file__).resolve().parent.parent.parent.parent / "frontend" / "public"
    target_dir = frontend_public / subfolder
    
    try:
        target_dir.mkdir(parents=True, exist_ok=True)
        target_path = target_dir / clean_name
        with open(target_path, "wb") as f:
            f.write(contents)
        return f"/{subfolder}/{clean_name}?t={int(time.time())}"
    except (OSError, PermissionError):
        # Ephemeral serverless fallback if Blob token is not configured yet
        tmp_dir = Path("/tmp") / subfolder
        tmp_dir.mkdir(parents=True, exist_ok=True)
        tmp_path = tmp_dir / clean_name
        with open(tmp_path, "wb") as f:
            f.write(contents)
        print(f"[STORAGE NOTICE] Saved temporarily to /tmp. To persist uploads on Vercel across redeploys, please attach a Vercel Blob store to set BLOB_READ_WRITE_TOKEN.")
        return f"/{subfolder}/{clean_name}?t={int(time.time())}"
