from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from contextlib import asynccontextmanager
from sqlalchemy import text

from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.services.profile_service import seed_database_if_empty
from app.api.routes_profile import router as profile_router
from app.api.routes_chat import router as chat_router
from app.api.routes_contact import router as contact_router
from app.api.routes_admin import router as admin_router
from app.api.routes_health import router as health_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create DB tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
        # Safe migration for newly added columns in SQLite
        migrations = [
            "ALTER TABLE profiles ADD COLUMN profile_links JSON",
            "ALTER TABLE profiles ADD COLUMN achievements JSON",
            "ALTER TABLE profiles ADD COLUMN beliefs JSON",
            "ALTER TABLE profiles ADD COLUMN hero_title VARCHAR(255)",
            "ALTER TABLE profiles ADD COLUMN hero_description TEXT",
            "ALTER TABLE profiles ADD COLUMN custom_sections JSON",
            "ALTER TABLE certifications ADD COLUMN image_url VARCHAR(500)",
        ]
        for sql in migrations:
            try:
                await conn.execute(text(sql))
            except Exception:
                pass
    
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

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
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

# Mount static public directories if present
public_dir = Path(__file__).resolve().parent.parent.parent / "frontend" / "public"
projects_dir = public_dir / "projects"
logos_dir = public_dir / "logos"
certs_dir = public_dir / "certificates"

projects_dir.mkdir(parents=True, exist_ok=True)
logos_dir.mkdir(parents=True, exist_ok=True)
certs_dir.mkdir(parents=True, exist_ok=True)

app.mount("/projects", StaticFiles(directory=str(projects_dir)), name="projects")
app.mount("/logos", StaticFiles(directory=str(logos_dir)), name="logos")
app.mount("/certificates", StaticFiles(directory=str(certs_dir)), name="certificates")

@app.get("/")
async def root():
    return {
        "message": "Rushikesh Kothawade - AI Engineer Portfolio API",
        "status": "operational",
        "docs": "/docs"
    }
