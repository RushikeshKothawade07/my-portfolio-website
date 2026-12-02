import json
import re
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.db_models import (
    ProfileModel, ProjectModel, SkillModel, ExperienceModel,
    CertificationModel, EducationModel, RecommendationModel
)

JSON_PATH = Path(__file__).parent.parent / "knowledge_base" / "profile.json"

_MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

def _parse_period_date_token(token: str) -> int:
    lower = token.lower()
    if re.search(r"present|current|now|ongoing", lower):
        return 999912
    match = re.search(
        r"(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)?\s*(\d{4})",
        lower,
    )
    if not match:
        return 0
    year = int(match.group(2))
    month = _MONTH_MAP.get(match.group(1) or "", 12)
    return year * 100 + month

def _experience_sort_key(period: Optional[str]) -> Tuple[int, int]:
    if not period:
        return (0, 0)
    parts = re.split(r"\s*[–—-]\s*", period)
    start = _parse_period_date_token(parts[0])
    end = _parse_period_date_token(parts[1]) if len(parts) > 1 else start
    return (end, start)

def load_static_profile_json() -> Dict[str, Any]:
    with open(JSON_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

async def sync_resume_to_database(db: AsyncSession):
    """Synchronize the database with the official resume knowledge_base/profile.json."""
    data = load_static_profile_json()

    # 1. Update Profile
    result = await db.execute(select(ProfileModel).filter(ProfileModel.id == "default"))
    profile = result.scalars().first()
    if not profile:
        profile = ProfileModel(id="default")
        db.add(profile)

    profile.name = data["name"]
    profile.headline = data["headline"]
    profile.current_role = data["currentRole"]
    profile.location = data["location"]
    profile.status_indicator = data.get("statusIndicator", "Online")
    profile.years_of_experience = data.get("yearsOfExperience", "2.5+")
    profile.focus = data.get("focus", "GenAI / Systems")
    profile.summary = data["summary"]
    profile.career_direction = data["careerDirection"]
    profile.email = data["contacts"]["email"]
    profile.phone = data["contacts"].get("phone", "+91 95116 06016")
    profile.linkedin = data["contacts"]["linkedin"]
    profile.github = data["contacts"]["github"]
    profile.resume_url = data["contacts"].get("resumeUrl", "/resume.pdf")
    profile.cover_letter_url = data["contacts"].get("coverLetterUrl", "/cover-letter.pdf")
    profile.profile_links = data.get("profileLinks", [])
    profile.achievements = data.get("achievements", [])
    profile.beliefs = data.get("beliefs", [])
    profile.hero_title = data.get("heroTitle", "Thinking. Building. Delivering.")
    profile.hero_description = data.get("heroDescription", "I build production GenAI workflows, multi-agent systems, and scalable backend infrastructure that solve real-world problems.")

    # 2. Sync Projects (replace projects with official resume list)
    existing_projects = (await db.execute(select(ProjectModel))).scalars().all()
    for ep in existing_projects:
        await db.delete(ep)

    for idx, p in enumerate(data.get("projects", [])):
        project = ProjectModel(
            id=p["id"],
            slug=p["slug"],
            title=p["title"],
            tagline=p["tagline"],
            category=p.get("category", "GenAI & Systems"),
            featured=p.get("featured", True),
            problem=p["problem"],
            architecture=p["architecture"],
            technologies=p["technologies"],
            challenges=p.get("challenges", []),
            decisions=p.get("decisions", []),
            highlights=p.get("highlights", []),
            github_url=p.get("githubUrl"),
            live_url=p.get("liveUrl"),
            image_url=p.get("imageUrl"),
            order_index=idx
        )
        db.add(project)

    # 3. Sync Skills
    existing_skills = (await db.execute(select(SkillModel))).scalars().all()
    for es in existing_skills:
        await db.delete(es)

    for cat_name, skill_list in data.get("skills", {}).items():
        for idx, s in enumerate(skill_list):
            skill = SkillModel(
                category=cat_name,
                name=s,
                order_index=idx
            )
            db.add(skill)

    # 4. Sync Experiences & Internships
    existing_exps = (await db.execute(select(ExperienceModel))).scalars().all()
    for ee in existing_exps:
        await db.delete(ee)

    experiences_list = data.get("experiences", [])
    for idx, exp in enumerate(experiences_list):
        experience = ExperienceModel(
            id=exp["id"],
            company=exp["company"],
            role=exp["role"],
            period=exp["period"],
            location=exp.get("location", "India"),
            type=exp.get("type", "Full-time"),
            description=exp["description"],
            technologies=exp.get("technologies", []),
            key_contributions=exp.get("keyContributions", []),
            spotlight_project=exp.get("spotlightProject"),
            logo_url=exp.get("logoUrl"),
            order_index=idx
        )
        db.add(experience)

    for idx, intern in enumerate(data.get("internships", [])):
        internship = ExperienceModel(
            id=intern["id"],
            company=intern["company"],
            role=intern["role"],
            period=intern["period"],
            location=intern.get("location", "India"),
            type=intern.get("type", "Internship"),
            description=intern["description"],
            technologies=intern.get("technologies", []),
            key_contributions=intern.get("keyContributions", []),
            spotlight_project=intern.get("spotlightProject"),
            logo_url=intern.get("logoUrl"),
            order_index=len(experiences_list) + idx
        )
        db.add(internship)

    # 5. Sync Education
    existing_edus = (await db.execute(select(EducationModel))).scalars().all()
    for ed in existing_edus:
        await db.delete(ed)

    for idx, edu in enumerate(data.get("education", [])):
        education = EducationModel(
            id=edu.get("id") or f"edu-{idx}",
            institution=edu["institution"],
            program=edu["program"],
            degree=edu["degree"],
            period=edu["period"],
            status=edu.get("status", "Completed"),
            cgpa=edu.get("cgpa"),
            details=edu["details"],
            logo_url=edu.get("logoUrl"),
            order_index=idx
        )
        db.add(education)

    # 6. Certifications
    existing_certs = (await db.execute(select(CertificationModel))).scalars().all()
    for ec in existing_certs:
        await db.delete(ec)

    for idx, cert in enumerate(data.get("certifications", [])):
        certification = CertificationModel(
            id=cert["id"],
            name=cert["name"],
            issuer=cert["issuer"],
            issued=cert.get("issued", "Issued"),
            credential_id=cert.get("credentialId", "Verified"),
            verification_url=cert["verificationUrl"],
            status=cert.get("status", "Active"),
            badge=cert.get("badge"),
            image_url=cert.get("imageUrl"),
            order_index=idx
        )
        db.add(certification)

    # 7. Recommendations
    existing_recs = await db.execute(select(RecommendationModel))
    for er in existing_recs.scalars().all():
        await db.delete(er)

    for idx, rec in enumerate(data.get("recommendations", [])):
        recommendation = RecommendationModel(
            id=rec.get("id") or f"rec-{idx}",
            author_name=rec["authorName"],
            author_title=rec["authorTitle"],
            author_linkedin=rec.get("authorLinkedin"),
            author_avatar_url=rec.get("authorAvatarUrl"),
            connection_degree=rec.get("connectionDegree", "1st"),
            relationship=rec.get("relationship"),
            text=rec["text"],
            type=rec.get("type", "received"),
            order_index=rec.get("orderIndex", idx)
        )
        db.add(recommendation)

    await db.commit()

async def seed_database_if_empty(db: AsyncSession):
    data = load_static_profile_json()
    
    # Check if profile exists
    result = await db.execute(select(ProfileModel))
    existing_profile = result.scalars().first()
    if not existing_profile:
        await sync_resume_to_database(db)
    else:
        # Also ensure phone and cgpa are updated if missing or outdated
        updated = False
        if not getattr(existing_profile, "phone", None):
            existing_profile.phone = data["contacts"].get("phone", "+91 95116 06016")
            updated = True
        if existing_profile.email != data["contacts"]["email"]:
            existing_profile.email = data["contacts"]["email"]
            updated = True
        if existing_profile.current_role != data["currentRole"]:
            existing_profile.current_role = data["currentRole"]
            updated = True
        if existing_profile.location != data["location"]:
            existing_profile.location = data["location"]
            updated = True
        if updated:
            await db.commit()

async def get_full_profile_data(db: AsyncSession) -> Dict[str, Any]:
    static_data = load_static_profile_json()
    
    # Read dynamic data from DB
    profile_res = await db.execute(select(ProfileModel))
    profile_db = profile_res.scalars().first()

    projects_res = await db.execute(select(ProjectModel).order_by(ProjectModel.order_index))
    projects_db = projects_res.scalars().all()

    skills_res = await db.execute(select(SkillModel).order_by(SkillModel.order_index))
    skills_db = skills_res.scalars().all()

    certs_res = await db.execute(select(CertificationModel).order_by(CertificationModel.order_index))
    certs_db = certs_res.scalars().all()

    exps_res = await db.execute(select(ExperienceModel).order_by(ExperienceModel.order_index))
    experiences_db = exps_res.scalars().all()

    edu_res = await db.execute(select(EducationModel).order_by(EducationModel.order_index))
    education_db = edu_res.scalars().all()

    rec_res = await db.execute(select(RecommendationModel).order_by(RecommendationModel.order_index))
    recommendations_db = rec_res.scalars().all()

    # Build dynamic dictionary
    if profile_db:
        static_data["name"] = profile_db.name
        static_data["headline"] = profile_db.headline
        static_data["currentRole"] = profile_db.current_role
        static_data["location"] = profile_db.location
        static_data["statusIndicator"] = profile_db.status_indicator
        static_data["yearsOfExperience"] = profile_db.years_of_experience
        static_data["focus"] = getattr(profile_db, 'focus', None) or "GenAI / Systems"
        static_data["summary"] = profile_db.summary
        static_data["careerDirection"] = profile_db.career_direction
        static_data["contacts"] = {
            "email": profile_db.email,
            "phone": getattr(profile_db, 'phone', None) or static_data["contacts"].get("phone", "+91 95116 06016"),
            "linkedin": profile_db.linkedin,
            "github": profile_db.github,
            "resumeUrl": profile_db.resume_url,
            "coverLetterUrl": getattr(profile_db, 'cover_letter_url', None) or "/cover-letter.pdf"
        }
        if getattr(profile_db, 'profile_links', None) is not None:
            static_data["profileLinks"] = profile_db.profile_links
        if getattr(profile_db, 'achievements', None) is not None:
            static_data["achievements"] = profile_db.achievements
        if getattr(profile_db, 'beliefs', None) is not None:
            static_data["beliefs"] = profile_db.beliefs
        if getattr(profile_db, 'hero_title', None) is not None:
            static_data["heroTitle"] = profile_db.hero_title
        if getattr(profile_db, 'hero_description', None) is not None:
            static_data["heroDescription"] = profile_db.hero_description
        if getattr(profile_db, 'custom_sections', None) is not None:
            static_data["customSections"] = profile_db.custom_sections

    if projects_db:
        static_data["projects"] = [
            {
                "id": p.id,
                "slug": p.slug,
                "title": p.title,
                "tagline": p.tagline,
                "category": p.category,
                "featured": p.featured,
                "problem": p.problem,
                "architecture": p.architecture,
                "technologies": p.technologies or [],
                "challenges": p.challenges or [],
                "decisions": p.decisions or [],
                "highlights": p.highlights or [],
                "githubUrl": p.github_url,
                "liveUrl": p.live_url,
                "imageUrl": p.image_url
            }
            for p in projects_db
        ]

    if skills_db:
        grouped_skills: Dict[str, List[str]] = {}
        for s in skills_db:
            if s.category not in grouped_skills:
                grouped_skills[s.category] = []
            if s.name not in grouped_skills[s.category]:
                grouped_skills[s.category].append(s.name)
        static_data["skills"] = grouped_skills

    if certs_db:
        static_data["certifications"] = [
            {
                "id": c.id,
                "name": c.name,
                "issuer": c.issuer,
                "issued": c.issued,
                "credentialId": c.credential_id,
                "verificationUrl": c.verification_url,
                "status": c.status,
                "badge": c.badge,
                "imageUrl": getattr(c, "image_url", None)
            }
            for c in certs_db
        ]

    if experiences_db:
        full_time_list = []
        internship_list = []
        static_exp_map = {
            se.get("id"): se
            for se in (static_data.get("experiences", []) + static_data.get("internships", []))
        }
        for e in experiences_db:
            matched_static = static_exp_map.get(e.id, {})
            item = {
                "id": e.id,
                "company": e.company,
                "role": e.role,
                "period": e.period,
                "location": e.location,
                "type": e.type,
                "description": e.description,
                "technologies": e.technologies or [],
                "keyContributions": e.key_contributions or [],
                "projects": matched_static.get("projects"),
                "technicalApproach": matched_static.get("technicalApproach"),
                "exampleUseCase": matched_static.get("exampleUseCase"),
                "spotlightProject": e.spotlight_project,
                "logoUrl": e.logo_url
            }
            if e.type and "intern" in e.type.lower():
                internship_list.append(item)
            else:
                full_time_list.append(item)
        full_time_list.sort(key=lambda x: _experience_sort_key(x.get("period")), reverse=True)
        internship_list.sort(key=lambda x: _experience_sort_key(x.get("period")), reverse=True)
        static_data["experiences"] = full_time_list
        static_data["internships"] = internship_list
    else:
        static_data["experiences"] = sorted(
            static_data.get("experiences", []),
            key=lambda x: _experience_sort_key(x.get("period")),
            reverse=True,
        )
        static_data["internships"] = sorted(
            static_data.get("internships", []),
            key=lambda x: _experience_sort_key(x.get("period")),
            reverse=True,
        )

    if education_db:
        static_data["education"] = [
            {
                "id": edu.id,
                "institution": edu.institution,
                "program": edu.program,
                "degree": edu.degree,
                "period": edu.period,
                "status": edu.status,
                "cgpa": getattr(edu, "cgpa", None),
                "details": edu.details,
                "logoUrl": edu.logo_url
            }
            for edu in education_db
        ]

    if recommendations_db:
        static_data["recommendations"] = [
            {
                "id": r.id,
                "authorName": r.author_name,
                "authorTitle": r.author_title,
                "authorLinkedin": r.author_linkedin,
                "authorAvatarUrl": r.author_avatar_url,
                "connectionDegree": r.connection_degree or "1st",
                "relationship": r.relationship,
                "text": r.text,
                "type": r.type or "received",
                "orderIndex": r.order_index,
                "createdAt": r.created_at.isoformat() if r.created_at else None
            }
            for r in recommendations_db
        ]

    return static_data
