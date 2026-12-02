"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Plus,
  Trash2,
  Save,
  Mail,
  Layers,
  Cpu,
  User,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  ExternalLink,
  Check,
  Briefcase,
  Building2,
  Award,
  Pencil,
  X,
  Compass,
  Globe,
  Share2,
  Sparkles,
  BookOpen,
  FileText,
  GraduationCap,
  GripVertical,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  verifyAdminKey,
  adminReloadRag,
  adminAddSkill,
  adminUpdateSkill,
  adminDeleteSkill,
  adminAddProject,
  adminUpdateProject,
  adminReorderProjects,
  adminDeleteProject,
  adminUploadProjectImage,
  adminUploadGeneralImage,
  adminAddExperience,
  adminUpdateExperience,
  adminDeleteExperience,
  adminUploadExperienceLogo,
  adminAddEducation,
  adminUpdateEducation,
  adminDeleteEducation,
  adminUploadEducationLogo,
  adminAddRecommendation,
  adminUpdateRecommendation,
  adminDeleteRecommendation,
  adminUploadRecommendationAvatar,
  adminAddCertification,
  adminUpdateCertification,
  adminDeleteCertification,
  adminUploadCertificationBadge,
  adminUpdateProfile,
  adminUploadFile,
  adminGetMessages,
  getProfile,
} from "../../lib/api";
import {
  Profile,
  Project,
  Certification,
  EngineeringProfileLink,
  Achievement,
  BeliefItem,
  Education,
  Recommendation,
} from "../../lib/types";

