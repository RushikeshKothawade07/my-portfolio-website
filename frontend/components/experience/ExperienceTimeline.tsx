"use client";

import { Experience } from "../../lib/types";
import { Calendar, MapPin, Sparkles, CheckCircle2 } from "lucide-react";

const MONTH_MAP: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

function parseDateToken(token: string): number {
  const lower = token.toLowerCase();
  if (/present|current|now|ongoing/.test(lower)) return 999912;
  const match = lower.match(
    /(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)?\s*(\d{4})/
  );
  if (!match) return 0;
  const year = parseInt(match[2], 10);
  const month = match[1] ? (MONTH_MAP[match[1]] ?? 12) : 12;
  return year * 100 + month;
}

function getPeriodSortWeight(period?: string): [number, number] {
  if (!period) return [0, 0];
  const parts = period.split(/\s*[–—-]\s*/);
  const start = parseDateToken(parts[0] || "");
  const end = parts.length > 1 ? parseDateToken(parts[1]) : start;
  return [end, start];
}

function sortExperiencesLatestFirst(items: Experience[] = []): Experience[] {
  return [...items].sort((a, b) => {
    const [endA, startA] = getPeriodSortWeight(a.period);
    const [endB, startB] = getPeriodSortWeight(b.period);
    if (endB !== endA) return endB - endA;
    return startB - startA;
  });
}

interface ExperienceTimelineProps {
  experiences: Experience[];
  internships?: Experience[];
}

function CompanyLogo({ company, logoUrl }: { company: string; logoUrl?: string }) {
  if (logoUrl) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#141614] border border-[#2B302B] flex items-center justify-center shrink-0 overflow-hidden shadow-md group-hover:border-[#B8F36B]/60 transition-colors">
        <img src={logoUrl} alt={company} className="w-full h-full object-cover" />
      </div>
    );
  }

  const isDeloitte = company.toLowerCase().includes("deloitte");
  const isDigitalMain = company.toLowerCase().includes("digitalmain");

  if (isDeloitte) {
    return (
      <div className="min-w-[115px] sm:min-w-[130px] h-10 px-3.5 rounded-xl bg-[#101110] border border-[#2B302B] flex items-center justify-center shrink-0 shadow-md group-hover:border-[#86BC25]/70 transition-all">
        <span className="font-bold text-sm tracking-tight text-[#FFFFFF] font-sans flex items-baseline select-none">
          Deloitte<span className="text-[#86BC25] text-base font-black ml-0.5 leading-none">●</span>
        </span>
      </div>
    );
  }

  if (isDigitalMain) {
    return (
      <div className="min-w-[115px] sm:min-w-[130px] h-10 px-3 rounded-xl bg-[#101110] border border-[#2B302B] flex items-center justify-center shrink-0 shadow-md group-hover:border-[#B8F36B]/70 transition-all">
        <span className="font-mono font-bold text-xs text-[#B8F36B] tracking-tight select-none">
          DigitalMain
        </span>
      </div>
    );
  }

  return (
    <div className="min-w-[115px] sm:min-w-[130px] h-10 px-3 rounded-xl bg-[#101110] border border-[#2B302B] flex items-center justify-center shrink-0 text-xs font-mono font-bold text-[#E5E7EB] truncate">
      {company}
    </div>
  );
}


const DEFAULT_DELOITTE_PROJECTS = [
  {
    title: "BidCraft – Enterprise RFP Automation Platform",
    badge: "Enterprise Platform • LangGraph",
    bullets: [
      "Architected a stateful GenAI platform on GCP using LangGraph and Gemini 2.5 Pro, cutting proposal turnaround time by 80% across 4+ business lines.",
      "Built a two-stage hybrid retrieval pipeline in BigQuery (embeddings + keyword search) across 1,500+ proposals, cutting search space by 90%+.",
      "Orchestrated grounded multi-agent workflows generating 25+ slide PowerPoint decks in under 6 minutes.",
      "Engineered an event-driven Cloud Run and Pub/Sub pipeline with zero idle cost."
    ]
  },
  {
    title: "AgentOps – AI Workflow Monitoring Platform",
    badge: "API & Workflows • FastAPI",
    bullets: [
      "Optimized SQL queries and API workflows, reducing query execution time by 30% and p95 latency by 25%.",
      "Migrated 10+ core microservice APIs from Flask to async FastAPI with Pydantic schemas, increasing throughput by 3.5x and reducing p99 latency by 35%."
    ]
  }
];

