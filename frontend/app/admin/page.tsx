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
} from "lucide-react";
import {
  verifyAdminKey,
  adminAddSkill,
  adminDeleteSkill,
  adminAddProject,
  adminDeleteProject,
  adminUpdateProfile,
  adminGetMessages,
  adminUploadProjectImage,
  adminUploadGeneralImage,
  adminUpdateProject,
  adminAddExperience,
  adminUpdateExperience,
  adminDeleteExperience,
  adminUploadExperienceLogo,
  getProfile,
} from "../../lib/api";
import { Profile, Project } from "../../lib/types";

export default function AdminPortalPage() {
  const [adminKey, setAdminKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<"skills" | "projects" | "experience" | "profile" | "messages">("skills");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [actionStatus, setActionStatus] = useState<string>("");

  // Skill Form State
  const [newSkillCategory, setNewSkillCategory] = useState("AI & Machine Learning");
  const [newSkillName, setNewSkillName] = useState("");

  // Project Form State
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

  // Experience Form State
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

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    headline: "",
    statusIndicator: "",
    summary: "",
    careerDirection: "",
    email: "",
    linkedin: "",
    github: "",
  });

  // Contact Messages State
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    // Check if key is saved in session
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

    const ok = await verifyAdminKey(key);
    if (ok) {
      setIsAuthenticated(true);
      sessionStorage.setItem("portfolio_admin_key", key);
      loadLiveProfileData(key);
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
        headline: data.headline,
        statusIndicator: data.statusIndicator,
        summary: data.summary,
        careerDirection: data.careerDirection,
        email: data.contacts.email,
        linkedin: data.contacts.linkedin,
        github: data.contacts.github,
      });

      // Also load contact messages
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
    setTimeout(() => setActionStatus(""), 4000);
  };

  // Add Skill Handler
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

  // Delete Skill Handler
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

  // Add Project Handler
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newProject.slug || newProject.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const techArray = newProject.technologies
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    let finalImageUrl = newProject.imageUrl.trim() || undefined;

    // If an image file was selected, upload it first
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

  // Upload Project Image Handler (for existing projects)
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

  // Delete Project Handler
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

  // Add Experience Handler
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
      triggerStatus(`Added experience "${newExp.role} at ${newExp.company}"!`);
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

  // Delete Experience Handler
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

  // Upload Experience Logo Handler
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

  // Update Profile Info
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminUpdateProfile(profileForm, adminKey);
      triggerStatus("Profile metadata updated successfully!");
      loadLiveProfileData(adminKey);
    } catch (err: any) {
      triggerStatus(err.message || "Failed to update profile");
    }
  };

  // Reload RAG Index Handler
  const [ragLoading, setRagLoading] = useState(false);
  const handleReloadRAG = async () => {
    setRagLoading(true);
    try {
      const res = await fetch("http://localhost:8001/api/chat/reload-rag", {
        method: "POST",
      });
      const data = await res.json();
      if (data.status === "success") {
        triggerStatus(`RAG Reloaded: ${data.indexed_entities?.projects_count} projects, ${data.indexed_entities?.skills_count} skills indexed!`);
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
              Enter the admin secret key to manage skills, projects, and live profile content.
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
              className="w-full py-2.5 px-4 rounded-lg bg-[#B8F36B] text-[#101110] font-medium text-sm flex items-center justify-center space-x-2 hover:brightness-105 disabled:opacity-50 transition-all"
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
            <span className="font-mono text-xs font-bold text-[#B8F36B]">RK // PORTAL</span>
            <span className="text-xs text-[#999E97]">• Live Synchronization</span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleReloadRAG}
              disabled={ragLoading}
              className="px-3 py-1.5 rounded-md bg-[#222622] hover:bg-[#2B302B] text-xs font-mono text-[#B8F36B] border border-[#333833] flex items-center space-x-1.5 transition-all"
              title="Reload RAG knowledge base for Ask Rushikesh chatbot"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${ragLoading ? "animate-spin" : ""}`} />
              <span>{ragLoading ? "Syncing..." : "Sync RAG Knowledge"}</span>
            </button>

            <Link
              href="/"
              className="text-xs font-mono text-[#B8F36B] hover:underline flex items-center space-x-1"
            >
              <span>View Live Portfolio</span>
              <span>→</span>
            </Link>
            <button
              onClick={() => {
                sessionStorage.removeItem("portfolio_admin_key");
                setIsAuthenticated(false);
              }}
              className="text-xs font-mono text-[#999E97] hover:text-red-400"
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
            { id: "skills", label: "Skills Management", icon: Cpu },
            { id: "projects", label: "Projects & Images", icon: Layers },
            { id: "experience", label: "Experience & Logos", icon: Briefcase },
            { id: "profile", label: "Profile Metadata", icon: User },
            { id: "messages", label: `Inbox (${messages.length})`, icon: Mail },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-mono border-b-2 transition-all ${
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

        {/* TAB 1: SKILLS MANAGEMENT */}
        {activeTab === "skills" && (
          <div className="space-y-8">
            {/* Add Skill Form */}
            <form
              onSubmit={handleAddSkill}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Add New Skill to Website</span>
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
                    <option value="Cloud & Data">Cloud & Data</option>
                    <option value="Databases">Databases</option>
                    <option value="Engineering Practices">Engineering Practices</option>
                  </select>
                </div>

                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[11px] font-mono uppercase text-[#999E97]">
                    Skill Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DeepSeek R1, DSPy, Ray, etc."
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:outline-none focus:border-[#B8F36B]"
                  />
                </div>

                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-medium hover:brightness-105 transition-all"
                  >
                    + Add Skill
                  </button>
                </div>
              </div>
            </form>

            {/* Existing Skills List by Category */}
            {profile && profile.skills && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(profile.skills).map(([cat, list]) => (
                  <div
                    key={cat}
                    className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[#292D28]">
                      <span className="font-mono text-xs font-semibold text-[#F2F2EC]">
                        {cat}
                      </span>
                      <span className="font-mono text-[10px] text-[#999E97]">
                        {list.length} skills
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {list.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-[#101110] border border-[#292D28] text-xs font-mono text-[#F2F2EC]"
                        >
                          <span>{s}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(s)}
                            className="text-[#999E97] hover:text-red-400 p-0.5"
                            title={`Remove ${s}`}
                          >
                            ×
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

        {/* TAB 2: PROJECTS MANAGEMENT */}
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
                className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-medium hover:brightness-105 transition-all flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Project to Portfolio</span>
              </button>
            </form>

            {/* Existing Projects List */}
            {profile && profile.projects && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#999E97] font-semibold">
                    Active Published Projects ({profile.projects.length})
                  </div>
                  <div className="text-[11px] font-mono text-[#9CA3AF]">
                    Click &quot;Upload Image&quot; to attach or replace a screenshot for any project
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {profile.projects.map((proj) => {
                    const activeImage = proj.imageUrl || `/projects/${proj.slug}.png`;
                    const isUploading = uploadingProjectId === proj.id;

                    return (
                      <div
                        key={proj.id}
                        className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] hover:border-[#3A403A] transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
                      >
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
                            <div className="flex items-center space-x-2 text-[11px] font-mono text-[#6B7280]">
                              <span>Slug: <span className="text-[#D1D5DB]">{proj.slug}</span></span>
                              <span>•</span>
                              <span>
                                Image:{" "}
                                <span className={proj.imageUrl ? "text-[#B8F36B]" : "text-[#9CA3AF]"}>
                                  {proj.imageUrl ? "Custom Uploaded" : "Default Fallback"}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center space-x-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#262A26]">
                          {/* Upload Screenshot Button */}
                          <label
                            className={`cursor-pointer inline-flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B] text-xs font-mono font-medium text-[#F2F2EC] hover:text-[#B8F36B] transition-all shadow-sm ${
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
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: EXPERIENCE & INTERNSHIPS MANAGEMENT */}
        {activeTab === "experience" && (
          <div className="space-y-8">
            {/* Create Experience Form */}
            <form
              onSubmit={handleAddExperience}
              className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-4"
            >
              <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#B8F36B]" />
                <span>Add Role or Internship</span>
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
                className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-medium hover:brightness-105 transition-all flex items-center space-x-2"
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
                {profile && [
                  ...(profile.experiences || []),
                  ...(profile.internships || []),
                ].map((item) => {
                  const isUploading = uploadingExpId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="p-5 rounded-xl bg-[#181A18] border border-[#292D28] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center space-x-4 flex-1">
                        {/* Company Logo / Emblem */}
                        <div className="w-12 h-12 rounded-xl bg-[#101110] border border-[#2B302B] flex items-center justify-center p-1.5 shrink-0 overflow-hidden relative group">
                          {item.logoUrl ? (
                            <img src={item.logoUrl} alt={item.company} className="w-full h-full object-contain" />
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

                      <div className="flex items-center space-x-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#262A26]">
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
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE METADATA */}
        {activeTab === "profile" && (
          <form
            onSubmit={handleUpdateProfile}
            className="p-6 rounded-xl bg-[#181A18] border border-[#292D28] space-y-5"
          >
            <h2 className="text-sm font-mono uppercase font-semibold text-[#F2F2EC]">
              Update Profile Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Status Indicator Badge
                </label>
                <input
                  type="text"
                  value={profileForm.statusIndicator}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, statusIndicator: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-[#999E97]">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={profileForm.headline}
                  onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#101110] border border-[#292D28] text-xs text-[#F2F2EC] focus:border-[#B8F36B]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-[#999E97]">
                Executive Summary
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            </div>

            <button
              type="submit"
              className="py-2.5 px-6 rounded-lg bg-[#B8F36B] text-[#101110] text-xs font-mono font-medium hover:brightness-105 transition-all flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save &amp; Update Live Website</span>
            </button>
          </form>
        )}

        {/* TAB 4: VISITOR INBOX */}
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
