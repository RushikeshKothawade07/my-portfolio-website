"use client";

import Link from "next/link";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import { AIAvatar3D } from "./AIAvatar3D";

interface HeroProps {
  onOpenChatbot?: () => void;
  title?: string;
  description?: string;
  currentRole?: string;
  location?: string;
  yearsOfExperience?: string;
  focus?: string;
  avatarUrl?: string;
  resumeUrl?: string;
}

export function Hero({
  onOpenChatbot,
  title = "Thinking. Building. Delivering.",
  description = "I build production GenAI workflows, multi-agent systems, and scalable backend infrastructure that solve real-world problems.",
  currentRole = "ANALYST – GENAI & LLM ENGINEERING AT DELOITTE",
  location = "Hyderabad, India",
  yearsOfExperience = "2.5+ Years",
  focus = "GenAI / Systems",
  avatarUrl = "/avatar.png",
  resumeUrl,
}: HeroProps) {
  // Split title if it contains periods or line breaks for editorial rendering
  const titleWords = title.split(".").map((w) => w.trim()).filter(Boolean);

  return (
    <section id="hero" className="relative min-h-[92vh] flex items-center pt-32 pb-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Text Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Eyebrow */}
            <div className="inline-flex items-center space-x-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold">
                AI ENGINEER
              </span>
              <span className="text-[#333833]">/</span>
              <span className="font-mono text-xs text-[#D1D5DB] uppercase">{currentRole}</span>
            </div>

            {/* Re-framed Main Editorial Headline */}
            <div className="space-y-0.5">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#FFFFFF] leading-[1.14]">
                {titleWords.length > 0 ? (
                  titleWords.map((word, i) => (
                    <span
                      key={i}
                      className={`block ${
                        i === 1 ? "text-[#B8F36B]" : "text-[#FFFFFF]"
                      } font-extrabold ${i > 0 ? "mt-0.5" : ""}`}
                    >
                      {word}.
                    </span>
                  ))
                ) : (
                  <span>{title}</span>
                )}
              </h1>
            </div>

            {/* Subheading - Refined, Proportional & Readable */}
            <p className="text-base sm:text-lg text-[#D1D5DB] max-w-xl leading-relaxed font-normal">
              {description}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/#projects"
                className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-[#B8F36B] text-[#0C0D0C] font-bold text-sm hover:bg-[#CCFF80] active:scale-95 transition-all shadow-md shadow-[#B8F36B]/15"
              >
                <span>Explore Work</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/#contact"
                className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl border border-[#2B302B] hover:border-[#B8F36B]/50 bg-[#141614] text-[#FFFFFF] font-medium text-sm hover:bg-[#1C1F1C] transition-all"
              >
                <span>Let&apos;s Connect</span>
              </Link>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-3.5 py-3 text-xs font-mono text-[#D1D5DB] hover:text-[#B8F36B] transition-colors"
                  title="Download Rushikesh's Resume"
                >
                  <Download className="w-3.5 h-3.5 text-[#B8F36B]" />
                  <span>Resume (PDF)</span>
                </a>
              )}
            </div>

            {/* Metadata Stats */}
            <div className="pt-6 border-t border-[#232723] grid grid-cols-3 gap-6">
              <div>
                <div className="text-sm font-mono uppercase text-[#A1A1AA] tracking-wider">
                  Location
                </div>
                <div className="text-lg font-extrabold text-[#FFFFFF] mt-1">
                  {location}
                </div>
              </div>
              <div>
                <div className="text-sm font-mono uppercase text-[#A1A1AA] tracking-wider">
                  Experience
                </div>
                <div className="text-lg font-extrabold text-[#B8F36B] mt-1">
                  {yearsOfExperience}
                </div>
              </div>
              <div>
                <div className="text-sm font-mono uppercase text-[#A1A1AA] tracking-wider">
                  Focus
                </div>
                <div className="text-lg font-extrabold text-[#FFFFFF] mt-1">
                  {focus || "GenAI / Systems"}
                </div>
              </div>
            </div>
          </div>

          {/* Right Topology Canvas (5 cols) */}
          <div className="lg:col-span-5 relative space-y-3">
            <AIAvatar3D name="Rushikesh Kothawade" />
            
            <button
              onClick={onOpenChatbot}
              className="w-full py-3 px-4 rounded-xl border border-[#232723] bg-[#141614] hover:border-[#B8F36B]/50 text-left flex items-center justify-between text-xs font-mono text-[#D1D5DB] hover:text-[#FFFFFF] transition-all group shadow-sm"
            >
              <span className="flex items-center space-x-2.5">
                <Sparkles className="w-4 h-4 text-[#B8F36B]" />
                <span className="text-sm font-sans font-medium">Ask Rushikesh AI about multi-agent architectures...</span>
              </span>
              <span className="text-xs uppercase text-[#B8F36B] font-bold">
                Chat →
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
