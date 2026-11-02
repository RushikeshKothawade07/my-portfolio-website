"use client";

import { useState } from "react";
import Link from "next/link";
import { Project } from "../../lib/types";
import { ArrowUpRight, Github, ExternalLink, Image as ImageIcon, ChevronDown } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="rounded-2xl border border-[#262A26] bg-[#141614] hover:border-[#B8F36B]/60 transition-all duration-300 flex flex-col overflow-hidden group shadow-lg shadow-black/30">
      {/* Card Content Flow */}
      <div className="p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm uppercase px-3.5 py-1.5 rounded-full bg-[#181A18] text-[#B8F36B] border border-[#2B302B] font-bold">
            {project.category}
          </span>
          <div className="flex items-center space-x-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#9CA3AF] hover:text-[#F9FAFB] transition-colors p-1"
                aria-label={`GitHub source for ${project.title}`}
              >
                <Github className="w-5 h-5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#9CA3AF] hover:text-[#B8F36B] transition-colors p-1"
                aria-label={`Live demo for ${project.title}`}
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>

        {/* Title & Tagline */}
        <div className="space-y-2">
          <Link
            href={`/projects/${project.slug}`}
            className="group-hover:text-[#B8F36B] transition-colors inline-block"
          >
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB] flex items-center gap-2">
              <span>{project.title}</span>
              <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 -translate-y-0.5 group-hover:translate-x-0.5 transition-all text-[#B8F36B]" />
            </h3>
          </Link>
          <p className="text-base sm:text-lg text-[#F3F4F6] leading-relaxed">
            {project.tagline}
          </p>
        </div>

        {/* UI / Architecture Screenshot Frame */}
        <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden bg-[#0C0D0C] border border-[#262A26] group-hover:border-[#B8F36B]/50 transition-all">
          <img
            src={project.imageUrl || `/projects/${project.slug}.png`}
            alt={`${project.title} Interface & Architecture`}
            className="w-full h-full object-cover object-top filter contrast-105 group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = "none";
              const fallback = target.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = "flex";
            }}
          />
          <div className="hidden absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-2.5 bg-[#121412]">
            <div className="p-3 rounded-xl bg-[#181A18] border border-[#2B302B] text-[#B8F36B] shadow-inner">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#FFFFFF] uppercase tracking-wider block">
                UI &amp; System Interface
              </span>
              <span className="text-[11px] font-mono text-[#9CA3AF] block">
                Place screenshot at public/projects/{project.slug}.png
              </span>
            </div>
          </div>
        </div>

        {/* Collapsible Details Trigger (Hidden by default) */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-3 px-4 rounded-xl bg-[#181A18] hover:bg-[#202420] border border-[#262A26] hover:border-[#B8F36B]/50 flex items-center justify-between text-xs sm:text-sm font-mono text-[#E5E7EB] hover:text-[#B8F36B] transition-all"
        >
          <span className="font-semibold">
            {isExpanded ? "Hide Architecture & Problem Details" : "View Architecture & Problem Details"}
          </span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-300 ${
              isExpanded ? "rotate-180 text-[#B8F36B]" : "text-[#9CA3AF]"
            }`}
          />
        </button>

        {/* Collapsible Content */}
        {isExpanded && (
          <div className="space-y-4 pt-1 animate-in fade-in slide-in-from-top-2 duration-300">
            {/* Problem & Architectural Approach */}
            <div className="p-5 rounded-2xl bg-[#181A18] border border-[#262A26] space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#B8F36B] font-bold">
                The Engineering Problem
              </span>
              <p className="text-base text-[#F3F4F6] leading-relaxed">
                {project.problem}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#141614] border border-[#262A26] space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#B8F36B] font-bold">
                Architecture Overview
              </span>
              <p className="text-base text-[#F3F4F6] leading-relaxed">
                {project.architecture}
              </p>
            </div>

            {/* Highlights */}
            {project.highlights && project.highlights.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <span className="text-xs font-mono uppercase tracking-wider text-[#D1D5DB] font-bold">
                  Core Capabilities
                </span>
                <ul className="space-y-2">
                  {project.highlights.slice(0, 3).map((hl, i) => (
                    <li key={i} className="text-sm sm:text-base font-mono text-[#FFFFFF] flex items-start space-x-2.5">
                      <span className="text-[#B8F36B] font-bold text-base">›</span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Card Footer: Tech Stack & Deep Dive CTA (directly flows under details) */}
        <div className="pt-2 border-t border-[#262A26] space-y-4">
          {/* Technologies */}
          <div className="flex flex-wrap gap-2">
            {project.technologies.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="text-sm font-mono px-3 py-1.5 rounded-lg bg-[#181A18] text-[#F3F4F6] border border-[#262A26]"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 5 && (
              <span className="text-sm font-mono px-2.5 py-1.5 rounded-lg bg-[#181A18] text-[#D1D5DB]">
                +{project.technologies.length - 5}
              </span>
            )}
          </div>

          {/* Link to detail case study */}
          <Link
            href={`/projects/${project.slug}`}
            className="w-full py-3 px-4 rounded-xl bg-[#181A18] hover:bg-[#202420] text-xs font-mono text-[#F9FAFB] flex items-center justify-between transition-colors border border-[#2B302B] hover:border-[#B8F36B]/50 font-semibold"
          >
            <span>Read Architecture Case Study</span>
            <span className="text-[#B8F36B]">Explore →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
