"use client";

interface AboutProps {
  summary?: string;
  careerDirection?: string;
  currentRole?: string;
}

export function About({
  summary = "AI Engineer specializing in production Generative AI, multi-agent systems, and scalable backend infrastructure. Currently at Deloitte architecting enterprise GenAI platforms on GCP using LangGraph, Gemini 2.5 Pro, BigQuery, and Cloud Run. Previously at DigitalMain engineering multimodal document pipelines and autonomous research agents. Pursuing M.Tech in AI/ML from BITS Pilani.",
  careerDirection = "Focused on distributed systems, agentic architectures, and building production-grade intelligent platforms that deliver measurable impact.",
  currentRole = "Analyst – Generative AI & LLM Engineering at Deloitte",
}: AboutProps) {
  return (
    <section id="about" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-12">
          <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
            01 / PROFILE
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
            More than models. I care about systems.
          </h2>
        </div>

        {/* Minimal Editorial Bio Card (No Photo) */}
        <div className="p-8 sm:p-12 rounded-3xl bg-[#141614] border border-[#232723] shadow-xl shadow-black/40">
          <div className="max-w-4xl space-y-5">
            <p className="text-base sm:text-lg text-[#F9FAFB] leading-relaxed font-normal">
              {summary}
            </p>

            <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed font-normal">
              {careerDirection}
            </p>

            <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
              Outside of engineering, I stay disciplined through gym strength training, swimming, and exploring technical papers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
