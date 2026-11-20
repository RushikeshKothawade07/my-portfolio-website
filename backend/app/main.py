import os
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text, inspect

from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.services.profile_service import seed_database_if_empty
from app.api.routes_profile import router as profile_router
from app.api.routes_chat import router as chat_router
from app.api.routes_contact import router as contact_router
from app.api.routes_admin import router as admin_router
from app.api.routes_health import router as health_router

def sync_ensure_schema(connection):
    Base.metadata.create_all(connection)
    
    inspector = inspect(connection)
    existing_tables = inspector.get_table_names()
    
    if "profiles" in existing_tables:
        existing_cols = {c["name"] for c in inspector.get_columns("profiles")}
        column_defs = {
            "profile_links": "JSON",
            "achievements": "JSON",
            "beliefs": "JSON",
            "hero_title": "VARCHAR(255)",
            "hero_description": "TEXT",
            "custom_sections": "JSON",
            "cover_letter_url": "VARCHAR(255) DEFAULT '/cover-letter.pdf'",
            "focus": "VARCHAR(100) DEFAULT 'GenAI / Systems'",
            "phone": "VARCHAR(50) DEFAULT '+91 95116 06016'",
        }
        for col_name, col_type in column_defs.items():
            if col_name not in existing_cols:
                connection.execute(text(f"ALTER TABLE profiles ADD COLUMN {col_name} {col_type}"))
                    
    if "certifications" in existing_tables:
        cert_cols = {c["name"] for c in inspector.get_columns("certifications")}
        if "image_url" not in cert_cols:
            connection.execute(text("ALTER TABLE certifications ADD COLUMN image_url VARCHAR(500)"))

    if "education" in existing_tables:
        edu_cols = {c["name"] for c in inspector.get_columns("education")}
        if "logo_url" not in edu_cols:
            connection.execute(text("ALTER TABLE education ADD COLUMN logo_url VARCHAR(500)"))
        if "cgpa" not in edu_cols:
            connection.execute(text("ALTER TABLE education ADD COLUMN cgpa VARCHAR(50)"))

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create DB tables & ensure columns are safely migrated
    async with engine.begin() as conn:
        await conn.run_sync(sync_ensure_schema)
    
    # Auto-seed initial profile knowledge if database is empty
    async with AsyncSessionLocal() as session:
        await seed_database_if_empty(session)
    
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration (supports localhost, custom domain, and Vercel deployments)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins(),
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(health_router)
app.include_router(profile_router)
app.include_router(chat_router)
app.include_router(contact_router)
app.include_router(admin_router)

def mount_local_frontend_assets(application: FastAPI, public_dir: Path) -> None:
    if not public_dir.is_dir():
        return

    for asset_dir in ("projects", "logos", "certificates", "uploads"):
        directory = public_dir / asset_dir
        if directory.is_dir():
            application.mount(
                f"/{asset_dir}",
                StaticFiles(directory=str(directory)),
                name=asset_dir,
            )

# In local monorepo development, serve checked-in frontend assets from the API.
# On Vercel, the filesystem is read-only and static assets are served directly by the frontend.
if os.getenv("VERCEL") != "1":
    mount_local_frontend_assets(
        app,
        Path(__file__).resolve().parents[2] / "frontend" / "public",
    )

@app.get("/")
async def root():
    return {
        "message": "Rushikesh Kothawade - AI Engineer Portfolio API",
        "status": "operational",
        "docs": "/docs"
    }
