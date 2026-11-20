import datetime
from sqlalchemy import Column, String, Text, Boolean, Integer, DateTime, JSON
from app.core.database import Base

def utcnow():
    return datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)

class ProfileModel(Base):
    __tablename__ = "profiles"

    id = Column(String(50), primary_key=True, default="default")
    name = Column(String(100), nullable=False)
    headline = Column(String(255), nullable=False)
    current_role = Column(String(150), nullable=False)
    location = Column(String(100), nullable=False)
    status_indicator = Column(String(200), default="Open to exciting engineering opportunities")
    years_of_experience = Column(String(50), default="2.5+")
    focus = Column(String(100), default="GenAI / Systems")
    summary = Column(Text, nullable=False)
    career_direction = Column(Text, nullable=False)
    email = Column(String(150), nullable=False)
    phone = Column(String(50), default="+91 95116 06016")
    linkedin = Column(String(255), nullable=False)
    github = Column(String(255), nullable=False)
    resume_url = Column(String(255), default="/resume.pdf")
    cover_letter_url = Column(String(255), default="/cover-letter.pdf")
    profile_links = Column(JSON, nullable=True) # Engineering Footprint & Social links
    achievements = Column(JSON, nullable=True) # Competitive awards & honors
    beliefs = Column(JSON, nullable=True) # Engineering philosophy & beliefs
    hero_title = Column(String(255), nullable=True)
    hero_description = Column(Text, nullable=True)
    custom_sections = Column(JSON, nullable=True)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

class ProjectModel(Base):
    __tablename__ = "projects"

    id = Column(String(100), primary_key=True)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False)
    tagline = Column(Text, nullable=False)
    category = Column(String(100), default="GenAI & Systems")
    featured = Column(Boolean, default=True)
    problem = Column(Text, nullable=False)
    architecture = Column(Text, nullable=False)
    technologies = Column(JSON, default=list) # List of strings
    challenges = Column(JSON, default=list) # List of strings
    decisions = Column(JSON, default=list) # List of strings
    highlights = Column(JSON, default=list) # List of strings
    github_url = Column(String(255), nullable=True)
    live_url = Column(String(255), nullable=True)
    image_url = Column(String(500), nullable=True)
    order_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=utcnow)

class SkillModel(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, autoincrement=True)
    category = Column(String(100), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    order_index = Column(Integer, default=0)

class ExperienceModel(Base):
    __tablename__ = "experiences"

    id = Column(String(100), primary_key=True)
    company = Column(String(150), nullable=False)
    role = Column(String(150), nullable=False)
    period = Column(String(100), nullable=False)
    location = Column(String(100), default="India")
    type = Column(String(50), default="Full-time")
    description = Column(Text, nullable=False)
    technologies = Column(JSON, default=list)
    key_contributions = Column(JSON, default=list)
    spotlight_project = Column(JSON, nullable=True)
    logo_url = Column(String(500), nullable=True)
    order_index = Column(Integer, default=0)

class CertificationModel(Base):
    __tablename__ = "certifications"

    id = Column(String(100), primary_key=True)
    name = Column(String(200), nullable=False)
    issuer = Column(String(150), nullable=False)
    issued = Column(String(100), default="Issued")
    credential_id = Column(String(150), default="Verified")
    verification_url = Column(String(255), nullable=False)
    status = Column(String(50), default="Active")
    badge = Column(String(50), nullable=True)
    image_url = Column(String(500), nullable=True)
    order_index = Column(Integer, default=0)

class EducationModel(Base):
    __tablename__ = "education"

    id = Column(String(100), primary_key=True)
    institution = Column(String(200), nullable=False)
    program = Column(String(200), nullable=False)
    degree = Column(String(200), nullable=False)
    period = Column(String(100), nullable=False)
    status = Column(String(50), default="Completed")
    details = Column(Text, nullable=False)
    cgpa = Column(String(50), nullable=True)
    logo_url = Column(String(500), nullable=True)
    order_index = Column(Integer, default=0)

class RecommendationModel(Base):
    __tablename__ = "recommendations"

    id = Column(String(100), primary_key=True)
    author_name = Column(String(150), nullable=False)
    author_title = Column(String(200), nullable=False)
    author_linkedin = Column(String(255), nullable=True)
    author_avatar_url = Column(String(500), nullable=True)
    connection_degree = Column(String(50), default="1st")
    relationship = Column(String(255), nullable=True)
    text = Column(Text, nullable=False)
    type = Column(String(50), default="received") # "received" or "given"
    order_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=utcnow)

class ContactMessageModel(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    subject = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    ip_address = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=utcnow)
