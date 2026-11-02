"use client";

import { CurrentlyExploringItem } from "../../lib/types";
import { Compass } from "lucide-react";

interface CurrentlyExploringProps {
  items: CurrentlyExploringItem[];
}

export function CurrentlyExploring({ items }: CurrentlyExploringProps) {
  return (
    <section id="exploring" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-14">
          <div className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
            08 / RESEARCH &amp; EXPERIMENTATION
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFFFFF]">
            Currently Exploring
          </h2>
          <p className="text-base sm:text-lg text-[#E5E7EB] max-w-xl mt-2 leading-relaxed font-normal">
            Active deep dives into emerging AI architectures, systems research, and high-performance engineering patterns.
          </p>
        </div>

        {/* Exploring Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-2xl bg-[#141614] border border-[#262A26] hover:border-[#B8F36B]/50 transition-all duration-200 space-y-3 group shadow-lg shadow-black/30"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-[#262A26]">
                <div className="flex items-center space-x-2.5">
                  <Compass className="w-4 h-4 text-[#B8F36B]" />
                  <span className="font-mono text-xs sm:text-sm text-[#FFFFFF] font-bold">
                    {item.topic}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#9CA3AF] px-2 py-0.5 rounded bg-[#181A18] border border-[#262A26]">
                  ACTIVE R&amp;D
                </span>
              </div>

              <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed pt-1">
                {item.focus}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
