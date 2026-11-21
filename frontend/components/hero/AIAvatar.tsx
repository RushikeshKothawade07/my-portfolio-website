"use client";

import { useState } from "react";
import { Bot, Sparkles, Terminal, Code2 } from "lucide-react";

interface AIAvatarProps {
  avatarUrl?: string;
  name?: string;
}

export function AIAvatar({
  avatarUrl = "/avatar.png",
  name = "Rushikesh Kothawade",
}: AIAvatarProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative w-full aspect-[4/4.4] sm:aspect-[4/4.2] rounded-3xl bg-gradient-to-b from-[#161816] via-[#121412] to-[#0D0E0D] border border-[#262A26] p-4 flex flex-col justify-between overflow-hidden shadow-2xl shadow-black/60 group hover:border-[#B8F36B]/40 transition-all duration-500">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#B8F36B]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#B8F36B]/5 rounded-full blur-2xl pointer-events-none -ml-16 -mb-16" />

      {/* Top Header Bar */}
      <div className="relative z-10 flex items-center justify-between px-2 pt-1">
        <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-[#181A18]/90 border border-[#2B302B] backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B8F36B] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B8F36B]"></span>
          </span>
          <span className="font-mono text-[11px] text-[#E5E7EB] tracking-wider uppercase font-semibold">
            2D AI Agent
          </span>
        </div>

        <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#A1A1AA] uppercase tracking-widest bg-[#141614] px-2.5 py-1 rounded-md border border-[#232723]">
          <Terminal className="w-3 h-3 text-[#B8F36B]" />
          <span>v2.5_ACTIVE</span>
        </div>
      </div>

      {/* Main Avatar Centerpiece */}
      <div className="relative z-10 my-auto flex items-center justify-center w-full h-[72%]">
        {!imageError && avatarUrl ? (
          <div className="relative w-full h-full max-w-[280px] sm:max-w-[320px] rounded-2xl overflow-hidden border border-[#2B302B] group-hover:border-[#B8F36B]/50 transition-all bg-[#0A0B0A] flex items-center justify-center">
            <img
              src={avatarUrl}
              alt={`${name} 2D AI Avatar`}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        ) : (
          /* High-End 2D Stylized Vector AI Avatar Placeholder */
          <div className="relative w-full h-full max-w-[280px] sm:max-w-[320px] rounded-2xl border border-[#2B302B] bg-[#0A0B0A] flex flex-col items-center justify-center p-6 space-y-4 group-hover:border-[#B8F36B]/40 transition-all overflow-hidden">
            {/* Geometric circuit backdrop */}
            <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 border border-dashed border-[#B8F36B] rounded-full animate-spin-slow" />
              <div className="absolute w-36 h-36 border border-[#B8F36B]/40 rounded-full" />
            </div>

            {/* 2D Cybernetic Engineer Silhouette SVG */}
            <div className="relative w-28 h-28 rounded-full bg-[#181B18] border-2 border-[#B8F36B]/60 flex items-center justify-center shadow-lg shadow-[#B8F36B]/10">
              <svg
                viewBox="0 0 100 100"
                className="w-20 h-20 text-[#B8F36B]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Stylized 2D Face / Head Outline */}
                <circle cx="50" cy="38" r="18" className="stroke-[#FFFFFF]" strokeWidth="2.5" />
                {/* Tech Headset / Visor Accent */}
                <path d="M30 38 A20 20 0 0 1 70 38" className="stroke-[#B8F36B]" strokeWidth="3" />
                <rect x="42" y="34" width="16" height="6" rx="2" className="fill-[#B8F36B] stroke-none" />
                {/* Shoulder and Torso */}
                <path d="M24 82 C24 64 36 58 50 58 C64 58 76 64 76 82" className="stroke-[#FFFFFF]" strokeWidth="2.5" />
                {/* Circuit lines */}
                <path d="M50 58 L50 78" className="stroke-[#B8F36B]" strokeWidth="2" strokeDasharray="2 2" />
                <circle cx="50" cy="78" r="2.5" className="fill-[#B8F36B]" />
              </svg>

              <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-[#0C0D0C] border border-[#B8F36B]">
                <Code2 className="w-3.5 h-3.5 text-[#B8F36B]" />
              </div>
            </div>

            <div className="text-center space-y-1 relative z-10">
              <div className="text-sm font-bold text-[#FFFFFF] tracking-tight">
                Upload Ready: 2D AI Avatar
              </div>
              <p className="text-[11px] font-mono text-[#A1A1AA] max-w-[200px]">
                Drop your photo to display your personalized AI portrait
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Footer Chips */}
      <div className="relative z-10 flex items-center justify-between pt-2 border-t border-[#222522] px-2 text-xs font-mono">
        <span className="text-[#A1A1AA] flex items-center space-x-1.5">
          <Sparkles className="w-3 h-3 text-[#B8F36B]" />
          <span>Rushikesh Kothawade</span>
        </span>
        <span className="text-[#B8F36B] font-semibold">
          GenAI &amp; Multi-Agent
        </span>
      </div>
    </div>
  );
}
