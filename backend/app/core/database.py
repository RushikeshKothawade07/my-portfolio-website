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
            "Vercel deployments require a persistent PostgreSQL DATABASE_URL; SQLite is not supported."
        )
    
    # 1. PostgreSQL (Neon Serverless)
    is_postgres = (
        raw_url.startswith("postgres://") or
        raw_url.startswith("postgresql://") or
        "neon.tech" in raw_url or
        "postgresql+asyncpg" in raw_url
    )
    
    if is_postgres:
        # Standard asyncpg driver for Neon PostgreSQL
        db_url = re.sub(r'^(postgres(?:ql)?(?:\+[a-z0-9_]+)?:\/\/)', 'postgresql+asyncpg://', raw_url)
        
        connect_args = {}
        parsed = urlparse(db_url)
        query_params = parse_qs(parsed.query)
        
        # asyncpg requires SSL directly in connect_args, not as ?sslmode= in the query string
        if (
            "sslmode" in query_params
            or "ssl" in query_params
            or "channel_binding" in query_params
            or "neon.tech" in db_url
        ):
            query_params.pop("sslmode", None)
            query_params.pop("ssl", None)
            query_params.pop("channel_binding", None)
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
                
        return create_async_engine(
            db_url,
            connect_args=connect_args,
            pool_pre_ping=True,
            pool_recycle=300,
            future=True,
        )
    
    # 2. Local Development (SQLite)
    return create_async_engine(
        raw_url,
        echo=False,
        future=True,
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
