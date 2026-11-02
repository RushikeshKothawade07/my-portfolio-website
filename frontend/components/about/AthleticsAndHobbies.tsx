"use client";

import { AthleticPursuit } from "../../lib/types";
import { Dumbbell, Waves, BookOpen, Activity, Flame } from "lucide-react";

interface AthleticsAndHobbiesProps {
  pursuits: AthleticPursuit[];
}

export function AthleticsAndHobbies({ pursuits }: AthleticsAndHobbiesProps) {
  const iconMap: Record<string, any> = {
    gym: Dumbbell,
    swimming: Waves,
    literature: BookOpen,
  };

  return (
    <section id="disciplines" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
              09 / PHYSICAL DISCIPLINE &amp; ROUTINES
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFFFFF]">
              Beyond the Terminal
            </h2>
          </div>
          <p className="text-base sm:text-lg text-[#E5E7EB] max-w-md leading-relaxed font-normal">
            High-output engineering requires sustained cognitive stamina. Physical conditioning fuels deep focus.
          </p>
        </div>

        {/* Disciplines Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pursuits.map((item) => {
            const Icon = iconMap[item.id] || Activity;

            return (
              <div
                key={item.id}
                className="p-7 rounded-2xl bg-[#141614] border border-[#262A26] hover:border-[#B8F36B]/50 transition-all duration-300 flex flex-col justify-between space-y-6 shadow-xl shadow-black/30 group"
              >
                <div className="space-y-4">
                  {/* Icon & Category */}
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-xl bg-[#181A18] border border-[#2B302B] text-[#B8F36B] group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#181A18] text-[#9CA3AF] border border-[#262A26]">
                      {item.category}
                    </span>
                  </div>

                  {/* Title & Routine Badge */}
                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-bold text-[#FFFFFF] group-hover:text-[#B8F36B] transition-colors">
                      {item.title}
                    </h3>
                    <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[#0C0D0C] border border-[#262A26] text-xs font-mono text-[#B8F36B] font-semibold">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{item.routine}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Mindset Philosophy Footer */}
                <div className="pt-4 border-t border-[#262A26] space-y-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">
                    Engineering Parallel
                  </span>
                  <p className="text-xs sm:text-sm font-mono text-[#E5E7EB] leading-relaxed">
                    &ldquo;{item.mindset}&rdquo;
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
