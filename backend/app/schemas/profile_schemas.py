from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class ContactInfo(BaseModel):
    email: str
    phone: Optional[str] = "+91 95116 06016"
    linkedin: str
    github: str
    resumeUrl: str
    coverLetterUrl: Optional[str] = "/cover-letter.pdf"

class BeliefItem(BaseModel):
    number: str
    title: str
    description: str

class SpotlightProject(BaseModel):
    name: str
    summary: str
    highlights: List[str]

class ExperienceSchema(BaseModel):
    id: str
    company: str
    role: str
    period: str
    location: str = "India"
    type: str = "Full-time"
    description: str
    technologies: List[str]
    keyContributions: List[str] = Field(default_factory=list)
    technicalApproach: Optional[List[str]] = None
    exampleUseCase: Optional[Dict[str, Any]] = None
    spotlightProject: Optional[SpotlightProject] = None
    logoUrl: Optional[str] = None

class ProjectSchema(BaseModel):
    id: str
    slug: str
    title: str
    tagline: str
    category: str
    featured: bool = True
    problem: str
    architecture: str
    technologies: List[str]
    challenges: List[str] = Field(default_factory=list)
    decisions: List[str] = Field(default_factory=list)
    highlights: List[str] = Field(default_factory=list)
    githubUrl: Optional[str] = None
    liveUrl: Optional[str] = None
    imageUrl: Optional[str] = None

class CertificationSchema(BaseModel):
    id: str
    name: str
    issuer: str
    issued: str = "Issued"
    credentialId: str = "Verified"
    verificationUrl: str
    status: str = "Active"
    badge: Optional[str] = None

class EducationSchema(BaseModel):
    id: Optional[str] = None
    institution: str
    program: str
    degree: str
    period: str
    status: str
    details: str
    cgpa: Optional[str] = None
    logoUrl: Optional[str] = None

class RecommendationSchema(BaseModel):
    id: str
    authorName: str
    authorTitle: str
    authorLinkedin: Optional[str] = None
    authorAvatarUrl: Optional[str] = None
    connectionDegree: Optional[str] = "1st"
    relationship: Optional[str] = None
    text: str
    type: str = "received"
    orderIndex: Optional[int] = 0
    createdAt: Optional[datetime] = None

class AchievementSchema(BaseModel):
    title: str
    rank: str
    description: str

class CurrentlyExploringItem(BaseModel):
    topic: str
    focus: str

class ProfileSchema(BaseModel):
    name: str
    headline: str
    currentRole: str
    location: str
    statusIndicator: str
    yearsOfExperience: str
    focus: Optional[str] = "GenAI / Systems"
    summary: str
    careerDirection: str
    contacts: ContactInfo
    beliefs: List[BeliefItem]
    experiences: List[ExperienceSchema]
    internships: Optional[List[ExperienceSchema]] = Field(default_factory=list)
    projects: List[ProjectSchema]
    skills: Dict[str, List[str]]
    education: List[EducationSchema]
    achievements: List[AchievementSchema]
    certifications: List[CertificationSchema]
    recommendations: Optional[List[RecommendationSchema]] = Field(default_factory=list)
    currentlyExploring: List[CurrentlyExploringItem]

# Request / Response for Chat
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=1000)
    history: Optional[List[Dict[str, str]]] = Field(default_factory=list)

class ChatResponse(BaseModel):
    reply: str
    provider: str
    sources: Optional[List[str]] = Field(default_factory=list)

# Request / Response for Contact Form
class ContactFormRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=10, max_length=3000)
    honeypot: Optional[str] = "" # Anti-spam trap: bots filling this will be silently dropped

class ContactFormResponse(BaseModel):
    success: bool
    message: str

# Admin Schemas
class AdminAuthRequest(BaseModel):
    key: str

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    headline: Optional[str] = None
    currentRole: Optional[str] = None
    location: Optional[str] = None
    yearsOfExperience: Optional[str] = None
    focus: Optional[str] = None
    statusIndicator: Optional[str] = None
    summary: Optional[str] = None
    careerDirection: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    resumeUrl: Optional[str] = None
    coverLetterUrl: Optional[str] = None
    profileLinks: Optional[List[Dict[str, Any]]] = None
    achievements: Optional[List[Dict[str, Any]]] = None
    beliefs: Optional[List[Dict[str, Any]]] = None
    heroTitle: Optional[str] = None
    heroDescription: Optional[str] = None
    customSections: Optional[Dict[str, Any]] = None

