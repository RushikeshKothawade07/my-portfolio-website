"use client";

import { useState, useEffect } from "react";
import { Education, Achievement } from "../../lib/types";
import { GraduationCap } from "lucide-react";

interface EducationSectionProps {
  education: Education[];
  achievements?: Achievement[];
}

function CollegeLogo({ logoUrl, institution }: { logoUrl?: string; institution: string }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [logoUrl]);

  if (logoUrl && !hasError) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#181A18] border border-[#2B302B] flex items-center justify-center p-1.5 overflow-hidden flex-shrink-0">
        <img
          key={logoUrl}
          src={logoUrl}
          alt={`${institution} logo`}
          className="w-full h-full object-contain"
          onError={() => setHasError(true)}
        />
      </div>
    );
  }

  return (
    <div className="p-3 rounded-xl bg-[#181A18] border border-[#2B302B] text-[#B8F36B] flex-shrink-0">
      <GraduationCap className="w-6 h-6" />
    </div>
  );
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section id="education" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-14">
          <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
            06 / ACADEMIC FOUNDATIONS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
            Degrees &amp; Graduate Studies
          </h2>
        </div>

        {/* Degrees Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {education.map((edu, idx) => (
            <div
              key={edu.id || idx}
              className="p-8 rounded-2xl bg-[#141614] border border-[#262A26] hover:border-[#B8F36B]/40 transition-all space-y-4 shadow-lg shadow-black/30"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-3.5">
                  <CollegeLogo logoUrl={edu.logoUrl} institution={edu.institution} />
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#FFFFFF]">
                      {edu.institution}
                    </h3>
                    <div className="text-sm font-mono text-[#D1D5DB]">
                      {edu.program}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {edu.cgpa && (
                    <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-sm font-mono bg-[#1E251A] border border-[#B8F36B]/40 text-[#B8F36B] font-bold w-fit">
                      {edu.cgpa}
                    </span>
                  )}
                  <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-sm font-mono bg-[#181A18] border border-[#2B302B] text-[#D1D5DB] font-bold w-fit">
                    {edu.status}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#262A26] space-y-2">
                <div className="text-lg font-bold text-[#FFFFFF]">
                  {edu.degree}
                </div>
                <div className="text-sm font-mono text-[#D1D5DB]">
                  {edu.period}
                </div>
                <p className="text-base sm:text-lg text-[#F3F4F6] leading-relaxed pt-1">
                  {edu.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
