import pytest

from app.core.config import settings
from app.core.database import configure_database_engine
from app.models.db_models import utcnow


def test_utcnow_matches_timezone_naive_database_columns():
    assert utcnow().tzinfo is None


def test_vercel_rejects_sqlite_database(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setattr(settings, "DATABASE_URL", "sqlite+aiosqlite:///./portfolio.db")

    with pytest.raises(RuntimeError, match="persistent PostgreSQL"):
        configure_database_engine()


@pytest.mark.asyncio
async def test_neon_url_uses_asyncpg_and_ssl(monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.setattr(
        settings,
        "DATABASE_URL",
        "postgresql://user:password@ep-example.neon.tech/portfolio?sslmode=require",
    )

    monkeypatch.setattr(
        settings,
        "DATABASE_URL",
        f"{settings.DATABASE_URL}&channel_binding=require",
    )
    engine = configure_database_engine()
    try:
        assert engine.url.drivername == "postgresql+asyncpg"
        assert "sslmode" not in engine.url.query
        assert "channel_binding" not in engine.url.query
    finally:
        await engine.dispose()
