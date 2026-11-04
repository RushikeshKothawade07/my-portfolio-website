from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any, List

from app.core.database import get_db
from app.services.profile_service import get_full_profile_data

router = APIRouter(prefix="/api", tags=["Profile"])

@router.get("/profile")
async def get_profile(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    return await get_full_profile_data(db)

@router.get("/projects")
async def get_projects(db: AsyncSession = Depends(get_db)) -> List[Dict[str, Any]]:
    profile = await get_full_profile_data(db)
    return profile.get("projects", [])

@router.get("/projects/{slug}")
async def get_project(slug: str, db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    profile = await get_full_profile_data(db)
    for project in profile.get("projects", []):
        if project.get("slug") == slug or project.get("id") == slug:
            return project
    raise HTTPException(status_code=404, detail="Project not found")

@router.get("/experience")
async def get_experience(db: AsyncSession = Depends(get_db)) -> List[Dict[str, Any]]:
    profile = await get_full_profile_data(db)
    return profile.get("experiences", [])

@router.get("/skills")
async def get_skills(db: AsyncSession = Depends(get_db)) -> Dict[str, List[str]]:
    profile = await get_full_profile_data(db)
    return profile.get("skills", {})

@router.get("/certifications")
async def get_certifications(db: AsyncSession = Depends(get_db)) -> List[Dict[str, Any]]:
    profile = await get_full_profile_data(db)
    return profile.get("certifications", [])

@router.get("/education")
async def get_education(db: AsyncSession = Depends(get_db)) -> List[Dict[str, Any]]:
    profile = await get_full_profile_data(db)
    return profile.get("education", [])

@router.get("/recommendations")
async def get_recommendations(db: AsyncSession = Depends(get_db)) -> List[Dict[str, Any]]:
    profile = await get_full_profile_data(db)
    return profile.get("recommendations", [])
