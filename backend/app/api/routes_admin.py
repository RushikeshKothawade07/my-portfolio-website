import os
import re
import time
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Header, UploadFile, File, Form
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict, Any, Optional

from app.core.config import settings
from app.core.database import get_db
from app.models.db_models import (
    ProfileModel, ProjectModel, SkillModel, ExperienceModel, CertificationModel, ContactMessageModel
)
from app.schemas.profile_schemas import (
    AdminAuthRequest, CreateProjectRequest, UpdateProjectRequest, CreateSkillRequest, UpdateSkillRequest,
    CreateCertificationRequest, UpdateCertificationRequest, UpdateProfileRequest, CreateExperienceRequest, UpdateExperienceRequest
)
from app.services.storage_service import upload_persistent_file

router = APIRouter(prefix="/api/admin", tags=["Admin Management"])

def require_admin_secret():
    if not settings.ADMIN_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Admin access is not configured")

def get_frontend_projects_dir() -> Path:
    frontend_dir = Path(__file__).resolve().parent.parent.parent.parent / "frontend" / "public" / "projects"
    frontend_dir.mkdir(parents=True, exist_ok=True)
    return frontend_dir

def get_frontend_logos_dir() -> Path:
    frontend_dir = Path(__file__).resolve().parent.parent.parent.parent / "frontend" / "public" / "logos"
    frontend_dir.mkdir(parents=True, exist_ok=True)
    return frontend_dir

def get_frontend_certificates_dir() -> Path:
    frontend_dir = Path(__file__).resolve().parent.parent.parent.parent / "frontend" / "public" / "certificates"
    frontend_dir.mkdir(parents=True, exist_ok=True)
    return frontend_dir

def get_frontend_uploads_dir() -> Path:
    frontend_dir = Path(__file__).resolve().parent.parent.parent.parent / "frontend" / "public" / "uploads"
    frontend_dir.mkdir(parents=True, exist_ok=True)
    return frontend_dir

def verify_admin_key(x_admin_key: str = Header(None)):
    require_admin_secret()
    if not x_admin_key or x_admin_key != settings.ADMIN_SECRET_KEY:
        raise HTTPException(status_code=401, detail="Invalid admin authorization key")
    return True

@router.post("/verify")
async def verify_key(payload: AdminAuthRequest):
    require_admin_secret()
    if payload.key == settings.ADMIN_SECRET_KEY:
        return {"authenticated": True}
    raise HTTPException(status_code=401, detail="Invalid admin key")

# Project CRUD
@router.post("/projects")
async def add_project(
    p: CreateProjectRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    existing = await db.execute(select(ProjectModel).where(ProjectModel.slug == p.slug))
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="Project with this slug already exists.")
    
    new_project = ProjectModel(
        id=p.slug,
        slug=p.slug,
        title=p.title,
        tagline=p.tagline,
        category=p.category,
        featured=True,
        problem=p.problem,
        architecture=p.architecture,
        technologies=p.technologies,
        challenges=p.challenges,
        decisions=p.decisions,
        highlights=p.highlights,
        github_url=p.githubUrl,
        live_url=p.liveUrl,
        image_url=p.imageUrl
    )
    db.add(new_project)
    await db.commit()
    return {"success": True, "project_id": new_project.id}

