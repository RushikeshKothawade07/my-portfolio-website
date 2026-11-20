"use client";

interface AboutProps {
  summary?: string;
  careerDirection?: string;
  currentRole?: string;
}

export function About({
  summary = "AI Engineer with 2.5+ years of experience engineering production GenAI applications, multi-agent systems, and scalable backend infrastructure. Currently at Deloitte (Analyst – Generative AI & LLM Engineering | Technology & Transformation, AI & Data) architecting enterprise GenAI platforms like BidCraft and AgentOps on GCP using LangGraph, Vertex AI (Gemini 2.5 Pro), BigQuery hybrid retrieval, and Cloud Run microservices. Previously Machine Learning Engineer at DigitalMain building multimodal document pipelines (Docling) and LangGraph research agents. Pursuing M.Tech in AI & ML from BITS Pilani (CGPA 7.50) and B.Tech from VIIT Pune (CGPA 9.64).",
  careerDirection = "Actively strengthening engineering fundamentals, system design, and distributed architectures while preparing for high-impact opportunities at leading product-based technology companies and FAANG.",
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
        <div className="p-8 sm:p-12 rounded-3xl bg-[#141614] border border-[#232723] shadow-xl shadow-black/40 space-y-8">
          <div className="max-w-4xl space-y-6">
            <p className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] leading-snug">
              {summary}
            </p>

            <p className="text-lg sm:text-xl text-[#F3F4F6] leading-relaxed font-normal">
              {careerDirection}
            </p>

            <p className="text-base sm:text-lg text-[#D1D5DB] leading-relaxed">
              Outside of engineering, I stay disciplined through gym strength training, swimming, and exploring technical papers.
            </p>
          </div>

          {/* Quick Technical Footprint Metadata Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-8 border-t border-[#232723]">
            <div className="p-5 rounded-2xl bg-[#181A18] border border-[#282C28] space-y-1.5">
              <span className="text-sm font-mono uppercase text-[#B8F36B] font-bold">Current Role</span>
              <div className="text-base sm:text-lg font-bold text-[#FFFFFF]">{currentRole}</div>
              <div className="text-sm font-mono text-[#D1D5DB]">Deloitte • Hyderabad, India</div>
            </div>

            <div className="p-5 rounded-2xl bg-[#181A18] border border-[#282C28] space-y-1.5">
              <span className="text-sm font-mono uppercase text-[#B8F36B] font-bold">Core Focus</span>
              <div className="text-base sm:text-lg font-bold text-[#FFFFFF]">Agentic AI &amp; Backend Systems</div>
              <div className="text-sm font-mono text-[#D1D5DB]">LangGraph • FastAPI • GCP</div>
            </div>

            <div className="p-5 rounded-2xl bg-[#181A18] border border-[#282C28] space-y-1.5">
              <span className="text-sm font-mono uppercase text-[#B8F36B] font-bold">Trajectory</span>
              <div className="text-base sm:text-lg font-bold text-[#FFFFFF]">Product &amp; FAANG Readiness</div>
              <div className="text-sm font-mono text-[#D1D5DB]">GATE AIR 3506 (Score 441) • BITS (CGPA 7.50)</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
