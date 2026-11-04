"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Github, Linkedin, Mail, FileText, ArrowUp } from "lucide-react";
import { ContactInfo } from "../../lib/types";
import { initialProfile } from "../../data/initialProfile";

interface FooterProps {
  contacts?: ContactInfo;
}

export function Footer({ contacts }: FooterProps) {
  const safeContacts = contacts || initialProfile.contacts;
  const [istTime, setIstTime] = useState("");
  const resumeUrl =
    safeContacts?.resumeUrl && safeContacts.resumeUrl !== "/resume.pdf"
      ? safeContacts.resumeUrl
      : undefined;
  const coverLetterUrl =
    safeContacts?.coverLetterUrl && safeContacts.coverLetterUrl !== "/cover-letter.pdf"
      ? safeContacts.coverLetterUrl
      : undefined;

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Indian Standard Time
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setIstTime(formatter.format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[#222622] bg-[#0E0F0E] pt-20 pb-14">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-14">
          {/* Identity (2 cols) */}
          <div className="md:col-span-2 space-y-3.5">
            <div className="font-mono text-base tracking-wider font-extrabold text-[#F9FAFB]">
              RUSHIKESH KOTHAWADE
            </div>
            <p className="text-base text-[#E5E7EB] max-w-md leading-relaxed">
              AI Engineer building production-ready GenAI architectures, multi-agent workflows, and scalable backend infrastructure. Thinking beyond the model.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center space-x-2.5 px-3.5 py-2 rounded-lg bg-[#141614] border border-[#262A26] text-sm font-mono text-[#D1D5DB]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B8F36B]"></span>
                <span>Pune / Bengaluru, India</span>
                <span className="text-[#333833]">|</span>
                <span className="text-[#F9FAFB] font-semibold">{istTime ? `${istTime} IST` : "IST"}</span>
              </div>
              {coverLetterUrl && (
                <a
                  href={coverLetterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-[#141614] hover:bg-[#1E221E] border border-[#262A26] hover:border-[#B8F36B]/50 text-xs sm:text-sm font-mono text-[#F9FAFB] hover:text-[#B8F36B] transition-all font-semibold"
                  title="Download Rushikesh's Cover Letter"
                >
                  <FileText className="w-3.5 h-3.5 text-[#B8F36B]" />
                  <span>Download Cover Letter</span>
                </a>
              )}
            </div>
          </div>

          {/* Connect (1 col) */}
          <div className="space-y-3.5">
            <div className="text-sm font-mono uppercase tracking-wider text-[#D1D5DB] font-bold">
              Connect
            </div>
            <ul className="space-y-2.5 text-base">
              {safeContacts?.github && (
                <li>
                  <a
                    href={safeContacts.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-[#D1D5DB] hover:text-[#B8F36B] transition-colors"
                  >
                    <Github className="w-4 h-4 text-[#B8F36B]" />
                    <span>GitHub</span>
                  </a>
                </li>
              )}
              {safeContacts?.linkedin && (
                <li>
                  <a
                    href={safeContacts.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-[#D1D5DB] hover:text-[#B8F36B] transition-colors"
                  >
                    <Linkedin className="w-4 h-4 text-[#B8F36B]" />
                    <span>LinkedIn</span>
                  </a>
                </li>
              )}
              {safeContacts?.email && (
                <li>
                  <a
                    href={`mailto:${safeContacts.email}`}
                    className="flex items-center space-x-2 text-[#D1D5DB] hover:text-[#B8F36B] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#B8F36B]" />
                    <span>Email</span>
                  </a>
                </li>
              )}
              {resumeUrl && (
                <li>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-[#D1D5DB] hover:text-[#B8F36B] transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[#B8F36B]" />
                    <span>Resume</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#222622] flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#9CA3AF] gap-4">
          <div className="flex items-center space-x-2">
            <span>© {new Date().getFullYear()} Rushikesh Kothawade.</span>
            <span className="text-[#333833]">|</span>
            <span className="text-[#D1D5DB]">Designed with engineering rigor.</span>
          </div>

          <div className="flex items-center space-x-6">
            <Link
              href="/admin"
              className="hover:text-[#B8F36B] transition-colors underline decoration-dotted"
            >
              Management Portal
            </Link>
            <button
              onClick={scrollToTop}
              className="flex items-center space-x-1.5 hover:text-[#FFFFFF] transition-colors"
              title="Return to top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 text-[#B8F36B]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
