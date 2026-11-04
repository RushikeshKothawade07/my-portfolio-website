"use client";

import { useEffect, useState } from "react";
import { getProfile } from "../lib/api";
import { Profile } from "../lib/types";
import { initialProfile } from "../data/initialProfile";

import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { CommandPalette } from "../components/layout/CommandPalette";
import { Hero } from "../components/hero/Hero";
import { About } from "../components/about/About";
import { ProfilesDirectory } from "../components/links/ProfilesDirectory";
import { ExperienceTimeline } from "../components/experience/ExperienceTimeline";
import { ProjectsSection } from "../components/projects/ProjectsSection";
import { SkillsSection } from "../components/skills/SkillsSection";
import { EducationSection } from "../components/education/EducationSection";
import { RecommendationsSection } from "../components/recommendations/RecommendationsSection";
import { CertificationsSection } from "../components/certifications/CertificationsSection";
import { ContactSection } from "../components/contact/ContactSection";
import { AskRushikeshModal } from "../components/chatbot/AskRushikeshModal";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const [profile, setProfile] = useState<Profile>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("rk_portfolio_profile");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return initialProfile;
  });
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    getProfile()
      .then((data) => {
        if (data) {
          setProfile(data);
          try {
            localStorage.setItem("rk_portfolio_profile", JSON.stringify(data));
          } catch {}
        }
      })
      .finally(() => setProfileLoaded(true));
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-[#F3F4F6] transition-colors selection:bg-[#B8F36B] selection:text-[#0C0D0C]">
      {/* Navigation */}
      <Navbar
        statusIndicator={profile.statusIndicator}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content Sections */}
      <main className="relative z-10 space-y-0">
        <Hero
          onOpenChatbot={() => setIsChatOpen(true)}
          title={profile.heroTitle}
          description={profile.heroDescription}
          currentRole={profile.currentRole}
          location={profile.location}
          yearsOfExperience={profile.yearsOfExperience}
          focus={profile.focus}
          resumeUrl={
            profileLoaded && profile.contacts?.resumeUrl !== "/resume.pdf"
              ? profile.contacts?.resumeUrl
              : undefined
          }
        />

        {/* 01 / PROFILE */}
        <About
          summary={profile.summary}
          careerDirection={profile.careerDirection}
          currentRole={profile.currentRole}
        />

        {/* 02 / VERIFIED PLATFORMS & DIRECTORY (Moved right after About Me) */}
        <ProfilesDirectory profiles={profile.profileLinks} />

        {/* 03 / PROFESSIONAL TIMELINE */}
        <ExperienceTimeline
          experiences={profile.experiences}
          internships={profile.internships}
        />

        {/* 04 / FEATURED ENGINEERING PRODUCTS */}
        <ProjectsSection projects={profile.projects} />

        {/* 05 / TECHNICAL CAPABILITIES */}
        <SkillsSection skills={profile.skills} />

        {/* 06 / ACADEMIC FOUNDATIONS */}
        <EducationSection
          education={profile.education}
          achievements={profile.achievements}
        />

        {/* 07 / ENDORSEMENTS & TESTIMONIALS */}
        <RecommendationsSection recommendations={profile.recommendations} />

        {/* 08 / AWARDS & VERIFIED CREDENTIALS */}
        <CertificationsSection
          certifications={profile.certifications}
          achievements={profile.achievements}
        />

        {/* 09 / GET IN TOUCH */}
        <ContactSection contacts={profile.contacts} />
      </main>

      {/* Footer */}
      <Footer contacts={profile.contacts} />

      {/* Floating Grounded AI Assistant */}
      <AskRushikeshModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpen={() => setIsChatOpen(true)}
      />

      {/* Command Palette (⌘K) */}
      <CommandPalette
        onOpenChatbot={() => setIsChatOpen(true)}
        resumeUrl={
          profileLoaded && profile.contacts?.resumeUrl !== "/resume.pdf"
            ? profile.contacts?.resumeUrl
            : undefined
        }
      />
    </div>
  );
}
