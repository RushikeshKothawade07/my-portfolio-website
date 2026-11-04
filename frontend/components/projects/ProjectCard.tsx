"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Project } from "../../lib/types";
import { ArrowUpRight, Github, ExternalLink, Image as ImageIcon, ChevronDown } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const currentImageSrc = project.imageUrl || `/projects/${project.slug}.png`;
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [currentImageSrc]);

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
                className="text-[#9CA3AF] hover:text-[#B8F36B] transition-colors p-2 rounded-lg hover:bg-[#181A18]"
                title="View Source Code"
                aria-label="View Source Code"
              >
                <Github className="w-5 h-5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#9CA3AF] hover:text-[#B8F36B] transition-colors p-2 rounded-lg hover:bg-[#181A18]"
                title="Open Live Deployment"
                aria-label="Open Live Deployment"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>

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
          {!imageError ? (
            <img
              key={currentImageSrc}
              src={currentImageSrc}
              alt={`${project.title} Interface & Architecture`}
              className="w-full h-full object-cover object-top filter contrast-105 group-hover:scale-105 transition-transform duration-500"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-2.5 bg-[#121412]">
              <div className="p-3 rounded-xl bg-[#181A18] border border-[#2B302B] text-[#B8F36B] shadow-inner">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-[#FFFFFF] uppercase tracking-wider block">
                  UI &amp; System Interface
                </span>
                <span className="text-[11px] font-mono text-[#9CA3AF] block">
                  Screenshot: {project.slug}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Collapsible Details Trigger */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-3 px-4 rounded-xl bg-[#181A18] hover:bg-[#202420] border border-[#262A26] hover:border-[#B8F36B]/50 flex items-center justify-between text-xs sm:text-sm font-mono text-[#E5E7EB] hover:text-[#B8F36B] transition-all"
        >
          <span className="font-semibold">
            {isExpanded ? "Hide Architecture & Problem Details" : "View Architecture & Problem Details"}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#B8F36B] transition-transform duration-300 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Collapsible Architecture & Challenge Deep Dive */}
        {isExpanded && (
          <div className="space-y-4 pt-3 border-t border-[#262A26] animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-[#B8F36B] font-bold tracking-wider">
                Problem Statement
              </span>
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                {project.problem}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-[#B8F36B] font-bold tracking-wider">
                Engineering Architecture
              </span>
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                {project.architecture}
              </p>
            </div>

            {project.highlights && project.highlights.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-mono uppercase text-[#B8F36B] font-bold tracking-wider">
                  Key Milestones &amp; Highlights
                </span>
                <ul className="space-y-1.5">
                  {project.highlights.map((h, i) => (
                    <li key={i} className="text-sm text-[#D1D5DB] flex items-start space-x-2">
                      <span className="text-[#B8F36B] font-mono mt-0.5">•</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#262A26]">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 rounded-md bg-[#0C0D0C] border border-[#2B302B] text-xs font-mono text-[#D1D5DB] font-medium"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
