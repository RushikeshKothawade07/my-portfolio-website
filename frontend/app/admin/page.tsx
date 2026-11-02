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
  Edit3,
} from "lucide-react";
import {
  verifyAdminKey,
  adminAddSkill,
  adminUpdateSkill,
  adminDeleteSkill,
  adminAddProject,
  adminUpdateProject,
  adminDeleteProject,
  adminUploadProjectImage,
  adminUploadGeneralImage,
  adminAddExperience,
  adminUpdateExperience,
  adminDeleteExperience,
  adminUploadExperienceLogo,
  adminAddCertification,
  adminUpdateCertification,
  adminDeleteCertification,
  adminUpdateProfile,
  adminGetMessages,
  getProfile,
} from "../../lib/api";
import { Profile, Project, Certification } from "../../lib/types";

export default function AdminPortalPage() {
  const [adminKey, setAdminKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<
    "skills" | "projects" | "experience" | "certifications" | "profile" | "messages"
  >("skills");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [actionStatus, setActionStatus] = useState<string>("");

  // Skill Form State
  const [newSkillCategory, setNewSkillCategory] = useState("AI & Machine Learning");
  const [newSkillName, setNewSkillName] = useState("");
  const [editingSkill, setEditingSkill] = useState<{
    oldName: string;
    newName: string;
    category: string;
  } | null>(null);

  // Project Form State (Create)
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

  // Project Form State (Edit)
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

  // Experience Form State (Create)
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

  // Experience Form State (Edit)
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

  // Certifications Form State (Create & Edit)
  const [newCert, setNewCert] = useState({
    id: "",
    name: "",
    issuer: "Google Cloud",
    issued: "2024",
    credentialId: "Verified",
    verificationUrl: "",
    status: "Active",
    badge: "GCP",
  });
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [editCertForm, setEditCertForm] = useState({
    name: "",
    issuer: "",
    issued: "",
    credentialId: "",
    verificationUrl: "",
    status: "Active",
    badge: "GCP",
  });

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: "",
    headline: "",
    currentRole: "",
    location: "",
    yearsOfExperience: "",
    statusIndicator: "",
    summary: "",
    careerDirection: "",
    email: "",
    linkedin: "",
    github: "",
    resumeUrl: "",
  });

  // Contact Messages State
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
      setAuthError("Invalid admin access key. Default is: rushikesh-admin-2026");
    }
    setAuthLoading(false);
  };

  const loadLiveProfileData = async (key: string) => {
    setLoadingData(true);
    try {
      const data = await getProfile();
      setProfile(data);
      setProfileForm({
        name: data.name || "Rushikesh Kothawade",
        headline: data.headline || "",
        currentRole: data.currentRole || "AI Engineer",
        location: data.location || "India",
        yearsOfExperience: data.yearsOfExperience || "2.5+",
        statusIndicator: data.statusIndicator || "online",
        summary: data.summary || "",
        careerDirection: data.careerDirection || "",
        email: data.contacts?.email || "",
        linkedin: data.contacts?.linkedin || "",
        github: data.contacts?.github || "",
        resumeUrl: data.contacts?.resumeUrl || "/resume.pdf",
      });

      const msgs = await adminGetMessages(key);
      setMessages(msgs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const triggerStatus = (msg: string) => {
    setActionStatus(msg);
    setTimeout(() => setActionStatus(""), 4500);
  };

  // --- SKILLS HANDLERS ---
  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    try {
      await adminAddSkill(newSkillCategory, newSkillName.trim(), adminKey);
      triggerStatus(`Added skill "${newSkillName.trim()}" to ${newSkillCategory}!`);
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

  // --- PROJECTS HANDLERS ---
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
      triggerStatus(`Successfully updated project "${editProjectForm.title}"!`);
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
      triggerStatus(`Screenshot successfully uploaded for project! (${res.filename})`);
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

  // --- EXPERIENCE HANDLERS ---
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
      triggerStatus(`Successfully updated "${editExpForm.role} at ${editExpForm.company}"!`);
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
      triggerStatus(`Deleted experience record for ${company}`);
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

  // --- CERTIFICATION HANDLERS ---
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

  // --- PROFILE UPDATE HANDLER ---
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminUpdateProfile(profileForm, adminKey);
      triggerStatus("Profile information updated successfully!");
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update profile");
    }
  };

  // --- RAG RELOAD HANDLER ---
  const [ragLoading, setRagLoading] = useState(false);
  const handleReloadRAG = async () => {
    setRagLoading(true);
    try {
      const res = await fetch("http://localhost:8001/api/chat/reload-rag", {
        method: "POST",
      });
      const data = await res.json();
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
              Enter the admin secret key to manage and edit skills, projects, experience, and live profile content.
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
                placeholder="Enter secret key (default: rushikesh-admin-2026)"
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
              className="w-full py-2.5 px-4 rounded-lg bg-[#B8F36B] text-[#101110] font-medium text-sm flex items-center justify-center space-x-2 hover:brightness-105 disabled:opacity-50 transition-all font-semibold"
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
                  ADMIN AUTHENTICATED
                </span>
              </div>
              <p className="text-[11px] text-[#999E97]">
                Full CRUD control over skills, products, roles, credentials, and live bio.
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
            { id: "skills", label: "Skills & Tech Stack", icon: Cpu },
            { id: "projects", label: "Projects & Architecture", icon: Layers },
            { id: "experience", label: "Experience & Roles", icon: Briefcase },
            { id: "certifications", label: "Certifications & Awards", icon: Award },
            { id: "profile", label: "Profile & Socials", icon: User },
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
        {/* TAB 1: SKILLS MANAGEMENT & EDITING */}
        {/* ============================================================== */}
        {activeTab === "skills" && (
          <div className="space-y-8">
            {/* Add Skill Form */}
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
                      className="px-5 py-2.5 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-medium hover:brightness-105 disabled:opacity-50 transition-all font-semibold"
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
        {/* TAB 2: PROJECTS MANAGEMENT & EDITING */}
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

            {/* Existing Projects List with Full Edit Capability */}
            {profile && profile.projects && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#999E97] font-semibold">
                    Active Published Projects ({profile.projects.length})
                  </div>
                  <div className="text-[11px] font-mono text-[#9CA3AF]">
                    Click &quot;Edit Details&quot; to modify content or &quot;Upload Image&quot; to update screenshots
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {profile.projects.map((proj) => {
                    const activeImage = proj.imageUrl || `/projects/${proj.slug}.png`;
                    const isUploading = uploadingProjectId === proj.id;
                    const isEditing = editingProjectId === proj.id;

                    return (
                      <div
                        key={proj.id}
                        className={`rounded-xl border transition-all ${
                          isEditing
                            ? "bg-[#141614] border-2 border-[#B8F36B]/60 p-6 space-y-5"
                            : "bg-[#181A18] border-[#292D28] hover:border-[#3A403A] p-5"
                        }`}
                      >
                        {/* NORMAL ROW DISPLAY */}
                        {!isEditing ? (
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                            {/* Thumbnail & Info */}
                            <div className="flex items-start sm:items-center space-x-4 flex-1">
                              {/* Image Thumbnail Frame */}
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

                              {/* Project Details */}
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

                            {/* Action Buttons */}
                            <div className="flex items-center space-x-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#262A26]">
                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => handleStartEditProject(proj)}
                                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono font-medium text-[#F2F2EC] hover:text-[#B8F36B] transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>Edit Details</span>
                              </button>

                              {/* Upload Screenshot Button */}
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
                          /* INLINE EDIT FORM */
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
        {/* TAB 3: EXPERIENCE & INTERNSHIPS MANAGEMENT & EDITING */}
        {/* ============================================================== */}
        {activeTab === "experience" && (
          <div className="space-y-8">
            {/* Create Experience Form */}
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
                              {/* Company Logo / Emblem */}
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
                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => handleStartEditExperience(item)}
                                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono font-medium text-[#F2F2EC] hover:text-[#B8F36B] transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#B8F36B]" />
                                <span>Edit</span>
                              </button>

                              {/* Upload Logo Button */}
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
        {/* TAB 4: CERTIFICATIONS & AWARDS MANAGEMENT & EDITING */}
        {/* ============================================================== */}
        {activeTab === "certifications" && (
          <div className="space-y-8">
            {/* Add Certification Form */}
            <form
              onSubmit={handleAddCertification}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Add Certification or Award</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Certification / Award Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google Cloud Certified Professional Cloud Architect"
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
                    placeholder="e.g. Google Cloud / AWS / IEEE"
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
                    placeholder="e.g. 2024 or Dec 2024"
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
                    placeholder="e.g. GCP-PCA-99482"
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
                    <option value="GATE">GATE</option>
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

              <button
                type="submit"
                className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save Certification</span>
              </button>
            </form>

            {/* Existing Certifications List */}
            {profile && profile.certifications && (
              <div className="space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-[#999E97] font-semibold">
                  Verified Certifications &amp; Honors ({profile.certifications.length})
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {profile.certifications.map((c) => {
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
                              <a
                                href={c.verificationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-mono text-[#B8F36B] hover:underline inline-flex items-center gap-1"
                              >
                                <span>Verify Credential</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>

                            <div className="flex items-center space-x-2.5">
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
                                    setEditCertForm({ ...editCertForm, credentialId: e.target.value })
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
                                  <option value="GATE">GATE</option>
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
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: PROFILE METADATA & EDITING */}
        {/* ============================================================== */}
        {activeTab === "profile" && (
          <form
            onSubmit={handleUpdateProfile}
            className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC]">
                Update Profile Information &amp; Bio
              </h2>
              <span className="text-[11px] font-mono text-[#B8F36B]">
                Changes sync live to homepage &amp; RAG
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Current Title / Role
                </label>
                <input
                  type="text"
                  value={profileForm.currentRole}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, currentRole: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Status Indicator Badge
                </label>
                <input
                  type="text"
                  placeholder="online / Open to Select Roles"
                  value={profileForm.statusIndicator}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, statusIndicator: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Professional Headline / Tagline
                </label>
                <input
                  type="text"
                  value={profileForm.headline}
                  onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Location &amp; Experience
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="India"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                  <input
                    type="text"
                    placeholder="2.5+ Years"
                    value={profileForm.yearsOfExperience}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, yearsOfExperience: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                Executive Summary (About Me)
              </label>
              <textarea
                rows={3}
                value={profileForm.summary}
                onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                Career Direction
              </label>
              <textarea
                rows={2}
                value={profileForm.careerDirection}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, careerDirection: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={profileForm.linkedin}
                  onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={profileForm.github}
                  onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Resume File Path
                </label>
                <input
                  type="text"
                  value={profileForm.resumeUrl}
                  onChange={(e) => setProfileForm({ ...profileForm, resumeUrl: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-bold hover:brightness-105 transition-all flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save &amp; Update Live Website</span>
            </button>
          </form>
        )}

        {/* ============================================================== */}
        {/* TAB 6: VISITOR INBOX */}
        {/* ============================================================== */}
        {activeTab === "messages" && (
          <div className="space-y-4">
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
