import asyncio
import sys
sys.path.append('.')
from app.core.database import AsyncSessionLocal
from app.services.profile_service import sync_resume_to_database

async def main():
    async with AsyncSessionLocal() as session:
        await sync_resume_to_database(session)
        print("Database successfully synchronized with profile.json!")

if __name__ == "__main__":
    asyncio.run(main())
