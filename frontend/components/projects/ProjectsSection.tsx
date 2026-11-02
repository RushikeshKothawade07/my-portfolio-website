"use client";

import { Project } from "../../lib/types";
import { ProjectCard } from "./ProjectCard";

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section id="projects" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
              04 / FEATURED ENGINEERING PRODUCTS
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
              Systems, Agents &amp; Pipelines
            </h2>
          </div>
          <p className="text-lg sm:text-xl text-[#F3F4F6] max-w-lg leading-relaxed font-normal">
            Production-grade architectures prioritizing schema determinism, async concurrency, and multi-agent coordination.
          </p>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {projects.map((project) => (
            <ProjectCard key={project.id || project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
