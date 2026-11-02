import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug, getProfile } from "../../../lib/api";
import {
  ArrowLeft,
  Github,
  ExternalLink,
  Layers,
  AlertCircle,
  CheckCircle2,
  Cpu,
  FileCode2,
  Image as ImageIcon,
} from "lucide-react";
import { Navbar } from "../../../components/layout/Navbar";
import { Footer } from "../../../components/layout/Footer";

interface ProjectPageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  const profile = await getProfile();
  return profile.projects.map((p) => ({
    slug: p.slug,
  }));
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const project = await getProjectBySlug(params.slug);
  const profile = await getProfile();

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0D0E0D] text-[#D1D5DB] flex flex-col justify-between">
      <Navbar statusIndicator={profile.statusIndicator} />

      <main className="max-w-4xl mx-auto px-6 pt-32 pb-24 w-full">
        {/* Navigation Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/#projects"
            className="inline-flex items-center space-x-2 text-xs font-mono uppercase text-[#9CA3AF] hover:text-[#B8F36B] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all engineering products</span>
          </Link>
        </div>

        {/* Hero Header */}
        <div className="space-y-4 mb-12 border-b border-[#222622] pb-8">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-xs uppercase px-3 py-1 rounded-full bg-[#181A18] text-[#B8F36B] border border-[#262A26] font-semibold">
              {project.category}
            </span>
            <span className="text-xs font-mono text-[#9CA3AF]">
              ARCHITECTURE CASE STUDY
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#F9FAFB]">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[#D1D5DB] leading-relaxed max-w-2xl">
            {project.tagline}
          </p>

          {/* Action Links */}
          <div className="flex items-center space-x-4 pt-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#141614] border border-[#2B302B] hover:border-[#B8F36B]/50 text-xs font-mono text-[#F9FAFB] transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>View Repository</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#B8F36B] text-[#0E0F0E] font-semibold text-xs font-mono hover:bg-[#CCFF80] transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Launch Demo</span>
              </a>
            )}
          </div>
        </div>

        {/* UI / Architecture Visual Screenshot */}
        <div className="relative w-full h-64 sm:h-96 rounded-2xl overflow-hidden bg-[#0C0D0C] border border-[#262A26] shadow-2xl mb-12">
          <img
            src={project.imageUrl || `/projects/${project.slug}.png`}
            alt={`${project.title} Interface & Architecture`}
            className="w-full h-full object-cover object-top filter contrast-105"
          />
        </div>

        {/* Deep Dive Sections */}
        <div className="space-y-12">
          {/* 1. Problem Statement */}
          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-[#B8F36B] font-semibold">
              <AlertCircle className="w-4 h-4" />
              <span>01 / The Problem Context</span>
            </div>
            <div className="p-6 sm:p-7 rounded-2xl bg-[#141614] border border-[#262A26] text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
              {project.problem}
            </div>
          </section>

          {/* 2. Technical Architecture */}
          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-[#B8F36B] font-semibold">
              <Layers className="w-4 h-4" />
              <span>02 / System Architecture &amp; Data Flow</span>
            </div>
            <div className="p-6 sm:p-7 rounded-2xl bg-[#141614] border border-[#262A26] space-y-4">
              <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
                {project.architecture}
              </p>
            </div>
          </section>

          {/* 3. Engineering Challenges */}
          {project.challenges && project.challenges.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-[#B8F36B] font-semibold">
                <Cpu className="w-4 h-4" />
                <span>03 / Engineering Challenges Solved</span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {project.challenges.map((ch, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-xl bg-[#161816] border border-[#262A26] flex items-start space-x-3.5"
                  >
                    <span className="font-mono text-xs text-[#B8F36B] font-bold pt-0.5">
                      0{idx + 1}
                    </span>
                    <p className="text-sm text-[#E5E7EB] leading-relaxed">
                      {ch}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Implementation Decisions */}
          {project.decisions && project.decisions.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-[#B8F36B] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>04 / Key Architectural Decisions</span>
              </div>
              <div className="space-y-3">
                {project.decisions.map((dec, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-xl bg-[#141614] border border-[#262A26] text-sm text-[#D1D5DB] flex items-start space-x-3"
                  >
                    <span className="text-[#B8F36B] font-bold">›</span>
                    <span className="leading-relaxed">{dec}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. Core Capabilities / Highlights */}
          {project.highlights && project.highlights.length > 0 && (
            <section className="space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">
                05 / Product Highlights
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {project.highlights.map((hl, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#161816] border border-[#262A26] text-xs sm:text-sm font-mono text-[#F9FAFB] flex items-center space-x-3"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#B8F36B]"></span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 6. Technology Stack */}
          <section className="space-y-4 pt-4 border-t border-[#222622]">
            <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">
              <FileCode2 className="w-4 h-4" />
              <span>Full Technology Stack</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded-lg bg-[#141614] border border-[#262A26] text-xs font-mono text-[#E5E7EB]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer contacts={profile.contacts} />
    </div>
  );
}
