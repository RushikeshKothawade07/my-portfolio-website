import os
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from app.core.config import settings

def configure_database_engine():
    raw_url = settings.DATABASE_URL.strip()
    
    # 1. Normalize Postgres driver scheme for Async SQLAlchemy
    if raw_url.startswith("postgres://"):
        db_url = "postgresql+asyncpg://" + raw_url[len("postgres://"):]
    elif raw_url.startswith("postgresql://"):
        db_url = "postgresql+asyncpg://" + raw_url[len("postgresql://"):]
    else:
        db_url = raw_url
        
    connect_args = {}
    engine_kwargs = {
        "echo": False,
        "future": True,
    }
    
    # 2. Configure for PostgreSQL (Neon Serverless)
    if "postgresql+asyncpg" in db_url:
        parsed = urlparse(db_url)
        query_params = parse_qs(parsed.query)
        
        # asyncpg requires SSL directly in connect_args, not as ?sslmode= in the query string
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
