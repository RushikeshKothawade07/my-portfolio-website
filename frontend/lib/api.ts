import { Profile, Project, ContactFormData } from "./types";
import { initialProfile } from "../data/initialProfile";

const rawApiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const API_BASE = rawApiBase.replace(/\/+$/, "");
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function assertUploadSize(file: File) {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Files must be 4 MB or smaller.");
  }
}

export async function getProfile(): Promise<Profile> {
  try {
    const res = await fetch(`${API_BASE}/api/profile`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    return data;
  } catch (err) {
    // Graceful fallback to rich local profile
    return initialProfile;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const res = await fetch(`${API_BASE}/api/projects/${slug}`, {
      cache: "no-store",
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    // ignore
  }

  // Fallback to local data
  const found = initialProfile.projects.find((p) => p.slug === slug || p.id === slug);
  return found || null;
}

export async function sendChatMessage(
  message: string,
  history: { role: string; content: string }[] = []
): Promise<{ reply: string; provider: string; sources?: string[] }> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    const detail =
      errData && typeof errData.detail === "string"
        ? errData.detail
        : `Chat request failed (${res.status}).`;
    throw new Error(detail);
  }
  return await res.json();
}

export async function sendContactForm(
  data: ContactFormData
): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return {
        success: false,
        message: err.detail || "Unable to send message. Please try again.",
      };
    }
    return await res.json();
  } catch (err: any) {
    return {
      success: false,
      message: "Network error. Please try reaching out directly via email.",
    };
  }
}

// Admin API
export async function verifyAdminKey(key: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminReloadRag() {
  const res = await fetch(`${API_BASE}/api/chat/reload-rag`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to reload chatbot knowledge");
  return res.json();
}

export async function adminAddSkill(category: string, name: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/skills`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify({ category, name }),
  });
  if (!res.ok) throw new Error("Failed to add skill");
  return res.json();
}

export async function adminDeleteSkill(name: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/skills/${encodeURIComponent(name)}`, {
    method: "DELETE",
    headers: { "x-admin-key": key },
  });
  if (!res.ok) throw new Error("Failed to delete skill");
  return res.json();
}

export async function adminUpdateSkill(oldName: string, newName: string, category: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/skills`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify({ oldName, newName, category }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update skill");
  }
  return res.json();
}

export async function adminAddProject(project: Partial<Project>, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(project),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to create project");
  }
  return res.json();
}

export async function adminDeleteProject(projectId: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/projects/${encodeURIComponent(projectId)}`, {
    method: "DELETE",
    headers: { "x-admin-key": key },
  });
  if (!res.ok) throw new Error("Failed to delete project");
  return res.json();
}

export async function adminUploadProjectImage(projectId: string, file: File, key: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/admin/projects/${encodeURIComponent(projectId)}/upload-image`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload project image");
  }
  return res.json();
}

export async function adminUploadGeneralImage(file: File, slug: string | undefined, key: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);
  if (slug) {
    formData.append("slug", slug);
  }

  const res = await fetch(`${API_BASE}/api/admin/upload-image`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload image");
  }
  return res.json();
}

export async function adminUpdateProject(projectId: string, updateData: Partial<Project>, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/projects/${encodeURIComponent(projectId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(updateData),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update project");
  }
  return res.json();
}

export async function adminReorderProjects(projectIds: string[], key: string) {
  const res = await fetch(`${API_BASE}/api/admin/projects/reorder`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify({ project_ids: projectIds }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to reorder projects");
  }
  return res.json();
}

export async function adminAddExperience(expData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/experiences`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(expData),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to add experience");
  }
  return res.json();
}

export async function adminUpdateExperience(expId: string, expData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/experiences/${encodeURIComponent(expId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(expData),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update experience");
  }
  return res.json();
}

export async function adminDeleteExperience(expId: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/experiences/${encodeURIComponent(expId)}`, {
    method: "DELETE",
    headers: { "x-admin-key": key },
  });

  if (!res.ok) throw new Error("Failed to delete experience");
  return res.json();
}

export async function adminUploadExperienceLogo(expId: string, file: File, key: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/admin/experiences/${encodeURIComponent(expId)}/upload-logo`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload logo");
  }
  return res.json();
}

export async function adminUpdateProfile(profileUpdate: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(profileUpdate),
  });
  if (!res.ok) throw new Error("Failed to update profile");
  return res.json();
}

export async function adminAddCertification(certData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/certifications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(certData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to add certification");
  }
  return res.json();
}

export async function adminUpdateCertification(certId: string, certData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/certifications/${encodeURIComponent(certId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(certData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update certification");
  }
  return res.json();
}

export async function adminDeleteCertification(certId: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/certifications/${encodeURIComponent(certId)}`, {
    method: "DELETE",
    headers: { "x-admin-key": key },
  });
  if (!res.ok) throw new Error("Failed to delete certification");
  return res.json();
}

export async function adminUploadCertificationBadge(certId: string, file: File, key: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/admin/certifications/${encodeURIComponent(certId)}/upload-image`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload certification image");
  }
  return res.json();
}

export async function adminUploadFile(file: File, key: string, docType?: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);
  if (docType) {
    formData.append("doc_type", docType);
  }

  const res = await fetch(`${API_BASE}/api/admin/upload-file`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload file");
  }
  return res.json();
}

export async function adminGetMessages(key: string) {
  const res = await fetch(`${API_BASE}/api/admin/messages`, {
    headers: { "x-admin-key": key },
  });
  if (!res.ok) throw new Error("Failed to get messages");
  return res.json();
}

// Education Admin API
export async function adminAddEducation(eduData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/education`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(eduData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to add education");
  }
  return res.json();
}

export async function adminUpdateEducation(eduId: string, eduData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/education/${encodeURIComponent(eduId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(eduData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update education");
  }
  return res.json();
}

export async function adminDeleteEducation(eduId: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/education/${encodeURIComponent(eduId)}`, {
    method: "DELETE",
    headers: { "x-admin-key": key },
  });
  if (!res.ok) throw new Error("Failed to delete education");
  return res.json();
}

export async function adminUploadEducationLogo(eduId: string, file: File, key: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/admin/education/${encodeURIComponent(eduId)}/upload-logo`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload college logo");
  }
  return res.json();
}

// Recommendations Admin API
export async function adminAddRecommendation(recData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(recData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to add recommendation");
  }
  return res.json();
}

export async function adminUpdateRecommendation(recId: string, recData: any, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/recommendations/${encodeURIComponent(recId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": key,
    },
    body: JSON.stringify(recData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update recommendation");
  }
  return res.json();
}

export async function adminDeleteRecommendation(recId: string, key: string) {
  const res = await fetch(`${API_BASE}/api/admin/recommendations/${encodeURIComponent(recId)}`, {
    method: "DELETE",
    headers: { "x-admin-key": key },
  });
  if (!res.ok) throw new Error("Failed to delete recommendation");
  return res.json();
}

export async function adminUploadRecommendationAvatar(recId: string, file: File, key: string) {
  assertUploadSize(file);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/admin/recommendations/${encodeURIComponent(recId)}/upload-avatar`, {
    method: "POST",
    headers: {
      "x-admin-key": key,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload avatar");
  }
  return res.json();
}
