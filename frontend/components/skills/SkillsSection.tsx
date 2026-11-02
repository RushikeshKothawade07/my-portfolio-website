"use client";

import { useState } from "react";
import { Terminal, Cpu, Database, Cloud, Code, GitBranch } from "lucide-react";

interface SkillsSectionProps {
  skills: Record<string, string[]>;
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categoryIcons: Record<string, any> = {
    "AI & Machine Learning": Cpu,
    Programming: Code,
    "Backend & Engineering": Terminal,
    "Cloud & Data": Cloud,
    Databases: Database,
    "Engineering Practices": GitBranch,
  };

  const categories = Object.keys(skills);

  return (
    <section id="skills" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
              05 / TECHNICAL CAPABILITIES
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
              Engineering Stack
            </h2>
          </div>
          <p className="text-lg sm:text-xl text-[#F3F4F6] max-w-lg leading-relaxed font-normal">
            Clustered by engineering domain. Verified through production systems, client deliverables, and coursework.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const Icon = categoryIcons[category] || Terminal;
            const items = skills[category] || [];
            const isHovered = activeCategory === category;

            return (
              <div
                key={category}
                onMouseEnter={() => setActiveCategory(category)}
                onMouseLeave={() => setActiveCategory(null)}
                className={`p-7 rounded-2xl border transition-all duration-200 bg-[#141614] flex flex-col justify-between ${
                  isHovered
                    ? "border-[#B8F36B]/60 shadow-lg shadow-black/40 -translate-y-1"
                    : "border-[#262A26]"
                }`}
              >
                <div className="space-y-4">
                  {/* Category Title & Icon */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#262A26]">
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 rounded-xl bg-[#181A18] text-[#B8F36B] border border-[#2B302B]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-mono text-sm sm:text-base font-bold uppercase text-[#FFFFFF]">
                        {category}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-[#D1D5DB]">
                      {items.length} TOOLS
                    </span>
                  </div>

                  {/* Skills typographic cluster */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {items.map((skill) => (
                      <span
                        key={skill}
                        className="px-3.5 py-1.5 rounded-lg bg-[#181A18] hover:bg-[#202420] border border-[#2B302B] text-sm font-mono text-[#FFFFFF] hover:text-[#B8F36B] transition-colors cursor-default"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#262A26] flex justify-between items-center text-xs font-mono text-[#D1D5DB]">
                  <span>Domain verified</span>
                  <span className="text-[#B8F36B] font-medium">● Active</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
