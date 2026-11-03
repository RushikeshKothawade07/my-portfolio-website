"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Code2,
  Briefcase,
  User,
  Cpu,
  Mail,
  Bot,
  FileText,
  Github,
  Linkedin,
  X,
  Settings,
  Dumbbell,
  Globe,
} from "lucide-react";

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
  action: () => void;
  category: "Navigation" | "Actions" | "External";
}

interface CommandPaletteProps {
  onOpenChatbot?: () => void;
  resumeUrl?: string;
}

export function CommandPalette({ onOpenChatbot, resumeUrl }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const navigateTo = (hash: string) => {
    setIsOpen(false);
    if (window.location.pathname !== "/") {
      router.push(`/${hash}`);
    } else {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const commands: CommandItem[] = [
    {
      id: "about",
      title: "About Rushikesh",
      subtitle: "Engineering philosophy, portrait & background",
      icon: User,
      action: () => navigateTo("#about"),
      category: "Navigation",
    },
    {
      id: "experience",
      title: "Experience",
      subtitle: "Deloitte, DigitalMain, and enterprise AI engineering",
      icon: Briefcase,
      action: () => navigateTo("#experience"),
      category: "Navigation",
    },
    {
      id: "projects",
      title: "Projects",
      subtitle: "BidCraft, AI Meeting Assistant, Crypto Monitor, and Agentic Ops",
      icon: Code2,
      action: () => navigateTo("#projects"),
      category: "Navigation",
    },
    {
      id: "skills",
      title: "Technical Stack",
      subtitle: "LangGraph, RAG, FastAPI, Vertex AI, BigQuery, Docker",
      icon: Cpu,
      action: () => navigateTo("#skills"),
      category: "Navigation",
    },
    {
      id: "directory",
      title: "Directory & Links",
      subtitle: "LeetCode, Credly, GitHub, LinkedIn, Hugging Face, Kaggle",
      icon: Globe,
      action: () => navigateTo("#directory"),
      category: "Navigation",
    },
    {
      id: "contact",
      title: "Contact",
      subtitle: "Send a direct message or inquiry",
      icon: Mail,
      action: () => navigateTo("#contact"),
      category: "Navigation",
    },
    {
      id: "ask-ai",
      title: "Ask Rushikesh AI Assistant",
      subtitle: "Grounded Q&A regarding engineering skills and experience",
      icon: Bot,
      action: () => {
        setIsOpen(false);
        if (onOpenChatbot) onOpenChatbot();
      },
      category: "Actions",
    },
    ...(resumeUrl && resumeUrl !== "/resume.pdf"
      ? [
          {
            id: "resume",
            title: "Download Resume",
            subtitle: "Open official curriculum vitae (PDF)",
            icon: FileText,
            action: () => {
              setIsOpen(false);
              window.open(resumeUrl, "_blank");
            },
            category: "Actions" as const,
          },
        ]
      : []),
    {
      id: "leetcode",
      title: "LeetCode Profile",
      subtitle: "Algorithmic problem solving and data structures",
      icon: Globe,
      action: () => {
        setIsOpen(false);
        window.open("https://leetcode.com/u/rushikeshkothawade", "_blank");
      },
      category: "External",
    },
    {
      id: "credly",
      title: "Credly Credentials",
      subtitle: "Verified GCP and AWS certification badges",
      icon: Globe,
      action: () => {
        setIsOpen(false);
        window.open("https://www.credly.com/users/rushikesh-kothawade", "_blank");
      },
      category: "External",
    },
    {
      id: "github",
      title: "GitHub Profile",
      subtitle: "Explore open-source repositories and agent code",
      icon: Github,
      action: () => {
        setIsOpen(false);
        window.open("https://github.com/rushikeshkothawade", "_blank");
      },
      category: "External",
    },
    {
      id: "linkedin",
      title: "LinkedIn Profile",
      subtitle: "Connect professionally on LinkedIn",
      icon: Linkedin,
      action: () => {
        setIsOpen(false);
        window.open("https://linkedin.com/in/rushikesh-kothawade", "_blank");
      },
      category: "External",
    },
    {
      id: "admin",
      title: "Admin Management Portal",
      subtitle: "Add/edit skills, projects, and view visitor messages",
      icon: Settings,
      action: () => {
        setIsOpen(false);
        router.push("/admin");
      },
      category: "Actions",
    },
  ];

  const filteredCommands = commands.filter((cmd) => {
    const q = query.toLowerCase();
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-[#141614] border border-[#2B302B] rounded-2xl shadow-2xl shadow-black/80 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3.5 border-b border-[#222622]">
          <Search className="w-4 h-4 text-[#9CA3AF] mr-3" />
          <input
            type="text"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-[#F9FAFB] text-sm placeholder-[#9CA3AF] focus:outline-none"
          />
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded text-[#9CA3AF] hover:text-[#F9FAFB]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[#222622]/40">
          {filteredCommands.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[#9CA3AF]">
              No matching commands found.
            </div>
          ) : (
            filteredCommands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#1A1D1A] text-left group transition-colors"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="p-2 rounded-lg bg-[#181A18] border border-[#2B302B] text-[#B8F36B] group-hover:scale-105 transition-transform">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#F9FAFB] group-hover:text-[#B8F36B] transition-colors">
                        {cmd.title}
                      </div>
                      <div className="text-xs text-[#9CA3AF] line-clamp-1">
                        {cmd.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#181A18] text-[#9CA3AF] border border-[#2B302B]">
                    {cmd.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#222622] bg-[#101110] flex justify-between items-center text-[11px] text-[#9CA3AF] font-mono">
          <span>Navigate with cursor or search</span>
          <span className="flex items-center space-x-1">
            <kbd className="px-1.5 py-0.5 rounded bg-[#181A18] border border-[#2B302B] text-[#E5E7EB]">ESC</kbd>
            <span>to close</span>
          </span>
        </div>
      </div>
    </div>
  );
}