export default function AdminPortalPage() {
  const [adminKey, setAdminKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<
    | "hero_bio"
    | "footprint"
    | "projects"
    | "skills"
    | "experience"
    | "education"
    | "recommendations"
    | "certifications"
    | "messages"
  >("hero_bio");

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [actionStatus, setActionStatus] = useState<string>("");

  // 1. HERO, BIO & PHILOSOPHY STATE
  const [heroBioForm, setHeroBioForm] = useState({
    heroTitle: "Thinking. Building. Delivering.",
    heroDescription:
      "I build production GenAI workflows, multi-agent systems, and scalable backend infrastructure that solve real-world problems.",
    name: "Rushikesh Kothawade",
    currentRole: "Analyst – Generative AI & LLM Engineering at Deloitte",
    location: "India",
    yearsOfExperience: "2.5+",
    focus: "GenAI / Systems",
    statusIndicator: "Online",
    summary: "",
    careerDirection: "",
    email: "rushikeshkothawade1@gmail.com",
    phone: "+91 95116 06016",
    linkedin: "https://linkedin.com/in/rushikesh-kothawade",
    github: "https://github.com/rushikeshkothawade",
    resumeUrl: "/resume.pdf",
    coverLetterUrl: "/cover-letter.pdf",
    beliefs: [] as BeliefItem[],
  });

  // 2. ENGINEERING FOOTPRINT / SOCIAL STATE
  const [footprintList, setFootprintList] = useState<EngineeringProfileLink[]>([]);
  const [editingFootprintId, setEditingFootprintId] = useState<string | null>(null);
  const [editFootprintForm, setEditFootprintForm] = useState<EngineeringProfileLink>({
    id: "",
    name: "",
    handle: "",
    url: "",
    category: "Problem Solving",
    badgeText: "",
    imageUrl: "",
  });
  const [newFootprint, setNewFootprint] = useState<EngineeringProfileLink>({
    id: "",
    name: "",
    handle: "",
    url: "",
    category: "Problem Solving",
    badgeText: "",
    imageUrl: "",
  });
  const [uploadingFootprint, setUploadingFootprint] = useState(false);

  // 3. PROJECTS STATE
  const [newProject, setNewProject] = useState({
    title: "",
    slug: "",
    tagline: "",
    category: "GenAI & Systems",
    problem: "",
    architecture: "",
    technologies: "",
    githubUrl: "",
    liveUrl: "",
    imageUrl: "",
  });
  const [newProjectImageFile, setNewProjectImageFile] = useState<File | null>(null);
  const [newProjectImagePreview, setNewProjectImagePreview] = useState<string>("");
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjectForm, setEditProjectForm] = useState({
    title: "",
    slug: "",
    tagline: "",
    category: "GenAI & Systems",
    problem: "",
    architecture: "",
    technologies: "",
    challenges: "",
    decisions: "",
    highlights: "",
    githubUrl: "",
    liveUrl: "",
    imageUrl: "",
  });
  const [draggedProjectIndex, setDraggedProjectIndex] = useState<number | null>(null);
  const [dragOverProjectIndex, setDragOverProjectIndex] = useState<number | null>(null);
  const [isReorderingProjects, setIsReorderingProjects] = useState(false);

  // 4. SKILLS STATE
  const [newSkillCategory, setNewSkillCategory] = useState("AI & Machine Learning");
  const [newSkillName, setNewSkillName] = useState("");
  const [editingSkill, setEditingSkill] = useState<{
    oldName: string;
    newName: string;
    category: string;
  } | null>(null);

  // 5. EXPERIENCE STATE
  const [newExp, setNewExp] = useState({
    company: "",
    role: "",
    period: "",
    location: "India",
    type: "Full-time",
    description: "",
    technologies: "",
    keyContributions: "",
    logoUrl: "",
  });
  const [uploadingExpId, setUploadingExpId] = useState<string | null>(null);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [editExpForm, setEditExpForm] = useState({
    company: "",
    role: "",
    period: "",
    location: "India",
    type: "Full-time",
    description: "",
    technologies: "",
    keyContributions: "",
    logoUrl: "",
  });

  // 6. CERTIFICATIONS & AWARDS STATE
  const [achievementsList, setAchievementsList] = useState<Achievement[]>([]);
  const [editingAchievementIdx, setEditingAchievementIdx] = useState<number | null>(null);
  const [editAchievementForm, setEditAchievementForm] = useState<Achievement>({
    title: "",
    rank: "",
    description: "",
    verificationUrl: "",
    imageUrl: "",
  });
  const [newAchievement, setNewAchievement] = useState<Achievement>({
    title: "",
    rank: "",
    description: "",
    verificationUrl: "",
    imageUrl: "",
  });
  const [newCert, setNewCert] = useState({
    id: "",
    name: "",
    issuer: "Google Cloud",
    issued: "2024",
    credentialId: "Verified",
    verificationUrl: "",
    status: "Active",
    badge: "GCP",
    imageUrl: "",
  });
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [uploadingCertId, setUploadingCertId] = useState<string | null>(null);
  const [editCertForm, setEditCertForm] = useState({
    name: "",
    issuer: "",
    issued: "",
    credentialId: "",
    verificationUrl: "",
    status: "Active",
    badge: "GCP",
    imageUrl: "",
  });

  // 6.2 EDUCATION STATE
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [uploadingEduId, setUploadingEduId] = useState<string | null>(null);
  const [editEduForm, setEditEduForm] = useState<Education>({
    id: "",
    institution: "",
    program: "",
    degree: "",
    period: "",
    status: "Completed",
    cgpa: "",
    details: "",
    logoUrl: "",
  });
  const [newEducation, setNewEducation] = useState<Education>({
    institution: "",
    program: "",
    degree: "",
    period: "",
    status: "Completed",
    cgpa: "",
    details: "",
    logoUrl: "",
  });

  // 6.3 RECOMMENDATIONS STATE
  const [recommendationsList, setRecommendationsList] = useState<Recommendation[]>([]);
  const [recFilterTab, setRecFilterTab] = useState<"all" | "received" | "given">("all");
  const [editingRecId, setEditingRecId] = useState<string | null>(null);
  const [uploadingRecId, setUploadingRecId] = useState<string | null>(null);
  const [editRecForm, setEditRecForm] = useState<Recommendation>({
    id: "",
    authorName: "",
    authorTitle: "",
    authorLinkedin: "",
    authorAvatarUrl: "",
    connectionDegree: "1st",
    relationship: "",
    text: "",
    type: "received",
    orderIndex: 0,
  });
  const [newRecommendation, setNewRecommendation] = useState<Partial<Recommendation>>({
    authorName: "",
    authorTitle: "",
    authorLinkedin: "",
    authorAvatarUrl: "",
    connectionDegree: "1st",
    relationship: "",
    text: "",
    type: "received",
    orderIndex: 0,
  });

  // 7. INBOX STATE
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    const savedKey = sessionStorage.getItem("portfolio_admin_key");
    if (savedKey) {
      setAdminKey(savedKey);
      handleAuthenticate(savedKey);
    }
  }, []);

  const handleAuthenticate = async (keyToVerify?: string) => {
    const key = keyToVerify || adminKey;
    if (!key.trim()) return;
    setAuthLoading(true);
    setAuthError("");

    const ok = await verifyAdminKey(key.trim());
    if (ok) {
      setIsAuthenticated(true);
      sessionStorage.setItem("portfolio_admin_key", key.trim());
      loadLiveProfileData(key.trim());
    } else {
      setAuthError("Invalid admin key or unable to reach the backend.");
    }
    setAuthLoading(false);
  };

  const loadLiveProfileData = async (key: string) => {
    setLoadingData(true);
    try {
      const data = await getProfile();
      setProfile(data);

      setHeroBioForm({
        heroTitle: data.heroTitle || "Thinking. Building. Delivering.",
        heroDescription:
          data.heroDescription ||
          "I build production GenAI workflows, multi-agent systems, and scalable backend infrastructure that solve real-world problems.",
        name: data.name || "Rushikesh Kothawade",
        currentRole: data.currentRole || "Analyst – Generative AI & LLM Engineering at Deloitte",
        location: data.location || "Hyderabad, India",
        yearsOfExperience: data.yearsOfExperience || "2.5+",
        focus: data.focus || "GenAI / Systems",
        statusIndicator: data.statusIndicator || "Online",
        summary: data.summary || "",
        careerDirection: data.careerDirection || "",
        email: data.contacts?.email || "rushikeshkothawade1@gmail.com",
        phone: data.contacts?.phone || "+91 95116 06016",
        linkedin: data.contacts?.linkedin || "",
        github: data.contacts?.github || "",
        resumeUrl: data.contacts?.resumeUrl || "/resume.pdf",
        coverLetterUrl: data.contacts?.coverLetterUrl || "/cover-letter.pdf",
        beliefs: data.beliefs || [],
      });

      setFootprintList(data.profileLinks || []);
      setAchievementsList(data.achievements || []);
      setEducationList(data.education || []);
      setRecommendationsList(data.recommendations || []);

      const msgs = await adminGetMessages(key);
      setMessages(msgs || []);
    } catch (e) {
    } finally {
      setLoadingData(false);
    }
  };

  const triggerStatus = (msg: string) => {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("rk_portfolio_profile");
      }
    } catch {}
    setActionStatus(msg);
    setTimeout(() => setActionStatus(""), 4500);
  };

  // --- TAB 1: HERO, BIO & BELIEFS SAVE ---
  const handleSaveHeroBio = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminUpdateProfile(
        {
          heroTitle: heroBioForm.heroTitle,
          heroDescription: heroBioForm.heroDescription,
          name: heroBioForm.name,
          currentRole: heroBioForm.currentRole,
          location: heroBioForm.location,
          yearsOfExperience: heroBioForm.yearsOfExperience,
          focus: heroBioForm.focus,
          statusIndicator: heroBioForm.statusIndicator,
          summary: heroBioForm.summary,
          careerDirection: heroBioForm.careerDirection,
          email: heroBioForm.email,
          phone: heroBioForm.phone,
          linkedin: heroBioForm.linkedin,
          github: heroBioForm.github,
          resumeUrl: heroBioForm.resumeUrl,
          coverLetterUrl: heroBioForm.coverLetterUrl,
          beliefs: heroBioForm.beliefs,
        },
        adminKey
      );
      triggerStatus("Hero, Bio, Philosophy & Contacts updated live on website!");
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update profile");
    }
  };

  // --- TAB 2: FOOTPRINT & SOCIAL HANDLERS ---
  const handleAddFootprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFootprint.name.trim() || !newFootprint.url.trim()) return;

    const autoId =
      newFootprint.id.trim() ||
      newFootprint.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const updatedList = [
      ...footprintList,
      {
        ...newFootprint,
        id: autoId,
      },
    ];

    try {
      await adminUpdateProfile({ profileLinks: updatedList }, adminKey);
      setFootprintList(updatedList);
      triggerStatus(`Added "${newFootprint.name}" to Engineering Footprint!`);
      setNewFootprint({
        id: "",
        name: "",
        handle: "",
        url: "",
        category: "Problem Solving",
        badgeText: "",
        imageUrl: "",
      });
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add footprint link");
    }
  };

  const handleStartEditFootprint = (item: EngineeringProfileLink) => {
    setEditingFootprintId(item.id);
    setEditFootprintForm({ ...item });
  };

  const handleSaveEditFootprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFootprintId) return;

    const updatedList = footprintList.map((item) =>
      item.id === editingFootprintId ? editFootprintForm : item
    );

    try {
      await adminUpdateProfile({ profileLinks: updatedList }, adminKey);
      setFootprintList(updatedList);
      setEditingFootprintId(null);
      triggerStatus(`Updated platform "${editFootprintForm.name}"!`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update footprint link");
    }
  };

  const handleDeleteFootprint = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" from Engineering Footprint?`)) return;
    const updatedList = footprintList.filter((item) => item.id !== id);
    try {
      await adminUpdateProfile({ profileLinks: updatedList }, adminKey);
      setFootprintList(updatedList);
      triggerStatus(`Removed "${name}" from Engineering Footprint`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to remove link");
    }
  };

  // --- TAB 3: PROJECTS HANDLERS ---
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newProject.slug || newProject.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const techArray = newProject.technologies
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    let finalImageUrl = newProject.imageUrl.trim() || undefined;

    if (newProjectImageFile) {
      try {
        const uploadRes = await adminUploadGeneralImage(newProjectImageFile, slug, adminKey);
        finalImageUrl = uploadRes.imageUrl;
      } catch (uploadErr: any) {
        triggerStatus(`Warning: Image upload failed (${uploadErr.message}), continuing.`);
      }
    }

    try {
      await adminAddProject(
        {
          title: newProject.title,
          slug,
          tagline: newProject.tagline,
          category: newProject.category,
          problem: newProject.problem,
          architecture: newProject.architecture,
          technologies: techArray,
          challenges: ["Low latency orchestration", "Schema integrity"],
          decisions: ["Event driven architecture", "Sandboxed tools"],
          highlights: ["Automated processing pipeline", "Observability telemetry"],
          githubUrl: newProject.githubUrl || undefined,
          liveUrl: newProject.liveUrl || undefined,
          imageUrl: finalImageUrl,
        },
        adminKey
      );
      triggerStatus(`Project "${newProject.title}" published!`);
      setNewProject({
        title: "",
        slug: "",
        tagline: "",
        category: "GenAI & Systems",
        problem: "",
        architecture: "",
        technologies: "",
        githubUrl: "",
        liveUrl: "",
        imageUrl: "",
      });
      setNewProjectImageFile(null);
      setNewProjectImagePreview("");
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to publish project");
    }
  };

  const handleStartEditProject = (proj: Project) => {
    setEditingProjectId(proj.id);
    setEditProjectForm({
      title: proj.title,
      slug: proj.slug,
      tagline: proj.tagline,
      category: proj.category || "GenAI & Systems",
      problem: proj.problem,
      architecture: proj.architecture,
      technologies: (proj.technologies || []).join(", "),
      challenges: (proj.challenges || []).join("\n"),
      decisions: (proj.decisions || []).join("\n"),
      highlights: (proj.highlights || []).join("\n"),
      githubUrl: proj.githubUrl || "",
      liveUrl: proj.liveUrl || "",
      imageUrl: proj.imageUrl || "",
    });
  };

  const handleSaveEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProjectId) return;
    try {
      await adminUpdateProject(
        editingProjectId,
        {
          title: editProjectForm.title,
          slug: editProjectForm.slug,
          tagline: editProjectForm.tagline,
          category: editProjectForm.category,
          problem: editProjectForm.problem,
          architecture: editProjectForm.architecture,
          technologies: editProjectForm.technologies.split(",").map((t) => t.trim()).filter(Boolean),
          challenges: editProjectForm.challenges.split("\n").map((c) => c.trim()).filter(Boolean),
          decisions: editProjectForm.decisions.split("\n").map((d) => d.trim()).filter(Boolean),
          highlights: editProjectForm.highlights.split("\n").map((h) => h.trim()).filter(Boolean),
          githubUrl: editProjectForm.githubUrl || undefined,
          liveUrl: editProjectForm.liveUrl || undefined,
          imageUrl: editProjectForm.imageUrl || undefined,
        },
        adminKey
      );
      triggerStatus(`Updated project "${editProjectForm.title}"!`);
      setEditingProjectId(null);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update project");
    }
  };

  const handleUploadProjectImage = async (projectId: string, file: File) => {
    if (!file) return;
    setUploadingProjectId(projectId);
    try {
      const res = await adminUploadProjectImage(projectId, file, adminKey);
      triggerStatus(`Screenshot uploaded! (${res.filename})`);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to upload image");
    } finally {
      setUploadingProjectId(null);
    }
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete project "${title}"?`)) return;
    try {
      await adminDeleteProject(id, adminKey);
      triggerStatus(`Project "${title}" deleted`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete project");
    }
  };

  const handleProjectDragStart = (e: React.DragEvent, index: number) => {
    setDraggedProjectIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleProjectDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverProjectIndex !== index) {
      setDragOverProjectIndex(index);
    }
  };

  const handleProjectDragLeave = () => {
    setDragOverProjectIndex(null);
  };

  const handleProjectDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedProjectIndex === null || draggedProjectIndex === dropIndex || !profile?.projects) {
      setDraggedProjectIndex(null);
      setDragOverProjectIndex(null);
      return;
    }

    const updated = [...profile.projects];
    const [movedItem] = updated.splice(draggedProjectIndex, 1);
    updated.splice(dropIndex, 0, movedItem);

    setProfile({ ...profile, projects: updated });
    setDraggedProjectIndex(null);
    setDragOverProjectIndex(null);

    await saveProjectsOrder(updated);
  };

  const handleMoveProject = async (index: number, direction: "up" | "down") => {
    if (!profile?.projects) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= profile.projects.length) return;

    const updated = [...profile.projects];
    const [movedItem] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, movedItem);

    setProfile({ ...profile, projects: updated });
    await saveProjectsOrder(updated);
  };

  const saveProjectsOrder = async (updatedProjects: Project[]) => {
    try {
      setIsReorderingProjects(true);
      const projectIds = updatedProjects.map((p) => p.id);
      await adminReorderProjects(projectIds, adminKey);
      triggerStatus("Project display order updated successfully!");
    } catch (err: any) {
      triggerStatus(`Failed to update project order: ${err.message}`);
      loadLiveProfileData(adminKey);
    } finally {
      setIsReorderingProjects(false);
    }
  };

  // --- TAB 4: SKILLS HANDLERS ---
  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    try {
      await adminAddSkill(newSkillCategory, newSkillName.trim(), adminKey);
      triggerStatus(`Added skill "${newSkillName.trim()}"!`);
      setNewSkillName("");
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add skill");
    }
  };

  const handleSaveEditSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.newName.trim()) return;
    try {
      await adminUpdateSkill(
        editingSkill.oldName,
        editingSkill.newName.trim(),
        editingSkill.category,
        adminKey
      );
      triggerStatus(`Renamed skill "${editingSkill.oldName}" to "${editingSkill.newName.trim()}"!`);
      setEditingSkill(null);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update skill");
    }
  };

  const handleDeleteSkill = async (skillName: string) => {
    if (!confirm(`Delete skill "${skillName}"?`)) return;
    try {
      await adminDeleteSkill(skillName, adminKey);
      triggerStatus(`Deleted skill "${skillName}"`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete skill");
    }
  };

  // --- TAB 5: EXPERIENCE HANDLERS ---
  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.company.trim() || !newExp.role.trim()) return;
    try {
      await adminAddExperience(
        {
          company: newExp.company.trim(),
          role: newExp.role.trim(),
          period: newExp.period.trim(),
          location: newExp.location.trim() || "India",
          type: newExp.type,
          description: newExp.description.trim(),
          technologies: newExp.technologies.split(",").map((t) => t.trim()).filter(Boolean),
          keyContributions: newExp.keyContributions.split("\n").map((k) => k.trim()).filter(Boolean),
          logoUrl: newExp.logoUrl.trim() || undefined,
        },
        adminKey
      );
      triggerStatus(`Added position "${newExp.role} at ${newExp.company}"!`);
      setNewExp({
        company: "",
        role: "",
        period: "",
        location: "India",
        type: "Full-time",
        description: "",
        technologies: "",
        keyContributions: "",
        logoUrl: "",
      });
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add experience");
    }
  };

  const handleStartEditExperience = (item: any) => {
    setEditingExpId(item.id);
    setEditExpForm({
      company: item.company,
      role: item.role,
      period: item.period,
      location: item.location || "India",
      type: item.type || "Full-time",
      description: item.description,
      technologies: (item.technologies || []).join(", "),
      keyContributions: (item.keyContributions || []).join("\n"),
      logoUrl: item.logoUrl || "",
    });
  };

  const handleSaveEditExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpId) return;
    try {
      await adminUpdateExperience(
        editingExpId,
        {
          company: editExpForm.company.trim(),
          role: editExpForm.role.trim(),
          period: editExpForm.period.trim(),
          location: editExpForm.location.trim() || "India",
          type: editExpForm.type,
          description: editExpForm.description.trim(),
          technologies: editExpForm.technologies.split(",").map((t) => t.trim()).filter(Boolean),
          keyContributions: editExpForm.keyContributions.split("\n").map((k) => k.trim()).filter(Boolean),
          logoUrl: editExpForm.logoUrl.trim() || undefined,
        },
        adminKey
      );
      triggerStatus(`Updated "${editExpForm.role} at ${editExpForm.company}"!`);
      setEditingExpId(null);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update experience");
    }
  };

  const handleDeleteExperience = async (id: string, company: string) => {
    if (!confirm(`Delete experience record for ${company}?`)) return;
    try {
      await adminDeleteExperience(id, adminKey);
      triggerStatus(`Deleted experience for ${company}`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete experience");
    }
  };

  const handleUploadExpLogo = async (expId: string, file: File) => {
    if (!file) return;
    setUploadingExpId(expId);
    try {
      const res = await adminUploadExperienceLogo(expId, file, adminKey);
      triggerStatus(`Company logo updated! (${res.filename})`);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to upload logo");
    } finally {
      setUploadingExpId(null);
    }
  };

  // --- EDUCATION HANDLERS ---
  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEducation.institution.trim() || !newEducation.degree.trim()) return;
    try {
      await adminAddEducation(newEducation, adminKey);
      triggerStatus(`Added academic degree: ${newEducation.degree} at ${newEducation.institution}`);
      setNewEducation({
        institution: "",
        program: "",
        degree: "",
        period: "",
        status: "Completed",
        details: "",
        logoUrl: "",
      });
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add education record");
    }
  };

  const handleStartEditEducation = (item: Education) => {
    setEditingEduId(item.id || "");
    setEditEduForm({
      id: item.id || "",
      institution: item.institution || "",
      program: item.program || "",
      degree: item.degree || "",
      period: item.period || "",
      status: item.status || "Completed",
      details: item.details || "",
      logoUrl: item.logoUrl || "",
    });
  };

  const handleSaveEditEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEduId) return;
    try {
      await adminUpdateEducation(editingEduId, editEduForm, adminKey);
      triggerStatus(`Updated education record: ${editEduForm.degree}`);
      setEditingEduId(null);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update education record");
    }
  };

  const handleDeleteEducation = async (eduId?: string, institution?: string) => {
    if (!eduId) return;
    if (!confirm(`Are you sure you want to delete the degree record for "${institution || eduId}"?`)) return;
    try {
      await adminDeleteEducation(eduId, adminKey);
      triggerStatus(`Deleted degree record`);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete education record");
    }
  };

  const handleUploadEduLogo = async (eduId: string, file: File) => {
    if (!file) return;
    setUploadingEduId(eduId);
    try {
      await adminUploadEducationLogo(eduId, file, adminKey);
      triggerStatus("College logo uploaded successfully!");
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to upload college logo");
    } finally {
      setUploadingEduId(null);
    }
  };

  // --- RECOMMENDATIONS HANDLERS ---
  const handleAddRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecommendation.authorName?.trim() || !newRecommendation.text?.trim()) return;
    try {
      await adminAddRecommendation(
        {
          authorName: newRecommendation.authorName.trim(),
          authorTitle: newRecommendation.authorTitle?.trim() || "Teammate",
          authorLinkedin: newRecommendation.authorLinkedin?.trim() || "",
          authorAvatarUrl: newRecommendation.authorAvatarUrl?.trim() || "",
          connectionDegree: newRecommendation.connectionDegree?.trim() || "1st",
          relationship: newRecommendation.relationship?.trim() || "",
          text: newRecommendation.text.trim(),
          type: newRecommendation.type || "received",
          orderIndex: newRecommendation.orderIndex || 0,
        },
        adminKey
      );
      triggerStatus(`Added recommendation from ${newRecommendation.authorName}`);
      setNewRecommendation({
        authorName: "",
        authorTitle: "",
        authorLinkedin: "",
        authorAvatarUrl: "",
        connectionDegree: "1st",
        relationship: "",
        text: "",
        type: "received",
        orderIndex: 0,
      });
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add recommendation");
    }
  };

  const handleStartEditRecommendation = (rec: Recommendation) => {
    setEditingRecId(rec.id);
    setEditRecForm({ ...rec });
  };

  const handleSaveEditRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecId) return;
    try {
      await adminUpdateRecommendation(editingRecId, editRecForm, adminKey);
      triggerStatus(`Updated recommendation from ${editRecForm.authorName}`);
      setEditingRecId(null);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update recommendation");
    }
  };

  const handleDeleteRecommendation = async (recId: string, authorName: string) => {
    if (!confirm(`Delete recommendation from "${authorName}"?`)) return;
    try {
      await adminDeleteRecommendation(recId, adminKey);
      triggerStatus(`Deleted recommendation`);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete recommendation");
    }
  };

  const handleUploadRecAvatar = async (recId: string, file: File) => {
    if (!file) return;
    setUploadingRecId(recId);
    try {
      await adminUploadRecommendationAvatar(recId, file, adminKey);
      triggerStatus("Author photo uploaded successfully!");
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to upload author photo");
    } finally {
      setUploadingRecId(null);
    }
  };

  // --- TAB 6: CERTIFICATIONS & AWARDS HANDLERS ---
  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchievement.title.trim()) return;

    const updated = [...achievementsList, newAchievement];
    try {
      await adminUpdateProfile({ achievements: updated }, adminKey);
      setAchievementsList(updated);
      triggerStatus(`Added Award/Honor "${newAchievement.title}"!`);
      setNewAchievement({
        title: "",
        rank: "",
        description: "",
        verificationUrl: "",
        imageUrl: "",
      });
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add award");
    }
  };

  const handleSaveEditAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAchievementIdx === null) return;

    const updated = achievementsList.map((item, idx) =>
      idx === editingAchievementIdx ? editAchievementForm : item
    );

    try {
      await adminUpdateProfile({ achievements: updated }, adminKey);
      setAchievementsList(updated);
      setEditingAchievementIdx(null);
      triggerStatus(`Updated "${editAchievementForm.title}"!`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update award");
    }
  };

  const handleDeleteAchievement = async (idx: number, title: string) => {
    if (!confirm(`Delete award "${title}"?`)) return;
    const updated = achievementsList.filter((_, i) => i !== idx);
    try {
      await adminUpdateProfile({ achievements: updated }, adminKey);
      setAchievementsList(updated);
      triggerStatus(`Deleted award "${title}"`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete award");
    }
  };

  const handleAddCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.name.trim() || !newCert.verificationUrl.trim()) return;
    const certId = newCert.id.trim() || newCert.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    try {
      await adminAddCertification(
        {
          id: certId,
          name: newCert.name.trim(),
          issuer: newCert.issuer.trim(),
          issued: newCert.issued.trim(),
          credentialId: newCert.credentialId.trim() || "Verified",
          verificationUrl: newCert.verificationUrl.trim(),
          status: newCert.status,
          badge: newCert.badge,
          imageUrl: newCert.imageUrl.trim() || undefined,
        },
        adminKey
      );
      triggerStatus(`Added certification "${newCert.name}"!`);
      setNewCert({
        id: "",
        name: "",
        issuer: "Google Cloud",
        issued: "2024",
        credentialId: "Verified",
        verificationUrl: "",
        status: "Active",
        badge: "GCP",
        imageUrl: "",
      });
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to add certification");
    }
  };

  const handleStartEditCert = (c: Certification) => {
    setEditingCertId(c.id);
    setEditCertForm({
      name: c.name,
      issuer: c.issuer,
      issued: c.issued,
      credentialId: c.credentialId,
      verificationUrl: c.verificationUrl,
      status: c.status || "Active",
      badge: c.badge || "GCP",
      imageUrl: c.imageUrl || "",
    });
  };

  const handleSaveEditCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCertId) return;
    try {
      await adminUpdateCertification(editingCertId, editCertForm, adminKey);
      triggerStatus(`Updated certification "${editCertForm.name}"!`);
      setEditingCertId(null);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update certification");
    }
  };

  const handleUploadCertBadgeDirect = async (certId: string, file: File) => {
    if (!file) return;
    setUploadingCertId(certId);
    try {
      const res = await adminUploadCertificationBadge(certId, file, adminKey);
      triggerStatus(`Uploaded certification image! (${res.filename})`);
      await loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to upload certification badge");
    } finally {
      setUploadingCertId(null);
    }
  };

  const handleDeleteCert = async (certId: string, name: string) => {
    if (!confirm(`Delete certification "${name}"?`)) return;
    try {
      await adminDeleteCertification(certId, adminKey);
      triggerStatus(`Deleted certification "${name}"`);
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to delete certification");
    }
  };

  // --- RAG RELOAD HANDLER ---
  const [ragLoading, setRagLoading] = useState(false);
  const handleReloadRAG = async () => {
    setRagLoading(true);
    try {
      const data = await adminReloadRag();
      if (data.status === "success") {
        triggerStatus(
          `RAG Reloaded: ${data.indexed_entities?.projects_count} projects, ${data.indexed_entities?.skills_count} skills indexed!`
        );
      } else {
        triggerStatus("Failed to reload RAG index");
      }
    } catch (err: any) {
      triggerStatus("Error connecting to RAG service");
    } finally {
      setRagLoading(false);
    }
  };

  // 1. Password Protection Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#101110] text-[#F2F2EC] flex items-center justify-center p-6">
        <div className="w-full max-w-md p-8 rounded-2xl bg-[#181A18] border border-[#292D28] shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-xl bg-[#101110] border border-[#292D28] text-[#B8F36B] mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold font-mono">PORTAL ACCESS</h1>
            <p className="text-xs text-[#999E97]">
              Enter the admin secret key to edit all content, links, images, and live data.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAuthenticate();
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-mono uppercase text-[#999E97] block mb-1">
                Admin Secret Key
              </label>
              <input
                type="password"
                placeholder="Enter admin secret key"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#101110] border border-[#292D28] text-sm text-[#F2F2EC] focus:outline-none focus:border-[#B8F36B]"
                autoFocus
              />
            </div>

            {authError && (
              <div className="p-3 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading || !adminKey.trim()}
              className="w-full py-2.5 px-4 rounded-lg bg-[#B8F36B] text-[#101110] font-bold text-sm flex items-center justify-center space-x-2 hover:brightness-105 disabled:opacity-50 transition-all"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Unlock Management Portal</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-[#292D28] text-center">
            <Link
              href="/"
              className="text-xs font-mono text-[#999E97] hover:text-[#B8F36B] transition-colors inline-flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Public Portfolio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#101110] text-[#F2F2EC] pb-24">
      {/* Top Navbar */}
      <header className="border-b border-[#292D28] bg-[#181A18] px-6 py-4 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link
              href="/"
              className="p-1.5 rounded-lg bg-[#101110] border border-[#292D28] hover:border-[#B8F36B] text-[#999E97] hover:text-[#B8F36B] transition-colors"
              title="Return to Public Portfolio"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm font-bold text-[#F2F2EC]">MANAGEMENT PORTAL</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#B8F36B]/20 text-[#B8F36B] border border-[#B8F36B]/30 font-bold">
                  MASTER CMS ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-[#999E97]">
                Complete editorial power over every word, heading, link, photo, and section.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleReloadRAG}
              disabled={ragLoading}
              className="hidden sm:inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#141614] border border-[#292D28] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all"
              title="Sync backend chatbot memory with latest edits"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${ragLoading ? "animate-spin text-[#B8F36B]" : ""}`} />
              <span>{ragLoading ? "Syncing RAG..." : "Sync AI RAG Memory"}</span>
            </button>

            <button
              onClick={() => {
                sessionStorage.removeItem("portfolio_admin_key");
                setIsAuthenticated(false);
              }}
              className="text-xs font-mono text-[#999E97] hover:text-red-400 transition-colors"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-6 pt-8">
        {/* Toast notification banner */}
        {actionStatus && (
          <div className="mb-6 p-3.5 rounded-lg bg-[#B8F36B]/15 border border-[#B8F36B]/40 text-[#B8F36B] text-xs font-mono flex items-center space-x-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{actionStatus}</span>
          </div>
        )}

        {/* Dashboard Tabs */}
        <div className="flex border-b border-[#292D28] space-x-2 mb-8 overflow-x-auto pb-1">
          {[
            { id: "hero_bio", label: "Hero, Bio & Philosophy", icon: User },
            { id: "footprint", label: "Engineering Footprint & Links", icon: Compass },
            { id: "projects", label: "Projects & Architecture", icon: Layers },
            { id: "skills", label: "Skills & Tech Stack", icon: Cpu },
            { id: "experience", label: "Experience & Roles", icon: Briefcase },
            { id: "education", label: "Degrees & Studies", icon: BookOpen },
            { id: "recommendations", label: `Recommendations (${recommendationsList.length})`, icon: Sparkles },
            { id: "certifications", label: "Certifications & Awards", icon: Award },
            { id: "messages", label: `Inbox (${messages.length})`, icon: Mail },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-mono border-b-2 transition-all whitespace-nowrap ${
                  active
                    ? "border-[#B8F36B] text-[#B8F36B] font-semibold"
                    : "border-transparent text-[#999E97] hover:text-[#F2F2EC]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ============================================================== */}
        {/* TAB 1: HERO, BIO, PHILOSOPHY & CONTACTS */}
        {/* ============================================================== */}
        {activeTab === "hero_bio" && (
          <form onSubmit={handleSaveHeroBio} className="space-y-8">
            {/* 1.1 Hero Section Text */}
            <div className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B8F36B]" />
                  <span>Hero Section Headline &amp; Tagline</span>
                </h2>
                <span className="text-[11px] font-mono text-[#9CA3AF]">
                  Top of Homepage
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Hero Main Headline (Periods separate line breaks)
                  </label>
                  <input
                    type="text"
                    value={heroBioForm.heroTitle}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, heroTitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                  <span className="text-[10px] text-[#6B7280]">
                    Example: Thinking. Building. Delivering.
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Status Indicator Badge
                  </label>
                  <input
                    type="text"
                    value={heroBioForm.statusIndicator}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, statusIndicator: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                  <span className="text-[10px] text-[#6B7280]">
                    Shown next to brand in header (e.g. &quot;Online&quot;)
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Hero Subtitle / Value Proposition
                </label>
                <textarea
                  rows={2}
                  value={heroBioForm.heroDescription}
                  onChange={(e) =>
                    setHeroBioForm({ ...heroBioForm, heroDescription: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Current Role Tagline
                  </label>
                  <input
                    type="text"
                    value={heroBioForm.currentRole}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, currentRole: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Location (Hero Stat)
                  </label>
                  <input
                    type="text"
                    value={heroBioForm.location}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, location: e.target.value })
                    }
                    placeholder="e.g. India"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Experience (Hero Stat)
                  </label>
                  <input
                    type="text"
                    value={heroBioForm.yearsOfExperience}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, yearsOfExperience: e.target.value })
                    }
                    placeholder="e.g. 2.5+"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Focus (Hero Stat)
                  </label>
                  <input
                    type="text"
                    value={heroBioForm.focus}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, focus: e.target.value })
                    }
                    placeholder="e.g. GenAI / Systems"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>
            </div>

            {/* 1.2 Bio & Career Direction */}
            <div className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#B8F36B]" />
                  <span>Section 01: About Me &amp; Executive Summary</span>
                </h2>
                <span className="text-[11px] font-mono text-[#9CA3AF]">
                  Editable Bio Card
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Executive Summary (Main Paragraph)
                </label>
                <textarea
                  rows={4}
                  value={heroBioForm.summary}
                  onChange={(e) =>
                    setHeroBioForm({ ...heroBioForm, summary: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              {/* <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Career Trajectory &amp; Direction
                </label>
                <textarea
                  rows={2}
                  value={heroBioForm.careerDirection}
                  onChange={(e) =>
                    setHeroBioForm({ ...heroBioForm, careerDirection: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div> */}
            </div>

            {/* 1.3 Philosophy / Beliefs */}
            <div className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#B8F36B]" />
                  <span>Engineering Philosophy &amp; Core Beliefs</span>
                </h2>
                <span className="text-[11px] font-mono text-[#9CA3AF]">
                  What I Believe In
                </span>
              </div>

              <div className="space-y-4">
                {heroBioForm.beliefs.map((b, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg bg-[#101110] border border-[#262A26] space-y-2"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-xs font-bold text-[#B8F36B]">
                        {b.number}
                      </span>
                      <input
                        type="text"
                        value={b.title}
                        onChange={(e) => {
                          const updated = [...heroBioForm.beliefs];
                          updated[i].title = e.target.value;
                          setHeroBioForm({ ...heroBioForm, beliefs: updated });
                        }}
                        placeholder="Belief Title"
                        className="flex-1 px-3 py-1.5 rounded bg-[#181A18] border border-[#2B302B] text-xs font-bold text-[#F2F2EC]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={b.description}
                      onChange={(e) => {
                        const updated = [...heroBioForm.beliefs];
                        updated[i].description = e.target.value;
                        setHeroBioForm({ ...heroBioForm, beliefs: updated });
                      }}
                      placeholder="Belief Description"
                      className="w-full px-3 py-1.5 rounded bg-[#181A18] border border-[#2B302B] text-xs text-[#D1D5DB]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 1.4 Direct Contacts & Notification Destination */}
            <div className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-5">
              <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#B8F36B]" />
                  <span>Contact Channels &amp; Email Notifications</span>
                </h2>
                <span className="text-[11px] font-mono text-[#B8F36B]">
                  Direct Gmail Forwarding Enabled
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Personal / Inquiry Email
                  </label>
                  <input
                    type="email"
                    value={heroBioForm.email}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 95116 06016"
                    value={heroBioForm.phone || ""}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={heroBioForm.linkedin}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, linkedin: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={heroBioForm.github}
                    onChange={(e) =>
                      setHeroBioForm({ ...heroBioForm, github: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              {/* Document Uploads: Resume PDF and Cover Letter PDF */}
              <div className="pt-4 border-t border-[#262A26] grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Resume PDF */}
                <div className="p-4 rounded-xl bg-[#101110] border border-[#262A26] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#F2F2EC] flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#B8F36B]" />
                      <span>Resume (PDF)</span>
                    </span>
                    {heroBioForm.resumeUrl && (
                      <a
                        href={heroBioForm.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-[#B8F36B] hover:underline flex items-center gap-1"
                      >
                        <span>Preview PDF</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-[#999E97]">
                      File Path / URL
                    </label>
                    <input
                      type="text"
                      value={heroBioForm.resumeUrl}
                      onChange={(e) =>
                        setHeroBioForm({ ...heroBioForm, resumeUrl: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#181A18] border border-[#2B302B] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <label className="cursor-pointer w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-lg bg-[#181A18] hover:bg-[#202420] border border-dashed border-[#3A403A] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                    <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                    <span>Upload New Resume PDF</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const res = await adminUploadFile(file, adminKey, "resume");
                            setHeroBioForm({ ...heroBioForm, resumeUrl: res.url });
                            triggerStatus("Resume PDF uploaded successfully!");
                          } catch (err: any) {
                            triggerStatus(err.message || "Failed to upload resume");
                          }
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Cover Letter PDF */}
                <div className="p-4 rounded-xl bg-[#101110] border border-[#262A26] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#F2F2EC] flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#B8F36B]" />
                      <span>Cover Letter (PDF)</span>
                    </span>
                    {heroBioForm.coverLetterUrl && (
                      <a
                        href={heroBioForm.coverLetterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-[#B8F36B] hover:underline flex items-center gap-1"
                      >
                        <span>Preview PDF</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-[#999E97]">
                      File Path / URL
                    </label>
                    <input
                      type="text"
                      value={heroBioForm.coverLetterUrl}
                      onChange={(e) =>
                        setHeroBioForm({ ...heroBioForm, coverLetterUrl: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#181A18] border border-[#2B302B] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <label className="cursor-pointer w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-lg bg-[#181A18] hover:bg-[#202420] border border-dashed border-[#3A403A] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                    <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                    <span>Upload New Cover Letter PDF</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const res = await adminUploadFile(file, adminKey, "cover_letter");
                            setHeroBioForm({ ...heroBioForm, coverLetterUrl: res.url });
                            triggerStatus("Cover Letter PDF uploaded successfully!");
                          } catch (err: any) {
                            triggerStatus(err.message || "Failed to upload cover letter");
                          }
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="py-3 px-8 rounded-xl bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2 shadow-lg shadow-[#B8F36B]/20"
              >
                <Save className="w-4 h-4" />
                <span>Save All Profile Changes Live</span>
              </button>
            </div>
          </form>
        )}

        {/* ============================================================== */}
        {/* TAB 2: ENGINEERING FOOTPRINT & SOCIAL MEDIA CHANNELS */}
        {/* ============================================================== */}
        {activeTab === "footprint" && (
          <div className="space-y-8">
            {/* Create Footprint Link Form */}
            <form
              onSubmit={handleAddFootprint}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Add Platform to Engineering Footprint</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Platform Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. LeetCode, Codeforces, YouTube"
                    value={newFootprint.name}
                    onChange={(e) =>
                      setNewFootprint({ ...newFootprint, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Handle / Username *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. @rushikeshkothawade"
                    value={newFootprint.handle}
                    onChange={(e) =>
                      setNewFootprint({ ...newFootprint, handle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Category
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Problem Solving / Open Source"
                    value={newFootprint.category}
                    onChange={(e) =>
                      setNewFootprint({ ...newFootprint, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Direct Profile URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={newFootprint.url}
                    onChange={(e) =>
                      setNewFootprint({ ...newFootprint, url: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Badge Highlight Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. DSA & Algorithms / 500+ Solved"
                    value={newFootprint.badgeText}
                    onChange={(e) =>
                      setNewFootprint({ ...newFootprint, badgeText: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Custom Icon / Logo Image URL (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="/uploads/my-icon.png or https://..."
                    value={newFootprint.imageUrl}
                    onChange={(e) =>
                      setNewFootprint({ ...newFootprint, imageUrl: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div>
                  <label className="cursor-pointer inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#101110] border border-dashed border-[#3A403A] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                    <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                    <span>Upload Logo Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const res = await adminUploadFile(file, adminKey);
                            setNewFootprint({ ...newFootprint, imageUrl: res.url });
                            triggerStatus(`Uploaded logo (${res.filename})!`);
                          } catch (err: any) {
                            triggerStatus(err.message || "Failed to upload logo");
                          }
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save to Engineering Footprint</span>
              </button>
            </form>

            {/* Existing Footprint Cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono uppercase tracking-wider text-[#999E97] font-semibold">
                  Active Verified Platforms ({footprintList.length})
                </div>
                <span className="text-[11px] font-mono text-[#9CA3AF]">
                  Displayed in Section 02 on Homepage
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {footprintList.map((item) => {
                  const isEditing = editingFootprintId === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border transition-all ${
                        isEditing
                          ? "bg-[#141614] border-2 border-[#B8F36B]/60 p-5 space-y-4"
                          : "bg-[#181A18] border-[#292D28] hover:border-[#3A403A] p-4 flex items-center justify-between"
                      }`}
                    >
                      {!isEditing ? (
                        <>
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-[#101110] border border-[#2B302B] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <span className="font-mono text-xs font-bold text-[#B8F36B]">
                                  {item.name.slice(0, 2).toUpperCase()}
                                </span>
                              )}
                            </div>

                            <div className="space-y-0.5 flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-sm text-[#F2F2EC] truncate">
                                  {item.name}
                                </span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#101110] text-[#999E97]">
                                  {item.category}
                                </span>
                              </div>
                              <p className="text-xs font-mono text-[#B8F36B] truncate">
                                {item.handle}
                              </p>
                              {item.badgeText && (
                                <p className="text-[10px] text-[#9CA3AF] truncate">
                                  {item.badgeText}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditFootprint(item)}
                              className="p-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-[#999E97] hover:text-[#B8F36B] transition-colors"
                              title="Edit link"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#3A403A] text-[#999E97] hover:text-[#F2F2EC] transition-colors"
                              title="Visit URL"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            <button
                              onClick={() => handleDeleteFootprint(item.id, item.name)}
                              className="p-1.5 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="Delete link"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        /* INLINE EDIT FOOTPRINT FORM */
                        <form onSubmit={handleSaveEditFootprint} className="space-y-3 w-full">
                          <div className="flex items-center justify-between pb-1 border-b border-[#292D28]">
                            <span className="text-xs font-mono font-bold text-[#B8F36B] flex items-center gap-1.5">
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit {item.name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingFootprintId(null)}
                              className="text-xs text-[#9CA3AF] hover:text-[#F2F2EC]"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              required
                              value={editFootprintForm.name}
                              onChange={(e) =>
                                setEditFootprintForm({
                                  ...editFootprintForm,
                                  name: e.target.value,
                                })
                              }
                              placeholder="Name"
                              className="px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                            <input
                              type="text"
                              required
                              value={editFootprintForm.handle}
                              onChange={(e) =>
                                setEditFootprintForm({
                                  ...editFootprintForm,
                                  handle: e.target.value,
                                })
                              }
                              placeholder="Handle"
                              className="px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                          </div>

                          <input
                            type="url"
                            required
                            value={editFootprintForm.url}
                            onChange={(e) =>
                              setEditFootprintForm({
                                ...editFootprintForm,
                                url: e.target.value,
                              })
                            }
                            placeholder="URL"
                            className="w-full px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editFootprintForm.category}
                              onChange={(e) =>
                                setEditFootprintForm({
                                  ...editFootprintForm,
                                  category: e.target.value,
                                })
                              }
                              placeholder="Category"
                              className="px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                            <input
                              type="text"
                              value={editFootprintForm.badgeText || ""}
                              onChange={(e) =>
                                setEditFootprintForm({
                                  ...editFootprintForm,
                                  badgeText: e.target.value,
                                })
                              }
                              placeholder="Badge Text"
                              className="px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                          </div>

                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={editFootprintForm.imageUrl || ""}
                              onChange={(e) =>
                                setEditFootprintForm({
                                  ...editFootprintForm,
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="Image / Icon URL"
                              className="flex-1 px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                            <label className="cursor-pointer px-3 py-1.5 rounded bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] shrink-0">
                              <Upload className="w-3.5 h-3.5" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const res = await adminUploadFile(file, adminKey);
                                      setEditFootprintForm({
                                        ...editFootprintForm,
                                        imageUrl: res.url,
                                      });
                                      triggerStatus(`Uploaded icon!`);
                                    } catch (err: any) {
                                      triggerStatus(err.message || "Failed to upload");
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>

                          <div className="flex justify-end space-x-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setEditingFootprintId(null)}
                              className="px-3 py-1.5 rounded bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1.5 rounded bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: PROJECTS MANAGEMENT & EDITING */}
        {/* ============================================================== */}
        {activeTab === "projects" && (
          <div className="space-y-8">
            {/* Create Project Form */}
            <form
              onSubmit={handleAddProject}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Publish New Engineering Product / Project</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Agent Orchestrator"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Slug (URL identifier)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. distributed-agent-orchestrator"
                    value={newProject.slug}
                    onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Tagline (One-line description) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="High throughput multi-agent engine with cyclical reflection"
                    value={newProject.tagline}
                    onChange={(e) => setNewProject({ ...newProject, tagline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Category
                  </label>
                  <select
                    value={newProject.category}
                    onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  >
                    <option value="GenAI & Systems">GenAI & Systems</option>
                    <option value="GenAI & Automation">GenAI & Automation</option>
                    <option value="Multi-Agent Systems">Multi-Agent Systems</option>
                    <option value="Data Engineering & Systems">Data Engineering & Systems</option>
                    <option value="Backend Architecture">Backend Architecture</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Problem Being Solved *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe the operational pain point or business bottleneck..."
                  value={newProject.problem}
                  onChange={(e) => setNewProject({ ...newProject, problem: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Architecture & Data Flow *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Pipeline: Ingestion -> Vector embedding -> LangGraph state machine -> Output..."
                  value={newProject.architecture}
                  onChange={(e) => setNewProject({ ...newProject, architecture: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Technologies (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Python, LangGraph, FastAPI, Redis"
                    value={newProject.technologies}
                    onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    GitHub URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={newProject.githubUrl}
                    onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Live Demo URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://demo..."
                    value={newProject.liveUrl}
                    onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              {/* Project Screenshot / Visual Upload */}
              <div className="p-4 rounded-xl bg-[#101110] border border-[#262A26] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-mono uppercase font-bold text-[#F2F2EC] flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[#B8F36B]" />
                      <span>Project Screenshot / Architecture Diagram</span>
                    </label>
                    <p className="text-[11px] text-[#9CA3AF]">
                      Upload a screenshot or diagram for the project card and project details page.
                    </p>
                  </div>
                  {newProjectImagePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewProjectImageFile(null);
                        setNewProjectImagePreview("");
                      }}
                      className="text-[11px] font-mono text-red-400 hover:underline"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="flex flex-col items-center justify-center p-4 border border-dashed border-[#3A403A] hover:border-[#B8F36B] rounded-xl cursor-pointer bg-[#141614] hover:bg-[#181A18] transition-all group">
                      <Upload className="w-6 h-6 text-[#9CA3AF] group-hover:text-[#B8F36B] mb-2 transition-colors" />
                      <span className="text-xs font-mono text-[#F2F2EC] group-hover:text-[#B8F36B] font-semibold text-center">
                        {newProjectImageFile ? newProjectImageFile.name : "Select Image from Computer"}
                      </span>
                      <span className="text-[10px] text-[#9CA3AF] mt-0.5">PNG, JPG, WEBP, SVG up to 15MB</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp, image/svg+xml"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setNewProjectImageFile(file);
                            setNewProjectImagePreview(URL.createObjectURL(file));
                          }
                        }}
                      />
                    </label>
                  </div>

                  {newProjectImagePreview ? (
                    <div className="relative h-28 rounded-xl overflow-hidden border border-[#2B302B] bg-[#0E0F0E]">
                      <img
                        src={newProjectImagePreview}
                        alt="Project Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-1 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-[#B8F36B]">
                        Selected
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase text-[#999E97]">
                        Or Direct Image URL (optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://... or /projects/custom.png"
                        value={newProject.imageUrl}
                        onChange={(e) => setNewProject({ ...newProject, imageUrl: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#141614] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                      />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Project to Portfolio</span>
              </button>
            </form>

            {/* Existing Projects List */}
            {profile && profile.projects && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-[#141614] border border-[#262A26]">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#F2F2EC] font-bold">
                      Active Published Projects ({profile.projects.length})
                    </span>
                    {isReorderingProjects && (
                      <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#B8F36B]/10 border border-[#B8F36B]/30 text-[11px] font-mono text-[#B8F36B]">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Saving order...</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1.5 text-[11px] font-mono text-[#B8F36B]">
                    <GripVertical className="w-3.5 h-3.5" />
                    <span>Drag cards by the handle or use arrows to rearrange order</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {profile.projects.map((proj, index) => {
                    const activeImage = proj.imageUrl || `/projects/${proj.slug}.png`;
                    const isUploading = uploadingProjectId === proj.id;
                    const isEditing = editingProjectId === proj.id;
                    const isBeingDragged = draggedProjectIndex === index;
                    const isDragOver = dragOverProjectIndex === index && !isBeingDragged;

                    return (
                      <div
                        key={proj.id}
                        draggable={!isEditing}
                        onDragStart={(e) => handleProjectDragStart(e, index)}
                        onDragOver={(e) => handleProjectDragOver(e, index)}
                        onDragLeave={handleProjectDragLeave}
                        onDrop={(e) => handleProjectDrop(e, index)}
                        onDragEnd={() => {
                          setDraggedProjectIndex(null);
                          setDragOverProjectIndex(null);
                        }}
                        className={`rounded-xl border transition-all ${
                          isBeingDragged
                            ? "opacity-40 border-dashed border-[#B8F36B] bg-[#1a201a]"
                            : isDragOver
                            ? "border-2 border-[#B8F36B] shadow-[0_0_15px_rgba(184,243,107,0.25)] bg-[#1c221c]"
                            : isEditing
                            ? "bg-[#141614] border-2 border-[#B8F36B]/60 p-6 space-y-5"
                            : "bg-[#181A18] border-[#292D28] hover:border-[#3A403A] p-5"
                        }`}
                      >
                        {!isEditing ? (
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                            {/* Drag Handle & Quick Reorder Controls */}
                            <div className="flex items-center space-x-2 flex-shrink-0 self-center md:self-auto">
                              <div
                                className="p-2 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-[#9CA3AF] hover:text-[#B8F36B] cursor-grab active:cursor-grabbing transition-colors"
                                title="Drag to reorder"
                              >
                                <GripVertical className="w-5 h-5" />
                              </div>
                              <div className="flex flex-col space-y-1">
                                <button
                                  type="button"
                                  disabled={index === 0 || isReorderingProjects}
                                  onClick={() => handleMoveProject(index, "up")}
                                  className="p-1 rounded bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-[#9CA3AF] hover:text-[#B8F36B] disabled:opacity-20 disabled:hover:text-[#9CA3AF] transition-colors"
                                  title="Move Up"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={index === profile.projects.length - 1 || isReorderingProjects}
                                  onClick={() => handleMoveProject(index, "down")}
                                  className="p-1 rounded bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-[#9CA3AF] hover:text-[#B8F36B] disabled:opacity-20 disabled:hover:text-[#9CA3AF] transition-colors"
                                  title="Move Down"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                              <span className="text-xs font-mono text-[#6B7280] w-6 text-center font-bold">#{index + 1}</span>
                            </div>

                            <div className="flex items-start sm:items-center space-x-4 flex-1">
                              <div className="relative w-28 h-20 sm:w-36 sm:h-24 rounded-lg bg-[#0C0D0C] border border-[#262A26] overflow-hidden flex-shrink-0 group">
                                <img
                                  src={activeImage}
                                  alt={proj.title}
                                  className="w-full h-full object-cover object-top"
                                  onError={(e) => {
                                    const target = e.currentTarget;
                                    target.style.display = "none";
                                    const fallback = target.nextElementSibling as HTMLElement;
                                    if (fallback) fallback.style.display = "flex";
                                  }}
                                />
                                <div className="hidden absolute inset-0 flex flex-col items-center justify-center bg-[#121412] text-center p-2">
                                  <ImageIcon className="w-5 h-5 text-[#9CA3AF] mb-1" />
                                  <span className="text-[10px] font-mono text-[#9CA3AF]">No Image</span>
                                </div>
                                {isUploading && (
                                  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-xs font-mono text-[#B8F36B] space-y-1">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Uploading...</span>
                                  </div>
                                )}
                              </div>

                              <div className="space-y-1.5 flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-base text-[#F2F2EC]">{proj.title}</span>
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#101110] text-[#B8F36B] border border-[#262A26]">
                                    {proj.category}
                                  </span>
                                </div>
                                <p className="text-xs text-[#999E97] line-clamp-1">{proj.tagline}</p>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6B7280]">
                                  <span>Slug: <span className="text-[#D1D5DB]">{proj.slug}</span></span>
                                  <span>•</span>
                                  <span>{proj.technologies?.slice(0, 4).join(", ")}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#262A26]">
                              <button
                                type="button"
                                onClick={() => handleStartEditProject(proj)}
                                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono font-medium text-[#F2F2EC] hover:text-[#B8F36B] transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>Edit Details</span>
                              </button>

                              <label
                                className={`cursor-pointer inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono font-medium text-[#F2F2EC] hover:text-[#B8F36B] transition-all shadow-sm ${
                                  isUploading ? "opacity-50 pointer-events-none" : ""
                                }`}
                              >
                                {isUploading ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B8F36B]" />
                                ) : (
                                  <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                                )}
                                <span>{isUploading ? "Uploading..." : "Upload Image"}</span>
                                <input
                                  type="file"
                                  accept="image/png, image/jpeg, image/webp, image/svg+xml"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleUploadProjectImage(proj.id, file);
                                    }
                                  }}
                                />
                              </label>

                              <Link
                                href={`/projects/${proj.slug}`}
                                target="_blank"
                                className="inline-flex items-center space-x-1 px-3 py-2 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#3A403A] text-xs font-mono text-[#D1D5DB] hover:text-[#F2F2EC] transition-all"
                              >
                                <span>Live View</span>
                                <ExternalLink className="w-3 h-3 text-[#9CA3AF]" />
                              </Link>

                              <button
                                onClick={() => handleDeleteProject(proj.id, proj.title)}
                                className="p-2 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Delete project"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* INLINE EDIT PROJECT FORM */
                          <form onSubmit={handleSaveEditProject} className="space-y-4">
                            <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                              <span className="text-xs font-mono uppercase font-bold text-[#B8F36B] flex items-center gap-2">
                                <Pencil className="w-4 h-4" />
                                <span>Editing Project: {proj.title}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingProjectId(null)}
                                className="text-xs font-mono text-[#9CA3AF] hover:text-[#F2F2EC] flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Project Title *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editProjectForm.title}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, title: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Slug
                                </label>
                                <input
                                  type="text"
                                  value={editProjectForm.slug}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, slug: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Tagline *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editProjectForm.tagline}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, tagline: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Category
                                </label>
                                <select
                                  value={editProjectForm.category}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, category: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                >
                                  <option value="GenAI & Systems">GenAI & Systems</option>
                                  <option value="GenAI & Automation">GenAI & Automation</option>
                                  <option value="Multi-Agent Systems">Multi-Agent Systems</option>
                                  <option value="Data Engineering & Systems">Data Engineering & Systems</option>
                                  <option value="Backend Architecture">Backend Architecture</option>
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                Problem Being Solved *
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editProjectForm.problem}
                                onChange={(e) =>
                                  setEditProjectForm({ ...editProjectForm, problem: e.target.value })
                                }
                                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                Architecture & Data Flow *
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editProjectForm.architecture}
                                onChange={(e) =>
                                  setEditProjectForm({ ...editProjectForm, architecture: e.target.value })
                                }
                                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Technologies (comma-separated) *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editProjectForm.technologies}
                                  onChange={(e) =>
                                    setEditProjectForm({
                                      ...editProjectForm,
                                      technologies: e.target.value,
                                    })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  GitHub URL
                                </label>
                                <input
                                  type="url"
                                  value={editProjectForm.githubUrl}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, githubUrl: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Live Demo URL
                                </label>
                                <input
                                  type="url"
                                  value={editProjectForm.liveUrl}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, liveUrl: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Highlights (one per line)
                                </label>
                                <textarea
                                  rows={2}
                                  value={editProjectForm.highlights}
                                  onChange={(e) =>
                                    setEditProjectForm({
                                      ...editProjectForm,
                                      highlights: e.target.value,
                                    })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Image / Screenshot URL
                                </label>
                                <input
                                  type="text"
                                  value={editProjectForm.imageUrl}
                                  onChange={(e) =>
                                    setEditProjectForm({ ...editProjectForm, imageUrl: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end space-x-3 pt-2">
                              <button
                                type="button"
                                onClick={() => setEditingProjectId(null)}
                                className="px-4 py-2 rounded-lg bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB] hover:text-[#F2F2EC]"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-6 py-2 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 flex items-center space-x-1.5"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save Changes</span>
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: SKILLS & TECH STACK MANAGEMENT */}
        {/* ============================================================== */}
        {activeTab === "skills" && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddSkill}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Add New Skill to Tech Stack</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Category
                  </label>
                  <select
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:outline-none focus:border-[#B8F36B]"
                  >
                    <option value="AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Programming">Programming</option>
                    <option value="Backend & Engineering">Backend & Engineering</option>
                    <option value="Cloud, MLOps & Infrastructure">Cloud, MLOps & Infrastructure</option>
                    <option value="Data & Analytics">Data & Analytics</option>
                    <option value="Architectural Paradigms">Architectural Paradigms</option>
                  </select>
                </div>

                <div className="sm:col-span-7 space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Skill or Framework Name
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g. LangGraph, vLLM, DeepSeek, Triton"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:outline-none focus:border-[#B8F36B]"
                    />
                    <button
                      type="submit"
                      disabled={!newSkillName.trim()}
                      className="px-5 py-2.5 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 disabled:opacity-50 transition-all"
                    >
                      Add Skill
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Skill Edit Modal / Banner */}
            {editingSkill && (
              <form
                onSubmit={handleSaveEditSkill}
                className="p-5 rounded-xl bg-[#141614] border-2 border-[#B8F36B]/60 space-y-4 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase font-bold text-[#B8F36B] flex items-center gap-2">
                    <Pencil className="w-4 h-4" />
                    <span>Edit Skill: {editingSkill.oldName}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingSkill(null)}
                    className="text-[#999E97] hover:text-[#F2F2EC]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      New Skill Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editingSkill.newName}
                      onChange={(e) => setEditingSkill({ ...editingSkill, newName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Category
                    </label>
                    <select
                      value={editingSkill.category}
                      onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    >
                      <option value="AI & Machine Learning">AI & Machine Learning</option>
                      <option value="Programming">Programming</option>
                      <option value="Backend & Engineering">Backend & Engineering</option>
                      <option value="Cloud, MLOps & Infrastructure">Cloud, MLOps & Infrastructure</option>
                      <option value="Data & Analytics">Data & Analytics</option>
                      <option value="Architectural Paradigms">Architectural Paradigms</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingSkill(null)}
                    className="px-4 py-2 rounded-lg bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB] hover:text-[#F2F2EC]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* Existing Skills Grouped By Domain */}
            {profile && profile.skills && (
              <div className="space-y-6">
                <div className="text-xs font-mono uppercase tracking-wider text-[#999E97] font-semibold flex items-center justify-between">
                  <span>Current Live Stack by Domain</span>
                  <span className="text-[11px] text-[#6B7280]">Click pencil to rename or × to remove</span>
                </div>

                {Object.entries(profile.skills).map(([category, list]) => (
                  <div
                    key={category}
                    className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase font-bold text-[#B8F36B]">
                        {category}
                      </span>
                      <span className="text-[11px] font-mono text-[#999E97]">
                        {list.length} items
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {list.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#101110] border border-[#292D28] text-xs font-mono text-[#F2F2EC] hover:border-[#3A403A] transition-colors"
                        >
                          <span>{s}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingSkill({
                                oldName: s,
                                newName: s,
                                category: category,
                              })
                            }
                            className="text-[#999E97] hover:text-[#B8F36B] transition-colors"
                            title={`Edit ${s}`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(s)}
                            className="text-[#999E97] hover:text-red-400 transition-colors"
                            title={`Remove ${s}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: EXPERIENCE & INTERNSHIPS */}
        {/* ============================================================== */}
        {activeTab === "experience" && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddExperience}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Add Position or Internship</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Deloitte"
                    value={newExp.company}
                    onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Data Science Analyst"
                    value={newExp.role}
                    onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Position Type *
                  </label>
                  <select
                    value={newExp.type}
                    onChange={(e) => setNewExp({ ...newExp, type: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  >
                    <option value="Full-time">Full-time Role</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract / Project</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Period *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2024 – Present or 6 Months"
                    value={newExp.period}
                    onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="India / Remote"
                    value={newExp.location}
                    onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Role Description *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Primary engineering responsibilities and system scope..."
                  value={newExp.description}
                  onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Technologies (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Python, LangGraph, GCP, Vertex AI"
                    value={newExp.technologies}
                    onChange={(e) => setNewExp({ ...newExp, technologies: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Company Logo URL (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="/logos/company.png or https://..."
                    value={newExp.logoUrl}
                    onChange={(e) => setNewExp({ ...newExp, logoUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Key Contributions (one per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="Architected end-to-end multi-agent orchestration&#10;Decreased bid turnaround latency by 65%"
                  value={newExp.keyContributions}
                  onChange={(e) => setNewExp({ ...newExp, keyContributions: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save Experience Entry</span>
              </button>
            </form>

            {/* List of Experiences & Internships */}
            <div className="space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#999E97] font-semibold">
                Active Career Positions &amp; Internships
              </div>

              <div className="grid grid-cols-1 gap-4">
                {profile &&
                  [...(profile.experiences || []), ...(profile.internships || [])].map((item) => {
                    const isUploading = uploadingExpId === item.id;
                    const isEditing = editingExpId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border transition-all ${
                          isEditing
                            ? "bg-[#141614] border-2 border-[#B8F36B]/60 p-6 space-y-5"
                            : "bg-[#181A18] border-[#292D28] hover:border-[#3A403A] p-5"
                        }`}
                      >
                        {!isEditing ? (
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4 flex-1">
                              <div className="w-12 h-12 rounded-xl bg-[#101110] border border-[#2B302B] flex items-center justify-center p-1.5 shrink-0 overflow-hidden relative group">
                                {item.logoUrl ? (
                                  <img
                                    src={item.logoUrl}
                                    alt={item.company}
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <span className="font-mono text-xs font-bold text-[#B8F36B]">
                                    {item.company.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                                {isUploading && (
                                  <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                                    <Loader2 className="w-4 h-4 text-[#B8F36B] animate-spin" />
                                  </div>
                                )}
                              </div>

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-base text-[#F2F2EC]">{item.role}</span>
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#101110] text-[#B8F36B] border border-[#262A26]">
                                    {item.company}
                                  </span>
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181A18] text-[#999E97]">
                                    {item.type || "Full-time"}
                                  </span>
                                </div>
                                <p className="text-xs text-[#999E97] line-clamp-1">{item.description}</p>
                                <div className="text-[11px] font-mono text-[#6B7280]">
                                  {item.period} • {item.location}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#262A26]">
                              <button
                                type="button"
                                onClick={() => handleStartEditExperience(item)}
                                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono font-medium text-[#F2F2EC] hover:text-[#B8F36B] transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>Edit</span>
                              </button>

                              <label className="cursor-pointer inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono text-[#E5E7EB] hover:text-[#B8F36B] transition-all">
                                <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>{isUploading ? "Uploading..." : "Upload Logo"}</span>
                                <input
                                  type="file"
                                  accept="image/png, image/jpeg, image/webp, image/svg+xml"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleUploadExpLogo(item.id, file);
                                  }}
                                />
                              </label>

                              <button
                                onClick={() => handleDeleteExperience(item.id, item.company)}
                                className="p-2 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Delete record"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* INLINE EDIT FORM FOR EXPERIENCE */
                          <form onSubmit={handleSaveEditExperience} className="space-y-4">
                            <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                              <span className="text-xs font-mono uppercase font-bold text-[#B8F36B] flex items-center gap-2">
                                <Pencil className="w-4 h-4" />
                                <span>Editing Position: {item.role} at {item.company}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingExpId(null)}
                                className="text-xs font-mono text-[#9CA3AF] hover:text-[#F2F2EC] flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Company Name *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editExpForm.company}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, company: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Role Title *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editExpForm.role}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, role: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Position Type *
                                </label>
                                <select
                                  value={editExpForm.type}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, type: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                >
                                  <option value="Full-time">Full-time Role</option>
                                  <option value="Internship">Internship</option>
                                  <option value="Contract">Contract / Project</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Period *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editExpForm.period}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, period: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Location
                                </label>
                                <input
                                  type="text"
                                  value={editExpForm.location}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, location: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                Role Description *
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editExpForm.description}
                                onChange={(e) =>
                                  setEditExpForm({ ...editExpForm, description: e.target.value })
                                }
                                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Technologies (comma-separated)
                                </label>
                                <input
                                  type="text"
                                  value={editExpForm.technologies}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, technologies: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Company Logo URL
                                </label>
                                <input
                                  type="text"
                                  value={editExpForm.logoUrl}
                                  onChange={(e) =>
                                    setEditExpForm({ ...editExpForm, logoUrl: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                Key Contributions (one per line)
                              </label>
                              <textarea
                                rows={2}
                                value={editExpForm.keyContributions}
                                onChange={(e) =>
                                  setEditExpForm({
                                    ...editExpForm,
                                    keyContributions: e.target.value,
                                  })
                                }
                                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                              />
                            </div>

                            <div className="flex justify-end space-x-3 pt-2">
                              <button
                                type="button"
                                onClick={() => setEditingExpId(null)}
                                className="px-4 py-2 rounded-lg bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB] hover:text-[#F2F2EC]"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-6 py-2 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 flex items-center space-x-1.5"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save Changes</span>
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB: DEGREES & GRADUATE STUDIES (EDUCATION) */}
        {/* ============================================================== */}
        {activeTab === "education" && (
          <div className="space-y-10">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
              <div>
                <h2 className="text-sm font-mono uppercase font-bold text-[#F2F2EC] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#B8F36B]" />
                  <span>Degrees &amp; Graduate Studies</span>
                </h2>
                <p className="text-[11px] text-[#999E97]">
                  Manage academic degrees, institutions, curriculum details, and college logos.
                </p>
              </div>
            </div>

            {/* Add New Degree Form */}
            <form
              onSubmit={handleAddEducation}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h3 className="text-xs font-mono uppercase text-[#B8F36B] font-bold flex items-center gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Add Academic Degree / Program</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Institution / University Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BITS Pilani"
                    value={newEducation.institution}
                    onChange={(e) =>
                      setNewEducation({ ...newEducation, institution: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Degree / Qualification *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M.Tech in AI &amp; ML"
                    value={newEducation.degree}
                    onChange={(e) =>
                      setNewEducation({ ...newEducation, degree: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Program / Faculty
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Work Integrated Learning Programme"
                    value={newEducation.program}
                    onChange={(e) =>
                      setNewEducation({ ...newEducation, program: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Period / Timeframe *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Expected completion: 2027"
                    value={newEducation.period}
                    onChange={(e) =>
                      setNewEducation({ ...newEducation, period: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Status Pill
                  </label>
                  <select
                    value={newEducation.status}
                    onChange={(e) =>
                      setNewEducation({ ...newEducation, status: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  >
                    <option value="Pursuing">Pursuing</option>
                    <option value="Completed">Completed</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    CGPA / Honors (e.g. CGPA: 7.50/10.00)
                  </label>
                  <input
                    type="text"
                    placeholder="CGPA: 7.50/10.00"
                    value={newEducation.cgpa || ""}
                    onChange={(e) =>
                      setNewEducation({ ...newEducation, cgpa: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Curriculum &amp; Academic Focus Details *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe academic coursework, specialized computing labs, mathematical foundations..."
                  value={newEducation.details}
                  onChange={(e) =>
                    setNewEducation({ ...newEducation, details: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#B8F36B] hover:bg-[#a3df57] text-[#101110] font-mono text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Degree to Education Section</span>
                </button>
              </div>
            </form>

            {/* List of Degrees */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase text-[#F2F2EC] font-semibold">
                Recorded Degrees ({educationList.length})
              </h3>

              {educationList.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#181A18] border border-[#292D28] text-center text-xs font-mono text-[#999E97]">
                  No degrees listed. Add your first university or institution above.
                </div>
              ) : (
                educationList.map((edu, idx) => {
                  const isEditing = editingEduId === (edu.id || `edu-${idx}`);
                  const currentId = edu.id || `edu-${idx}`;

                  if (isEditing) {
                    return (
                      <form
                        key={currentId}
                        onSubmit={handleSaveEditEducation}
                        className="p-6 rounded-xl bg-[#161816] border border-[#B8F36B]/50 space-y-4"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                          <span className="text-xs font-mono font-bold text-[#B8F36B]">
                            Editing: {editEduForm.institution}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingEduId(null)}
                            className="text-[#999E97] hover:text-[#F2F2EC]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Institution
                            </label>
                            <input
                              type="text"
                              value={editEduForm.institution}
                              onChange={(e) =>
                                setEditEduForm({ ...editEduForm, institution: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Degree
                            </label>
                            <input
                              type="text"
                              value={editEduForm.degree}
                              onChange={(e) =>
                                setEditEduForm({ ...editEduForm, degree: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Program
                            </label>
                            <input
                              type="text"
                              value={editEduForm.program}
                              onChange={(e) =>
                                setEditEduForm({ ...editEduForm, program: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Period
                            </label>
                            <input
                              type="text"
                              value={editEduForm.period}
                              onChange={(e) =>
                                setEditEduForm({ ...editEduForm, period: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Status
                            </label>
                            <select
                              value={editEduForm.status}
                              onChange={(e) =>
                                setEditEduForm({ ...editEduForm, status: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            >
                              <option value="Pursuing">Pursuing</option>
                              <option value="Completed">Completed</option>
                              <option value="Graduated">Graduated</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              CGPA / Honors
                            </label>
                            <input
                              type="text"
                              placeholder="CGPA: 7.50/10.00"
                              value={editEduForm.cgpa || ""}
                              onChange={(e) =>
                                setEditEduForm({ ...editEduForm, cgpa: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-mono uppercase text-[#999E97]">
                            Details / Academic Focus
                          </label>
                          <textarea
                            rows={3}
                            value={editEduForm.details}
                            onChange={(e) =>
                              setEditEduForm({ ...editEduForm, details: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                          />
                        </div>

                        <div className="flex justify-end space-x-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingEduId(null)}
                            className="px-3.5 py-1.5 rounded-lg border border-[#292D28] text-xs font-mono text-[#999E97] hover:text-[#F2F2EC]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-[#B8F36B] hover:bg-[#a3df57] text-[#101110] font-mono text-xs font-semibold"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Changes</span>
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div
                      key={currentId}
                      className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-[#353A35] transition-all"
                    >
                      <div className="flex items-start space-x-4 flex-1">
                        {/* College Logo */}
                        <div className="relative group shrink-0">
                          {edu.logoUrl ? (
                            <div className="w-14 h-14 rounded-xl bg-[#101110] border border-[#292D28] flex items-center justify-center p-2 overflow-hidden">
                              <img
                                src={edu.logoUrl}
                                alt={`${edu.institution} logo`}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-[#101110] border border-[#292D28] flex flex-col items-center justify-center text-[#B8F36B] p-1 text-center">
                              <GraduationCap className="w-6 h-6" />
                              <span className="text-[9px] font-mono text-[#999E97] mt-0.5">No Logo</span>
                            </div>
                          )}

                          <label
                            className="mt-1.5 inline-flex items-center space-x-1 px-2 py-1 rounded bg-[#101110] border border-[#292D28] hover:border-[#B8F36B] text-[10px] font-mono text-[#999E97] hover:text-[#B8F36B] cursor-pointer transition-colors block text-center"
                            title="Upload college or university emblem"
                          >
                            <Upload className="w-3 h-3" />
                            <span>{uploadingEduId === currentId ? "Uploading..." : "Upload Logo"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingEduId === currentId}
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleUploadEduLogo(currentId, file);
                              }}
                            />
                          </label>
                        </div>

                        {/* Degree Info */}
                        <div className="space-y-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="text-sm font-bold text-[#F2F2EC]">
                              {edu.institution}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#101110] text-[#B8F36B] border border-[#292D28]">
                              {edu.status}
                            </span>
                          </div>

                          <div className="text-xs font-semibold text-[#D1D5DB]">
                            {edu.degree}
                          </div>

                          <div className="text-[11px] font-mono text-[#999E97]">
                            {edu.program ? `${edu.program} • ` : ""}{edu.period}
                          </div>

                          <p className="text-xs text-[#9CA3AF] pt-1 max-w-2xl line-clamp-2">
                            {edu.details}
                          </p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center space-x-2 self-end md:self-auto shrink-0">
                        <button
                          onClick={() => handleStartEditEducation(edu)}
                          className="p-2 rounded-lg text-[#999E97] hover:text-[#B8F36B] hover:bg-[#B8F36B]/10 transition-colors"
                          title="Edit degree details"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEducation(edu.id, edu.institution)}
                          className="p-2 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete degree record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB: RECOMMENDATIONS & ENDORSEMENTS */}
        {/* ============================================================== */}
        {activeTab === "recommendations" && (
          <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-[#292D28] gap-4">
              <div>
                <h2 className="text-sm font-mono uppercase font-bold text-[#F2F2EC] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B8F36B]" />
                  <span>Recommendations &amp; Peer Endorsements</span>
                </h2>
                <p className="text-[11px] text-[#999E97]">
                  Manage recommendations from LinkedIn or engineering collaborators.
                </p>
              </div>

              {/* Filter Subtabs */}
              <div className="inline-flex p-1 rounded-lg bg-[#181A18] border border-[#292D28]">
                {(["all", "received", "given"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setRecFilterTab(tab)}
                    className={`px-3 py-1 rounded text-xs font-mono uppercase transition-all ${
                      recFilterTab === tab
                        ? "bg-[#101110] text-[#B8F36B] font-bold shadow-sm"
                        : "text-[#999E97] hover:text-[#F2F2EC]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Recommendation Form */}
            <form
              onSubmit={handleAddRecommendation}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h3 className="text-xs font-mono uppercase text-[#B8F36B] font-bold flex items-center gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Recommendation</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Author Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Eric Hayes"
                    value={newRecommendation.authorName || ""}
                    onChange={(e) =>
                      setNewRecommendation({ ...newRecommendation, authorName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Author Title / Role Headline *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Empowering Small Businesses"
                    value={newRecommendation.authorTitle || ""}
                    onChange={(e) =>
                      setNewRecommendation({ ...newRecommendation, authorTitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    LinkedIn Profile URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.linkedin.com/in/eric-hayes-analytics/"
                    value={newRecommendation.authorLinkedin || ""}
                    onChange={(e) =>
                      setNewRecommendation({ ...newRecommendation, authorLinkedin: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Connection Degree
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1st"
                    value={newRecommendation.connectionDegree || "1st"}
                    onChange={(e) =>
                      setNewRecommendation({ ...newRecommendation, connectionDegree: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Relationship Context &amp; Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. November 13, 2025, Eric worked with Rushikesh on the same team"
                    value={newRecommendation.relationship || ""}
                    onChange={(e) =>
                      setNewRecommendation({ ...newRecommendation, relationship: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Type
                  </label>
                  <select
                    value={newRecommendation.type || "received"}
                    onChange={(e) =>
                      setNewRecommendation({ ...newRecommendation, type: e.target.value as any })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  >
                    <option value="received">Received</option>
                    <option value="given">Given</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Recommendation Body Text *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Paste the full testimonial text here..."
                  value={newRecommendation.text || ""}
                  onChange={(e) =>
                    setNewRecommendation({ ...newRecommendation, text: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#B8F36B] hover:bg-[#a3df57] text-[#101110] font-mono text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Recommendation</span>
                </button>
              </div>
            </form>

            {/* List of Recommendations */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase text-[#F2F2EC] font-semibold">
                Recorded Recommendations ({recommendationsList.length})
              </h3>

              {recommendationsList
                .filter((r) => recFilterTab === "all" || (r.type || "received") === recFilterTab)
                .map((rec) => {
                  const isEditing = editingRecId === rec.id;

                  if (isEditing) {
                    return (
                      <form
                        key={rec.id}
                        onSubmit={handleSaveEditRecommendation}
                        className="p-6 rounded-xl bg-[#161816] border border-[#B8F36B]/50 space-y-4"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                          <span className="text-xs font-mono font-bold text-[#B8F36B]">
                            Editing: {editRecForm.authorName}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingRecId(null)}
                            className="text-[#999E97] hover:text-[#F2F2EC]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Author Name
                            </label>
                            <input
                              type="text"
                              value={editRecForm.authorName}
                              onChange={(e) =>
                                setEditRecForm({ ...editRecForm, authorName: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Author Title / Headline
                            </label>
                            <input
                              type="text"
                              value={editRecForm.authorTitle}
                              onChange={(e) =>
                                setEditRecForm({ ...editRecForm, authorTitle: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              LinkedIn Profile URL
                            </label>
                            <input
                              type="url"
                              value={editRecForm.authorLinkedin || ""}
                              onChange={(e) =>
                                setEditRecForm({ ...editRecForm, authorLinkedin: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Connection Degree
                            </label>
                            <input
                              type="text"
                              value={editRecForm.connectionDegree || "1st"}
                              onChange={(e) =>
                                setEditRecForm({ ...editRecForm, connectionDegree: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Relationship Context
                            </label>
                            <input
                              type="text"
                              value={editRecForm.relationship || ""}
                              onChange={(e) =>
                                setEditRecForm({ ...editRecForm, relationship: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-mono uppercase text-[#999E97]">
                              Type
                            </label>
                            <select
                              value={editRecForm.type}
                              onChange={(e) =>
                                setEditRecForm({ ...editRecForm, type: e.target.value as any })
                              }
                              className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                            >
                              <option value="received">Received</option>
                              <option value="given">Given</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-mono uppercase text-[#999E97]">
                            Recommendation Text
                          </label>
                          <textarea
                            rows={4}
                            value={editRecForm.text}
                            onChange={(e) =>
                              setEditRecForm({ ...editRecForm, text: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                          />
                        </div>

                        <div className="flex justify-end space-x-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingRecId(null)}
                            className="px-3.5 py-1.5 rounded-lg border border-[#292D28] text-xs font-mono text-[#999E97] hover:text-[#F2F2EC]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-[#B8F36B] hover:bg-[#a3df57] text-[#101110] font-mono text-xs font-semibold"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Changes</span>
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div
                      key={rec.id}
                      className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-[#353A35] transition-all"
                    >
                      <div className="flex items-start space-x-4 flex-1">
                        {/* Avatar */}
                        <div className="relative group shrink-0">
                          {rec.authorAvatarUrl ? (
                            <img
                              src={rec.authorAvatarUrl}
                              alt={rec.authorName}
                              className="w-13 h-13 rounded-full object-cover border border-[#292D28]"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-[#101110] border border-[#292D28] flex items-center justify-center font-mono font-bold text-sm text-[#B8F36B]">
                              {rec.authorName
                                .split(" ")
                                .map((n) => n[0])
                                .slice(0, 2)
                                .join("")}
                            </div>
                          )}

                          <label
                            className="mt-1.5 inline-flex items-center space-x-1 px-2 py-1 rounded bg-[#101110] border border-[#292D28] hover:border-[#B8F36B] text-[10px] font-mono text-[#999E97] hover:text-[#B8F36B] cursor-pointer transition-colors block text-center"
                            title="Upload author photo"
                          >
                            <Upload className="w-3 h-3" />
                            <span>{uploadingRecId === rec.id ? "Uploading..." : "Photo"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingRecId === rec.id}
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleUploadRecAvatar(rec.id, file);
                              }}
                            />
                          </label>
                        </div>

                        {/* Recommendation Info */}
                        <div className="space-y-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="text-sm font-bold text-[#F2F2EC]">
                              {rec.authorName}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#101110] text-[#999E97] border border-[#292D28]">
                              · {rec.connectionDegree || "1st"}
                            </span>
                            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#B8F36B]/15 text-[#B8F36B] border border-[#B8F36B]/30 font-semibold">
                              {rec.type || "received"}
                            </span>
                            {rec.authorLinkedin && (
                              <a
                                href={rec.authorLinkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] font-mono text-[#B8F36B] hover:underline inline-flex items-center gap-1"
                              >
                                <span>LinkedIn Profile</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>

                          <div className="text-xs font-semibold text-[#D1D5DB]">
                            {rec.authorTitle}
                          </div>

                          {rec.relationship && (
                            <div className="text-[11px] font-mono text-[#999E97]">
                              {rec.relationship}
                            </div>
                          )}

                          <p className="text-xs text-[#F2F2EC] italic pt-1 max-w-2xl">
                            "{rec.text}"
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2 self-end md:self-auto shrink-0">
                        <button
                          onClick={() => handleStartEditRecommendation(rec)}
                          className="p-2 rounded-lg text-[#999E97] hover:text-[#B8F36B] hover:bg-[#B8F36B]/10 transition-colors"
                          title="Edit recommendation"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRecommendation(rec.id, rec.authorName)}
                          className="p-2 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete recommendation"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 6: CERTIFICATIONS & AWARDS MANAGEMENT & EDITING */}
        {/* ============================================================== */}
        {activeTab === "certifications" && (
          <div className="space-y-12">
            {/* 6.1 COMPETITIVE AWARDS & HONORS */}
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                <div>
                  <h2 className="text-sm font-mono uppercase font-bold text-[#F2F2EC] flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#B8F36B]" />
                    <span>Competitive Examinations &amp; Awards</span>
                  </h2>
                  <p className="text-[11px] text-[#999E97]">
                    GATE AIR rank, hackathon wins, competitive exam milestones, and scorecards.
                  </p>
                </div>
              </div>

              {/* Add Award Form */}
              <form
                onSubmit={handleAddAchievement}
                className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Examination / Award Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. GATE 2024 Examination"
                      value={newAchievement.title}
                      onChange={(e) =>
                        setNewAchievement({ ...newAchievement, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Rank / Score Highlight *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AIR 3506 / Top 1% / Winner"
                      value={newAchievement.rank}
                      onChange={(e) =>
                        setNewAchievement({ ...newAchievement, rank: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Milestone Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Describe competitive percentile, candidate pool size, and significance..."
                    value={newAchievement.description}
                    onChange={(e) =>
                      setNewAchievement({ ...newAchievement, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Scorecard / Certificate Photo URL
                    </label>
                    <input
                      type="text"
                      placeholder="/certificates/gate-scorecard.png or https://..."
                      value={newAchievement.imageUrl || ""}
                      onChange={(e) =>
                        setNewAchievement({ ...newAchievement, imageUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div>
                    <label className="cursor-pointer inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#101110] border border-dashed border-[#3A403A] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                      <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                      <span>Upload Scorecard Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const res = await adminUploadFile(file, adminKey);
                              setNewAchievement({ ...newAchievement, imageUrl: res.url });
                              triggerStatus(`Uploaded scorecard photo!`);
                            } catch (err: any) {
                              triggerStatus(err.message || "Failed to upload photo");
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Save Award / Milestone</span>
                </button>
              </form>

              {/* Existing Awards List */}
              <div className="space-y-3">
                {achievementsList.map((ach, idx) => {
                  const isEditing = editingAchievementIdx === idx;

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border transition-all ${
                        isEditing
                          ? "bg-[#141614] border-2 border-[#B8F36B]/60 p-5 space-y-4"
                          : "bg-[#181A18] border-[#292D28] hover:border-[#3A403A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      }`}
                    >
                      {!isEditing ? (
                        <>
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center space-x-3">
                              <span className="font-bold text-base text-[#F2F2EC]">
                                {ach.title}
                              </span>
                              <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#101110] text-[#B8F36B] border border-[#262A26] font-bold">
                                {ach.rank}
                              </span>
                            </div>
                            <p className="text-xs text-[#999E97]">{ach.description}</p>
                            {ach.imageUrl && (
                              <p className="text-[11px] font-mono text-[#D1D5DB]">
                                Photo: <span className="text-[#B8F36B]">{ach.imageUrl}</span>
                              </p>
                            )}
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAchievementIdx(idx);
                                setEditAchievementForm({ ...ach });
                              }}
                              className="p-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-[#999E97] hover:text-[#B8F36B]"
                              title="Edit Award"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteAchievement(idx, ach.title)}
                              className="p-1.5 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10"
                              title="Delete Award"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        /* INLINE EDIT AWARD FORM */
                        <form onSubmit={handleSaveEditAchievement} className="space-y-3 w-full">
                          <div className="flex items-center justify-between pb-1 border-b border-[#292D28]">
                            <span className="text-xs font-mono font-bold text-[#B8F36B] flex items-center gap-1.5">
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit {ach.title}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingAchievementIdx(null)}
                              className="text-xs text-[#999E97] hover:text-[#F2F2EC]"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              required
                              value={editAchievementForm.title}
                              onChange={(e) =>
                                setEditAchievementForm({
                                  ...editAchievementForm,
                                  title: e.target.value,
                                })
                              }
                              placeholder="Title"
                              className="px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                            <input
                              type="text"
                              required
                              value={editAchievementForm.rank}
                              onChange={(e) =>
                                setEditAchievementForm({
                                  ...editAchievementForm,
                                  rank: e.target.value,
                                })
                              }
                              placeholder="Rank / Score"
                              className="px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                          </div>

                          <textarea
                            rows={2}
                            value={editAchievementForm.description}
                            onChange={(e) =>
                              setEditAchievementForm({
                                ...editAchievementForm,
                                description: e.target.value,
                              })
                            }
                            placeholder="Description"
                            className="w-full px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                          />

                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={editAchievementForm.imageUrl || ""}
                              onChange={(e) =>
                                setEditAchievementForm({
                                  ...editAchievementForm,
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="Scorecard Photo URL"
                              className="flex-1 px-3 py-1.5 rounded bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC]"
                            />
                            <label className="cursor-pointer px-3 py-1.5 rounded bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] shrink-0">
                              <Upload className="w-3.5 h-3.5" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const res = await adminUploadFile(file, adminKey);
                                      setEditAchievementForm({
                                        ...editAchievementForm,
                                        imageUrl: res.url,
                                      });
                                      triggerStatus(`Uploaded photo!`);
                                    } catch (err: any) {
                                      triggerStatus(err.message || "Failed to upload photo");
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>

                          <div className="flex justify-end space-x-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setEditingAchievementIdx(null)}
                              className="px-3 py-1.5 rounded bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1.5 rounded bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 6.2 CLOUD & PROFESSIONAL CERTIFICATIONS */}
            <div className="space-y-6 pt-6 border-t border-[#292D28]">
              <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                <div>
                  <h2 className="text-sm font-mono uppercase font-bold text-[#F2F2EC] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#B8F36B]" />
                    <span>Cloud &amp; Professional Certifications</span>
                  </h2>
                  <p className="text-[11px] text-[#999E97]">
                    Google Cloud, AWS, and accredited engineering digital certificates.
                  </p>
                </div>
              </div>

              {/* Add Certification Form */}
              <form
                onSubmit={handleAddCertification}
                className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Certification Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Google Cloud Professional Machine Learning Engineer"
                      value={newCert.name}
                      onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Issuer *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Google Cloud / AWS"
                      value={newCert.issuer}
                      onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Issued Period
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2024"
                      value={newCert.issued}
                      onChange={(e) => setNewCert({ ...newCert, issued: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Credential ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. GCP-PML-99482"
                      value={newCert.credentialId}
                      onChange={(e) => setNewCert({ ...newCert, credentialId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Badge Tag
                    </label>
                    <select
                      value={newCert.badge}
                      onChange={(e) => setNewCert({ ...newCert, badge: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    >
                      <option value="GCP">GCP</option>
                      <option value="AWS">AWS</option>
                      <option value="Award">Award</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Verification URL / Certificate Link *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://google.accredible.com/... or https://..."
                    value={newCert.verificationUrl}
                    onChange={(e) => setNewCert({ ...newCert, verificationUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-[#999E97]">
                      Certificate Image / Badge URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="/certificates/gcp-pml.png or https://..."
                      value={newCert.imageUrl}
                      onChange={(e) => setNewCert({ ...newCert, imageUrl: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                    />
                  </div>

                  <div className="pt-5">
                    <label className="cursor-pointer inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#101110] border border-dashed border-[#3A403A] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                      <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                      <span>Upload Badge / Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const res = await adminUploadFile(file, adminKey);
                              setNewCert({ ...newCert, imageUrl: res.url });
                              triggerStatus(`Uploaded certification image (${res.filename})!`);
                            } catch (err: any) {
                              triggerStatus(err.message || "Failed to upload image");
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Save Certification</span>
                </button>
              </form>

              {/* Existing Certifications List */}
              <div className="grid grid-cols-1 gap-4">
                {profile &&
                  profile.certifications &&
                  profile.certifications.map((c) => {
                    const isEditing = editingCertId === c.id;

                    return (
                      <div
                        key={c.id}
                        className={`rounded-xl border transition-all ${
                          isEditing
                            ? "bg-[#141614] border-2 border-[#B8F36B]/60 p-6 space-y-4"
                            : "bg-[#181A18] border-[#292D28] hover:border-[#3A403A] p-5"
                        }`}
                      >
                        {!isEditing ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start space-x-4">
                              {/* Certificate Thumbnail / Upload Trigger */}
                              <div className="relative w-16 h-16 rounded-xl bg-[#101110] border border-[#2B302B] shrink-0 overflow-hidden flex items-center justify-center group/cert-thumb">
                                {c.imageUrl ? (
                                  <img
                                    src={c.imageUrl}
                                    alt={c.name}
                                    className="w-full h-full object-contain p-1"
                                  />
                                ) : (
                                  <div className="flex flex-col items-center justify-center p-1 text-center">
                                    <ShieldCheck className="w-6 h-6 text-[#B8F36B]" />
                                    <span className="text-[9px] font-mono text-[#999E97] mt-0.5">{c.badge || "Cert"}</span>
                                  </div>
                                )}
                                <label className="absolute inset-0 bg-black/75 opacity-0 group-hover/cert-thumb:opacity-100 flex items-center justify-center cursor-pointer transition-opacity" title="Upload new badge/image">
                                  <Upload className="w-4 h-4 text-[#B8F36B]" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        await handleUploadCertBadgeDirect(c.id, file);
                                      }
                                    }}
                                  />
                                </label>
                              </div>

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-base text-[#F2F2EC]">{c.name}</span>
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#101110] text-[#B8F36B] border border-[#262A26]">
                                    {c.badge || "Verified"}
                                  </span>
                                </div>
                                <p className="text-xs text-[#999E97]">
                                  {c.issuer} • {c.issued} • ID: {c.credentialId}
                                </p>
                                <div className="flex items-center space-x-3 pt-0.5">
                                  <a
                                    href={c.verificationUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-mono text-[#B8F36B] hover:underline inline-flex items-center gap-1"
                                  >
                                    <span>Verify</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                  {c.imageUrl && (
                                    <a
                                      href={c.imageUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs font-mono text-[#999E97] hover:text-[#F2F2EC] inline-flex items-center gap-1"
                                    >
                                      <ImageIcon className="w-3 h-3 text-[#B8F36B]" />
                                      <span>View Image</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2.5">
                              {/* Direct Upload Image Button */}
                              <label className="cursor-pointer inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                                <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>{uploadingCertId === c.id ? "Uploading..." : "Upload Image"}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploadingCertId === c.id}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      await handleUploadCertBadgeDirect(c.id, file);
                                    }
                                  }}
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => handleStartEditCert(c)}
                                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono text-[#F2F2EC] hover:text-[#B8F36B] transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>Edit</span>
                              </button>

                              <button
                                onClick={() => handleDeleteCert(c.id, c.name)}
                                className="p-2 rounded-lg text-[#999E97] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Delete certification"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* INLINE EDIT CERTIFICATION */
                          <form onSubmit={handleSaveEditCert} className="space-y-4">
                            <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                              <span className="text-xs font-mono uppercase font-bold text-[#B8F36B] flex items-center gap-2">
                                <Pencil className="w-4 h-4" />
                                <span>Editing Certification: {c.name}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingCertId(null)}
                                className="text-xs font-mono text-[#9CA3AF] hover:text-[#F2F2EC] flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Name *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editCertForm.name}
                                  onChange={(e) =>
                                    setEditCertForm({ ...editCertForm, name: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Issuer *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editCertForm.issuer}
                                  onChange={(e) =>
                                    setEditCertForm({ ...editCertForm, issuer: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Issued Period
                                </label>
                                <input
                                  type="text"
                                  value={editCertForm.issued}
                                  onChange={(e) =>
                                    setEditCertForm({ ...editCertForm, issued: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Credential ID
                                </label>
                                <input
                                  type="text"
                                  value={editCertForm.credentialId}
                                  onChange={(e) =>
                                    setEditCertForm({
                                      ...editCertForm,
                                      credentialId: e.target.value,
                                    })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Badge Tag
                                </label>
                                <select
                                  value={editCertForm.badge}
                                  onChange={(e) =>
                                    setEditCertForm({ ...editCertForm, badge: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                >
                                  <option value="GCP">GCP</option>
                                  <option value="AWS">AWS</option>
                                  <option value="Award">Award</option>
                                  <option value="Hackathon">Hackathon</option>
                                  <option value="Other">Other</option>
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                Verification URL *
                              </label>
                              <input
                                type="url"
                                required
                                value={editCertForm.verificationUrl}
                                onChange={(e) =>
                                  setEditCertForm({
                                    ...editCertForm,
                                    verificationUrl: e.target.value,
                                  })
                                }
                                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                              <div className="space-y-1">
                                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                                  Certificate Image / Badge URL
                                </label>
                                <input
                                  type="text"
                                  value={editCertForm.imageUrl}
                                  onChange={(e) =>
                                    setEditCertForm({
                                      ...editCertForm,
                                      imageUrl: e.target.value,
                                    })
                                  }
                                  placeholder="/certificates/gcp-pml.png or https://..."
                                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                                />
                              </div>

                              <div className="pt-5">
                                <label className="cursor-pointer inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#101110] border border-dashed border-[#3A403A] hover:border-[#B8F36B] text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-all">
                                  <Upload className="w-3.5 h-3.5 text-[#B8F36B]" />
                                  <span>Upload New Badge/Image</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        try {
                                          const res = await adminUploadCertificationBadge(
                                            c.id,
                                            file,
                                            adminKey
                                          );
                                          setEditCertForm({
                                            ...editCertForm,
                                            imageUrl: res.imageUrl,
                                          });
                                          triggerStatus("Uploaded certificate image!");
                                        } catch (err: any) {
                                          triggerStatus(err.message || "Failed to upload image");
                                        }
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            <div className="flex justify-end space-x-3 pt-2">
                              <button
                                type="button"
                                onClick={() => setEditingCertId(null)}
                                className="px-4 py-2 rounded-lg bg-[#181A18] border border-[#292D28] text-xs font-mono text-[#D1D5DB] hover:text-[#F2F2EC]"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-6 py-2 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 flex items-center space-x-1.5"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save Changes</span>
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 7: INBOX & EMAIL NOTIFICATIONS */}
        {/* ============================================================== */}
        {activeTab === "messages" && (
          <div className="space-y-6">
            {/* Direct Email Delivery Status Banner */}
            <div className="p-5 rounded-xl bg-[#141614] border border-[#B8F36B]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-lg bg-[#B8F36B]/20 text-[#B8F36B]">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-sm text-[#F2F2EC] block">
                    Direct Email Notifications
                  </span>
                  <p className="text-xs text-[#999E97]">
                    Inquiries submitted on your contact form are saved in this inbox AND forwarded directly to your email:{" "}
                    <strong className="text-[#B8F36B]">{heroBioForm.email}</strong>.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-[#181A18] text-[#B8F36B] border border-[#2B302B] shrink-0 font-bold">
                ACTIVE DISPATCH
              </span>
            </div>

            <div className="text-xs font-mono uppercase tracking-wider text-[#999E97]">
              Received Inquiries &amp; Recruiter Messages ({messages.length})
            </div>

            {messages.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#181A18] border border-[#292D28] text-center text-xs font-mono text-[#999E97]">
                No messages received yet. Submit the contact form on the home page to test!
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-[#292D28]">
                      <div>
                        <span className="font-bold text-sm text-[#F2F2EC]">{m.name}</span>
                        <span className="text-xs font-mono text-[#B8F36B] ml-2">({m.email})</span>
                      </div>
                      <span className="text-[11px] font-mono text-[#999E97]">
                        {m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-mono font-semibold text-[#F2F2EC]">
                        Subject: {m.subject}
                      </div>
                      <p className="text-xs sm:text-sm text-[#999E97] whitespace-pre-wrap leading-relaxed">
                        {m.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