class CreateEducationRequest(BaseModel):
    id: Optional[str] = None
    institution: str
    program: str
    degree: str
    period: str
    status: str = "Completed"
    details: str
    cgpa: Optional[str] = None
    logoUrl: Optional[str] = None

class UpdateEducationRequest(BaseModel):
    institution: Optional[str] = None
    program: Optional[str] = None
    degree: Optional[str] = None
    period: Optional[str] = None
    status: Optional[str] = None
    details: Optional[str] = None
    cgpa: Optional[str] = None
    logoUrl: Optional[str] = None

class CreateRecommendationRequest(BaseModel):
    id: Optional[str] = None
    authorName: str
    authorTitle: str
    authorLinkedin: Optional[str] = None
    authorAvatarUrl: Optional[str] = None
    connectionDegree: Optional[str] = "1st"
    relationship: Optional[str] = None
    text: str
    type: str = "received"
    orderIndex: Optional[int] = 0

class UpdateRecommendationRequest(BaseModel):
    authorName: Optional[str] = None
    authorTitle: Optional[str] = None
    authorLinkedin: Optional[str] = None
    authorAvatarUrl: Optional[str] = None
    connectionDegree: Optional[str] = None
    relationship: Optional[str] = None
    text: Optional[str] = None
    type: Optional[str] = None
    orderIndex: Optional[int] = None

class CreateSkillRequest(BaseModel):
    category: str
    name: str

class CreateProjectRequest(BaseModel):
    title: str
    slug: str
    tagline: str
    category: str = "GenAI & Systems"
    problem: str
    architecture: str
    technologies: List[str]
    challenges: List[str] = Field(default_factory=list)
    decisions: List[str] = Field(default_factory=list)
    highlights: List[str] = Field(default_factory=list)
    githubUrl: Optional[str] = None
    liveUrl: Optional[str] = None
    imageUrl: Optional[str] = None

class UpdateProjectRequest(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    tagline: Optional[str] = None
    category: Optional[str] = None
    problem: Optional[str] = None
    architecture: Optional[str] = None
    technologies: Optional[List[str]] = None
    challenges: Optional[List[str]] = None
    decisions: Optional[List[str]] = None
    highlights: Optional[List[str]] = None
    githubUrl: Optional[str] = None
    liveUrl: Optional[str] = None
    imageUrl: Optional[str] = None

class ReorderProjectsRequest(BaseModel):
    project_ids: List[str]

class UpdateSkillRequest(BaseModel):
    oldName: str
    newName: str
    category: Optional[str] = None

class UpdateCertificationRequest(BaseModel):
    name: Optional[str] = None
    issuer: Optional[str] = None
    issued: Optional[str] = None
    credentialId: Optional[str] = None
    verificationUrl: Optional[str] = None
    status: Optional[str] = None
    badge: Optional[str] = None
    imageUrl: Optional[str] = None

class CreateCertificationRequest(BaseModel):
    id: str
    name: str
    issuer: str
    issued: str = "Issued"
    credentialId: str = "Verified"
    verificationUrl: str
    status: str = "Active"
    badge: Optional[str] = None
    imageUrl: Optional[str] = None

class CreateExperienceRequest(BaseModel):
    id: Optional[str] = None
    company: str
    role: str
    period: str
    location: str = "India"
    type: str = "Full-time"
    description: str
    technologies: List[str] = Field(default_factory=list)
    keyContributions: List[str] = Field(default_factory=list)
    spotlightProject: Optional[SpotlightProject] = None
    logoUrl: Optional[str] = None

class UpdateExperienceRequest(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    period: Optional[str] = None
    location: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    technologies: Optional[List[str]] = None
    keyContributions: Optional[List[str]] = None
    spotlightProject: Optional[SpotlightProject] = None
    logoUrl: Optional[str] = None
