import os
import re
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from app.core.config import settings

def configure_database_engine():
    raw_url = settings.DATABASE_URL.strip()

    if os.getenv("VERCEL") == "1" and raw_url.startswith("sqlite"):
        raise RuntimeError(
            "Vercel deployments require a persistent PostgreSQL DATABASE_URL; "
            "SQLite is not supported."
        )
    
    # 1. Check if PostgreSQL URL (Neon Serverless)
    is_postgres = (
        raw_url.startswith("postgres://") or
        raw_url.startswith("postgresql://") or
        "neon.tech" in raw_url or
        "postgresql+asyncpg" in raw_url or
        "postgresql+psycopg" in raw_url
    )
    
    if is_postgres:
        # Detect available async PostgreSQL driver (prefers asyncpg, falls back to psycopg)
        driver = None
        try:
            import asyncpg
            driver = "postgresql+asyncpg://"
        except ImportError:
            try:
                import psycopg
                driver = "postgresql+psycopg://"
            except ImportError:
                print("[DATABASE WARNING] Neither asyncpg nor psycopg found. Defaulting to asyncpg.")
                driver = "postgresql+asyncpg://"
        
        # Normalize URL scheme to the active driver
        clean_target = re.sub(r'^(postgres(?:ql)?(?:\+[a-z0-9_]+)?:\/\/)', driver, raw_url)
        db_url = clean_target
        
        connect_args = {}
        engine_kwargs = {
            "echo": False,
            "future": True,
        }
        
        parsed = urlparse(db_url)
        query_params = parse_qs(parsed.query)
        
        # asyncpg requires SSL directly in connect_args, not as ?sslmode= in the query string
        if "asyncpg" in db_url:
            if "sslmode" in query_params or "ssl" in query_params or "neon.tech" in db_url:
                query_params.pop("sslmode", None)
                query_params.pop("ssl", None)
                new_query = urlencode(query_params, doseq=True)
                db_url = urlunparse((
                    parsed.scheme,
                    parsed.netloc,
                    parsed.path,
                    parsed.params,
                    new_query,
                    parsed.fragment
                ))
                connect_args["ssl"] = True
                
        engine_kwargs["connect_args"] = connect_args
        engine_kwargs["pool_pre_ping"] = True # Checks if serverless connection is still alive
        engine_kwargs["pool_recycle"] = 300    # Recycles connection every 5 minutes
        
        return create_async_engine(db_url, **engine_kwargs)
    
    # 2. Local Development Fallback (SQLite)
    return create_async_engine(
        raw_url,
        echo=False,
        future=True
    )

engine = configure_database_engine()

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
