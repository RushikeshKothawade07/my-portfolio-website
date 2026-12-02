export interface ContactInfo {
  email: string;
  phone?: string;
  linkedin: string;
  github: string;
  resumeUrl: string;
  coverLetterUrl?: string;
}

export interface BeliefItem {
  number: string;
  title: string;
  description: string;
}

export interface SpotlightProject {
  name: string;
  summary: string;
  highlights: string[];
}

export interface ExperienceProject {
  title: string;
  badge?: string;
  bullets: string[];
}

export interface ExperienceUseCaseExtractionItem {
  label: string;
  value: string;
}

export interface ExperienceExampleUseCase {
  input: string;
  extraction: ExperienceUseCaseExtractionItem[];
  symbolic: string;
  application: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  type: string;
  description: string;
  technologies: string[];
  keyContributions: string[];
  projects?: ExperienceProject[];
  technicalApproach?: string[];
  exampleUseCase?: ExperienceExampleUseCase;
  spotlightProject?: SpotlightProject;
  logoUrl?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  featured: boolean;
  problem: string;
  architecture: string;
  technologies: string[];
  challenges: string[];
  decisions: string[];
  highlights: string[];
  githubUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issued: string;
  credentialId: string;
  verificationUrl: string;
  status: string;
  badge?: string;
  imageUrl?: string;
}

export interface Education {
  id?: string;
  institution: string;
  program: string;
  degree: string;
  period: string;
  status: string;
  cgpa?: string;
  details: string;
  logoUrl?: string;
}

export interface Recommendation {
  id: string;
  authorName: string;
  authorTitle: string;
  authorLinkedin?: string;
  authorAvatarUrl?: string;
  connectionDegree?: string;
  relationship?: string;
  text: string;
  type: "received" | "given";
  orderIndex?: number;
  createdAt?: string;
}

export interface Achievement {
  title: string;
  rank: string;
  description: string;
  verificationUrl?: string | null;
  imageUrl?: string | null;
}

export interface CurrentlyExploringItem {
  topic: string;
  focus: string;
}

export interface AthleticPursuit {
  id: string;
  title: string;
  category: string;
  routine: string;
  description: string;
  mindset: string;
}

export interface EngineeringProfileLink {
  id: string;
  name: string;
  handle: string;
  url: string;
  category: string;
  badgeText?: string;
  imageUrl?: string;
}

export interface Profile {
  name: string;
  headline: string;
  currentRole: string;
  location: string;
  statusIndicator: string;
  yearsOfExperience: string;
  focus?: string;
  summary: string;
  careerDirection: string;
  heroTitle?: string;
  heroDescription?: string;
  customSections?: Record<string, any>;
  avatarUrl?: string;
  contacts: ContactInfo;
  beliefs: BeliefItem[];
  experiences: Experience[];
  internships?: Experience[];
  projects: Project[];
  skills: Record<string, string[]>;
  education: Education[];
  achievements: Achievement[];
  certifications: Certification[];
  recommendations?: Recommendation[];
  currentlyExploring: CurrentlyExploringItem[];
  athleticPursuits: AthleticPursuit[];
  profileLinks: EngineeringProfileLink[];
  faq?: { question: string; answer: string }[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
  sources?: string[];
  timestamp: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}