@router.put("/projects/{project_id}")
async def update_project(
    project_id: str,
    p: UpdateProjectRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(
        select(ProjectModel).where(
            (ProjectModel.id == project_id) | (ProjectModel.slug == project_id)
        )
    )
    proj = res.scalars().first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if p.title is not None:
        proj.title = p.title
    if p.slug is not None:
        proj.slug = p.slug
    if p.tagline is not None:
        proj.tagline = p.tagline
    if p.category is not None:
        proj.category = p.category
    if p.problem is not None:
        proj.problem = p.problem
    if p.architecture is not None:
        proj.architecture = p.architecture
    if p.technologies is not None:
        proj.technologies = p.technologies
    if p.challenges is not None:
        proj.challenges = p.challenges
    if p.decisions is not None:
        proj.decisions = p.decisions
    if p.highlights is not None:
        proj.highlights = p.highlights
    if p.githubUrl is not None:
        proj.github_url = p.githubUrl
    if p.liveUrl is not None:
        proj.live_url = p.liveUrl
    if p.imageUrl is not None:
        proj.image_url = p.imageUrl
        
    await db.commit()
    await db.refresh(proj)
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {
        "success": True,
        "project": {
            "id": proj.id,
            "slug": proj.slug,
            "title": proj.title,
            "imageUrl": proj.image_url
        }
    }

@router.post("/projects/{project_id}/upload-image")
async def upload_project_image(
    project_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(
        select(ProjectModel).where(
            (ProjectModel.id == project_id) | (ProjectModel.slug == project_id)
        )
    )
    proj = res.scalars().first()
    if not proj:
        raise HTTPException(status_code=404, detail=f"Project '{project_id}' not found")
    
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid image format. Supported formats: PNG, JPG, JPEG, WEBP, SVG, GIF."
        )
    
    contents = await file.read()
    if len(contents) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image file exceeds 15MB limit.")
    
    filename = f"{proj.slug}{ext}"
    uploaded_url = await upload_persistent_file(
        contents=contents,
        filename=filename,
        content_type=file.content_type or "image/png",
        subfolder="projects"
    )
    
    # Store image URL in DB for permanent access
    proj.image_url = uploaded_url
    await db.commit()
    await db.refresh(proj)
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {
        "success": True,
        "imageUrl": proj.image_url,
        "filename": filename,
        "projectId": proj.id,
        "message": f"Successfully uploaded screenshot for {proj.title}."
    }

@router.post("/upload-image")
async def upload_general_image(
    file: UploadFile = File(...),
    slug: Optional[str] = Form(None),
    authorized: bool = Depends(verify_admin_key)
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid image format. Supported formats: PNG, JPG, JPEG, WEBP, SVG, GIF."
        )
    
    contents = await file.read()
    if len(contents) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image file exceeds 15MB limit.")
    
    clean_slug = re.sub(r'[^a-zA-Z0-9_-]', '', slug) if slug else f"project_{int(time.time())}_{uuid.uuid4().hex[:6]}"
    filename = f"{clean_slug}{ext}"
    uploaded_url = await upload_persistent_file(
        contents=contents,
        filename=filename,
        content_type=file.content_type or "image/png",
        subfolder="projects"
    )
        
    return {
        "success": True,
        "imageUrl": uploaded_url,
        "filename": filename
    }

@router.delete("/projects/{project_id}")
async def delete_project(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    existing = await db.execute(select(ProjectModel).where(ProjectModel.id == project_id))
    proj = existing.scalars().first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    await db.delete(proj)
    await db.commit()
    return {"success": True, "message": "Project deleted"}

# Skill CRUD
@router.post("/skills")
async def add_skill(
    s: CreateSkillRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    new_skill = SkillModel(
        category=s.category.strip(),
        name=s.name.strip()
    )
    db.add(new_skill)
    await db.commit()
    await db.refresh(new_skill)
    return {"success": True, "skill_id": new_skill.id}

@router.put("/skills")
async def update_skill(
    s: UpdateSkillRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    existing = await db.execute(select(SkillModel).where(SkillModel.name == s.oldName))
    skills = existing.scalars().all()
    if not skills:
        raise HTTPException(status_code=404, detail=f"Skill '{s.oldName}' not found")
    for skill in skills:
        skill.name = s.newName.strip()
        if s.category:
            skill.category = s.category.strip()
    await db.commit()
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {"success": True, "message": f"Updated skill '{s.oldName}' to '{s.newName}'"}

@router.delete("/skills/{skill_name}")
async def delete_skill(
    skill_name: str,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    existing = await db.execute(select(SkillModel).where(SkillModel.name == skill_name))
    skills = existing.scalars().all()
    if not skills:
        raise HTTPException(status_code=404, detail="Skill not found")
    for s in skills:
        await db.delete(s)
    await db.commit()
    return {"success": True, "message": f"Deleted skill {skill_name}"}

# Experience CRUD
@router.post("/experiences")
async def add_experience(
    e: CreateExperienceRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    exp_id = e.id or (e.company.lower().replace(" ", "-") + "-" + e.role.lower().replace(" ", "-"))[:50]
    new_exp = ExperienceModel(
        id=exp_id,
        company=e.company,
        role=e.role,
        period=e.period,
        location=e.location,
        type=e.type,
        description=e.description,
        technologies=e.technologies,
        key_contributions=e.keyContributions,
        spotlight_project=e.spotlightProject.dict() if e.spotlightProject else None,
        logo_url=e.logoUrl
    )
    db.add(new_exp)
    await db.commit()
    await db.refresh(new_exp)
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {"success": True, "experience_id": new_exp.id}

@router.put("/experiences/{exp_id}")
async def update_experience(
    exp_id: str,
    e: UpdateExperienceRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(select(ExperienceModel).where(ExperienceModel.id == exp_id))
    exp = res.scalars().first()
    if not exp:
        raise HTTPException(status_code=404, detail="Experience record not found")
        
    if e.company is not None:
        exp.company = e.company
    if e.role is not None:
        exp.role = e.role
    if e.period is not None:
        exp.period = e.period
    if e.location is not None:
        exp.location = e.location
    if e.type is not None:
        exp.type = e.type
    if e.description is not None:
        exp.description = e.description
    if e.technologies is not None:
        exp.technologies = e.technologies
    if e.keyContributions is not None:
        exp.key_contributions = e.keyContributions
    if e.spotlightProject is not None:
        exp.spotlight_project = e.spotlightProject.dict() if e.spotlightProject else None
    if e.logoUrl is not None:
        exp.logo_url = e.logoUrl
        
    await db.commit()
    await db.refresh(exp)
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {"success": True, "experience": {"id": exp.id, "company": exp.company, "logoUrl": exp.logo_url}}

@router.delete("/experiences/{exp_id}")
async def delete_experience(
    exp_id: str,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(select(ExperienceModel).where(ExperienceModel.id == exp_id))
    exp = res.scalars().first()
    if not exp:
        raise HTTPException(status_code=404, detail="Experience record not found")
    await db.delete(exp)
    await db.commit()
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {"success": True, "message": f"Deleted experience {exp_id}"}

@router.post("/experiences/{exp_id}/upload-logo")
async def upload_experience_logo(
    exp_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(select(ExperienceModel).where(ExperienceModel.id == exp_id))
    exp = res.scalars().first()
    if not exp:
        raise HTTPException(status_code=404, detail=f"Experience '{exp_id}' not found")
        
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp", ".svg"]:
        raise HTTPException(status_code=400, detail="Invalid logo format. Allowed: PNG, JPG, JPEG, WEBP, SVG.")
        
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Logo file exceeds 10MB limit.")
        
    clean_id = re.sub(r'[^a-zA-Z0-9_-]', '', exp.id)
    filename = f"{clean_id}{ext}"
    uploaded_url = await upload_persistent_file(
        contents=contents,
        filename=filename,
        content_type=file.content_type or "image/png",
        subfolder="logos"
    )
        
    exp.logo_url = uploaded_url
    await db.commit()
    await db.refresh(exp)
    
    return {
        "success": True,
        "logoUrl": exp.logo_url,
        "filename": filename,
        "message": f"Successfully updated logo for {exp.company}"
    }

# Certification CRUD
@router.post("/certifications")
async def add_certification(
    c: CreateCertificationRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    new_cert = CertificationModel(
        id=c.id,
        name=c.name,
        issuer=c.issuer,
        issued=c.issued,
        credential_id=c.credentialId,
        verification_url=c.verificationUrl,
        status=c.status,
        badge=c.badge,
        image_url=c.imageUrl
    )
    db.add(new_cert)
    await db.commit()
    return {"success": True, "cert_id": new_cert.id}

@router.put("/certifications/{cert_id}")
async def update_certification(
    cert_id: str,
    c: UpdateCertificationRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    existing = await db.execute(select(CertificationModel).where(CertificationModel.id == cert_id))
    cert = existing.scalars().first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certification not found")
        
    if c.name is not None:
        cert.name = c.name
    if c.issuer is not None:
        cert.issuer = c.issuer
    if c.issued is not None:
        cert.issued = c.issued
    if c.credentialId is not None:
        cert.credential_id = c.credentialId
    if c.verificationUrl is not None:
        cert.verification_url = c.verificationUrl
    if c.status is not None:
        cert.status = c.status
    if c.badge is not None:
        cert.badge = c.badge
    if c.imageUrl is not None:
        cert.image_url = c.imageUrl
        
    await db.commit()
    await db.refresh(cert)
    return {"success": True, "certification_id": cert.id}

@router.delete("/certifications/{cert_id}")
async def delete_certification(
    cert_id: str,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    existing = await db.execute(select(CertificationModel).where(CertificationModel.id == cert_id))
    cert = existing.scalars().first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certification not found")
    await db.delete(cert)
    await db.commit()
    return {"success": True, "message": "Certification deleted"}

@router.post("/certifications/{cert_id}/upload-image")
async def upload_certification_image(
    cert_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(select(CertificationModel).where(CertificationModel.id == cert_id))
    cert = res.scalars().first()
    if not cert:
        raise HTTPException(status_code=404, detail=f"Certification '{cert_id}' not found")
        
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp", ".svg"]:
        raise HTTPException(status_code=400, detail="Invalid image format. Allowed: PNG, JPG, JPEG, WEBP, SVG.")
        
    contents = await file.read()
    if len(contents) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 15MB limit.")
        
    clean_id = re.sub(r'[^a-zA-Z0-9_-]', '', cert.id)
    filename = f"{clean_id}{ext}"
    uploaded_url = await upload_persistent_file(
        contents=contents,
        filename=filename,
        content_type=file.content_type or "image/png",
        subfolder="certificates"
    )
        
    cert.image_url = uploaded_url
    await db.commit()
    await db.refresh(cert)
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {
        "success": True,
        "imageUrl": cert.image_url,
        "filename": filename,
        "message": f"Successfully updated image for {cert.name}"
    }

# Upload general file (images, certificates, awards, logos, resumes, cover letters)
@router.post("/upload-file")
async def upload_file(
    file: UploadFile = File(...),
    doc_type: Optional[str] = Form(None),
    authorized: bool = Depends(verify_admin_key)
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".pdf"]:
        raise HTTPException(
            status_code=400,
            detail="Supported formats: PNG, JPG, JPEG, WEBP, SVG, GIF, PDF."
        )
    
    contents = await file.read()
    if len(contents) > 25 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 25MB limit.")
    
    timestamp = int(time.time())
    
    # Direct replacement for main PDF documents
    if doc_type == "resume" and ext == ".pdf":
        uploaded_url = await upload_persistent_file(
            contents=contents,
            filename=f"resume_{timestamp}.pdf",
            content_type="application/pdf",
            subfolder="documents"
        )
        return {
            "success": True,
            "url": uploaded_url,
            "filename": "resume.pdf"
        }
        
    if doc_type == "cover_letter" and ext == ".pdf":
        uploaded_url = await upload_persistent_file(
            contents=contents,
            filename=f"cover_letter_{timestamp}.pdf",
            content_type="application/pdf",
            subfolder="documents"
        )
        return {
            "success": True,
            "url": uploaded_url,
            "filename": "cover-letter.pdf"
        }
    
    clean_stem = re.sub(r'[^a-zA-Z0-9_-]', '', Path(file.filename or "file").stem)[:40]
    filename = f"{clean_stem}_{timestamp}{ext}"
    uploaded_url = await upload_persistent_file(
        contents=contents,
        filename=filename,
        content_type=file.content_type or "application/octet-stream",
        subfolder="uploads"
    )
        
    return {
        "success": True,
        "url": uploaded_url,
        "filename": filename
    }

# Update Profile headline/summary/status/beliefs/links/achievements
@router.put("/profile")
async def update_profile(
    p: UpdateProfileRequest,
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(select(ProfileModel))
    profile = res.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    if p.name is not None:
        profile.name = p.name
    if p.headline is not None:
        profile.headline = p.headline
    if p.currentRole is not None:
        profile.current_role = p.currentRole
    if p.location is not None:
        profile.location = p.location
    if p.yearsOfExperience is not None:
        profile.years_of_experience = p.yearsOfExperience
    if p.statusIndicator is not None:
        profile.status_indicator = p.statusIndicator
    if p.summary is not None:
        profile.summary = p.summary
    if p.careerDirection is not None:
        profile.career_direction = p.careerDirection
    if p.email is not None:
        profile.email = p.email
    if p.linkedin is not None:
        profile.linkedin = p.linkedin
    if p.github is not None:
        profile.github = p.github
    if p.resumeUrl is not None:
        profile.resume_url = p.resumeUrl
    if p.coverLetterUrl is not None:
        profile.cover_letter_url = p.coverLetterUrl
    if p.profileLinks is not None:
        profile.profile_links = p.profileLinks
    if p.achievements is not None:
        profile.achievements = p.achievements
    if p.beliefs is not None:
        profile.beliefs = p.beliefs
    if p.heroTitle is not None:
        profile.hero_title = p.heroTitle
    if p.heroDescription is not None:
        profile.hero_description = p.heroDescription
    if p.customSections is not None:
        profile.custom_sections = p.customSections

    await db.commit()
    
    try:
        from app.services.chatbot_service import reload_rag_knowledge_base
        reload_rag_knowledge_base()
    except Exception:
        pass
        
    return {"success": True, "message": "Profile updated successfully"}

# View Contact Messages
@router.get("/messages")
async def list_messages(
    db: AsyncSession = Depends(get_db),
    authorized: bool = Depends(verify_admin_key)
):
    res = await db.execute(select(ContactMessageModel).order_by(ContactMessageModel.created_at.desc()))
    messages = res.scalars().all()
    return [
        {
            "id": m.id,
            "name": m.name,
            "email": m.email,
            "subject": m.subject,
            "message": m.message,
            "createdAt": m.created_at.isoformat() if m.created_at else None,
            "isRead": m.is_read
        }
        for m in messages
    ]