export function ExperienceTimeline({ experiences, internships }: ExperienceTimelineProps) {
  const sortedExperiences = sortExperiencesLatestFirst(experiences);
  const sortedInternships = sortExperiencesLatestFirst(internships || []);

  return (
    <section id="experience" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-14">
          <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
            03 / PROFESSIONAL TIMELINE
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
            Experience in Production AI
          </h2>
        </div>

        {/* Editorial Timeline */}
        <div className="relative border-l border-[#2B302B] ml-3 sm:ml-6 pl-6 sm:pl-10 space-y-14">
          {sortedExperiences.map((exp) => {
            const displayProjects =
              exp.projects && exp.projects.length > 0
                ? exp.projects
                : exp.company.toLowerCase().includes("deloitte")
                ? DEFAULT_DELOITTE_PROJECTS
                : undefined;

            return (
            <div key={exp.id} className="relative group">
              {/* Timeline marker */}
              <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#0C0D0C] border-2 border-[#B8F36B] group-hover:scale-125 transition-transform" />

              <div className="space-y-5">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3.5">
                    <CompanyLogo company={exp.company} logoUrl={exp.logoUrl} />
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                        {exp.role}
                      </h3>
                      <div className="text-lg font-bold text-[#B8F36B] font-mono mt-0.5">
                        {exp.company}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-sm font-mono text-[#D1D5DB]">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4 text-[#B8F36B]" />
                      <span>{exp.period}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4 text-[#B8F36B]" />
                      <span>{exp.location}</span>
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-lg sm:text-xl text-[#F9FAFB] leading-relaxed">
                  {exp.description}
                </p>

                {/* Key Contributions & Projects UI */}
                {displayProjects && displayProjects.length > 0 ? (
                  <div className="space-y-4 pt-1">
                    <div className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold">
                      Key Projects &amp; Platforms Delivered:
                    </div>
                    <div className="space-y-4">
                      {displayProjects.map((proj, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-6 rounded-2xl bg-[#121412] border border-[#262A26] hover:border-[#B8F36B]/50 transition-all space-y-4 shadow-lg shadow-black/25"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#212421]">
                            <div className="flex items-center space-x-2.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#B8F36B] shrink-0" />
                              <h4 className="text-lg sm:text-xl font-extrabold text-[#FFFFFF] tracking-tight">
                                {proj.title}
                              </h4>
                            </div>
                            {proj.badge && (
                              <span className="font-mono text-xs text-[#B8F36B] px-3 py-1 rounded-full bg-[#181A18] border border-[#B8F36B]/30 font-bold w-fit shrink-0">
                                {proj.badge}
                              </span>
                            )}
                          </div>
                          <ul className="space-y-2.5">
                            {proj.bullets.map((bullet, bIdx) => (
                              <li
                                key={bIdx}
                                className="flex items-start space-x-3 text-base sm:text-lg text-[#F3F4F6] leading-relaxed"
                              >
                                <CheckCircle2 className="w-5 h-5 text-[#B8F36B] shrink-0 mt-1" />
                                <span>{bullet.replace(/^(BidCraft|AgentOps):\s*/i, "")}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : exp.keyContributions && exp.keyContributions.length > 0 ? (
                  <div className="space-y-2 pt-1">
                    <ul className="space-y-2.5">
                      {exp.keyContributions.map((kc, i) => (
                        <li key={i} className="flex items-start space-x-3 text-base sm:text-lg text-[#F3F4F6] leading-relaxed">
                          <CheckCircle2 className="w-5 h-5 text-[#B8F36B] shrink-0 mt-1" />
                          <span>{kc.replace(/^(BidCraft|AgentOps):\s*/i, "")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Spotlight Initiative (e.g. BidCraft at Deloitte) */}
                {exp.spotlightProject && (
                  <div className="p-7 rounded-2xl border border-[#B8F36B]/30 bg-[#141614] space-y-4 mt-2 shadow-lg shadow-black/30">
                    <div className="flex items-center space-x-2 text-sm font-mono text-[#B8F36B] font-bold">
                      <Sparkles className="w-4 h-4" />
                      <span>SPOTLIGHT: {exp.spotlightProject.name}</span>
                    </div>
                    <p className="text-base sm:text-lg text-[#FFFFFF] leading-relaxed">
                      {exp.spotlightProject.summary}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {exp.spotlightProject.highlights.map((hl, i) => (
                        <div key={i} className="text-sm sm:text-base font-mono text-[#FFFFFF] flex items-start space-x-2">
                          <span className="text-[#B8F36B] font-bold">›</span>
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technologies used */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {exp.technologies.map((t) => (
                    <span
                      key={t}
                      className="px-3.5 py-1.5 rounded-md bg-[#161816] border border-[#2B302B] text-sm font-mono text-[#F3F4F6] hover:text-[#B8F36B] hover:border-[#B8F36B]/40 transition-colors"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );})}
        </div>

        {/* Dedicated Internships Section */}
        {sortedInternships.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[#232723] space-y-8">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold px-3 py-1 rounded-full bg-[#181A18] border border-[#2B302B]">
                EARLY ROLES &amp; INTERNSHIPS
              </span>
              <div className="h-[1px] flex-1 bg-[#232723]" />
            </div>

            <div className="relative border-l border-[#2B302B] ml-3 sm:ml-6 pl-6 sm:pl-10 space-y-10">
              {sortedInternships.map((intern) => (
                <div key={intern.id} className="relative group">
                  {/* Timeline marker */}
                  <div className="absolute -left-[31px] sm:-left-[47px] top-6 w-3.5 h-3.5 rounded-full bg-[#0C0D0C] border-2 border-[#B8F36B] group-hover:scale-125 transition-transform" />

                  <div className="p-6 sm:p-7 rounded-2xl bg-[#141614] border border-[#262A26] hover:border-[#B8F36B]/40 transition-all space-y-5 shadow-lg shadow-black/30">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center space-x-3.5">
                        <CompanyLogo company={intern.company} logoUrl={intern.logoUrl} />
                        <div>
                          <h4 className="text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
                            {intern.role}
                          </h4>
                          <div className="text-base font-mono text-[#B8F36B] font-bold mt-0.5">
                            {intern.company}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center space-x-1.5 text-xs font-mono px-3 py-1 rounded-full bg-[#181A18] text-[#D1D5DB] border border-[#262A26] shrink-0 w-fit">
                        <Calendar className="w-3.5 h-3.5 text-[#B8F36B]" />
                        <span>{intern.period}</span>
                      </span>
                    </div>

                    <p className="text-base sm:text-lg text-[#E5E7EB] leading-relaxed">
                      {intern.description}
                    </p>

                    {intern.keyContributions && intern.keyContributions.length > 0 && (
                      <ul className="space-y-2.5 pt-1">
                        {intern.keyContributions.map((kc, i) => (
                          <li key={i} className="flex items-start space-x-3 text-sm sm:text-base text-[#F3F4F6] leading-relaxed">
                            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#B8F36B] shrink-0 mt-1" />
                            <span>{kc.replace(/^(BidCraft|AgentOps):\s*/i, "")}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Technical Approach Pipeline */}
                    {intern.technicalApproach && intern.technicalApproach.length > 0 && (
                      <div className="p-4 sm:p-5 rounded-xl bg-[#101110] border border-[#262A26] space-y-3">
                        <div className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold">
                          Technical Approach Pipeline
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {intern.technicalApproach.map((step, sIdx) => (
                            <div key={step} className="flex items-center gap-2">
                              <span className="px-3 py-1.5 rounded-lg bg-[#161816] border border-[#2B302B] text-xs sm:text-sm font-mono text-[#F3F4F6]">
                                {step}
                              </span>
                              {sIdx < intern.technicalApproach!.length - 1 && (
                                <span className="text-[#B8F36B] font-mono font-bold text-sm" aria-hidden="true">
                                  &rarr;
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Example Use Case Showcase */}
                    {intern.exampleUseCase && (
                      <div className="p-4 sm:p-5 rounded-xl bg-[#101110] border border-[#262A26] space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#212421]">
                          <div className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold flex items-center space-x-2">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Example Use Case</span>
                          </div>
                          <span className="font-mono text-xs sm:text-sm font-bold text-[#B8F36B] px-3 py-1 rounded-md bg-[#182014] border border-[#B8F36B]/40">
                            {intern.exampleUseCase.symbolic}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                            Input Specification
                          </div>
                          <p className="text-sm sm:text-base italic text-[#FFFFFF] bg-[#141614] border border-[#232723] rounded-lg px-3.5 py-2.5">
                            &ldquo;{intern.exampleUseCase.input}&rdquo;
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                            NLP-Based Information Extraction
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                            {intern.exampleUseCase.extraction.map((item) => (
                              <div
                                key={item.label}
                                className="p-2.5 rounded-lg bg-[#141614] border border-[#232723] space-y-0.5"
                              >
                                <div className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                                  {item.label}
                                </div>
                                <div className="font-mono text-xs sm:text-sm font-bold text-[#F3F4F6]">
                                  {item.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1 pt-1">
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                            Downstream Application
                          </div>
                          <p className="text-sm text-[#D1D5DB] leading-relaxed">
                            {intern.exampleUseCase.application}
                          </p>
                        </div>
                      </div>
                    )}

                    {intern.technologies && intern.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-3 border-t border-[#262A26]">
                        {intern.technologies.map((t) => (
                          <span
                            key={t}
                            className="px-3 py-1 rounded-md bg-[#161816] border border-[#2B302B] text-xs font-mono text-[#F3F4F6]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
