import os
import pytest_asyncio
from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.services.profile_service import seed_database_if_empty

os.environ.setdefault("ADMIN_SECRET_KEY", "test-admin-secret")
settings.ADMIN_SECRET_KEY = "test-admin-secret"

@pytest_asyncio.fixture(autouse=True, scope="function")
async def setup_test_db():
    settings.ADMIN_SECRET_KEY = "test-admin-secret"
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        await seed_database_if_empty(session)
    yield
