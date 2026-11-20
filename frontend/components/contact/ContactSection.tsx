"use client";

import { useState } from "react";
import { ContactInfo } from "../../lib/types";
import { initialProfile } from "../../data/initialProfile";
import { sendContactForm } from "../../lib/api";
import {
  Mail,
  Copy,
  Check,
  Send,
  Linkedin,
  Github,
  FileText,
  AlertCircle,
  Loader2,
} from "lucide-react";

interface ContactSectionProps {
  contacts?: ContactInfo;
}

export function ContactSection({ contacts }: ContactSectionProps) {
  const safeContacts = contacts || initialProfile.contacts;
  const resumeUrl =
    safeContacts?.resumeUrl && safeContacts.resumeUrl !== "/resume.pdf"
      ? safeContacts.resumeUrl
      : undefined;
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    honeypot: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  const handleCopyEmail = () => {
    if (safeContacts?.email) {
      navigator.clipboard.writeText(safeContacts.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "idle", message: "" });

    try {
      const res = await sendContactForm(formData);
      if (res && res.success) {
        setStatus({
          type: "success",
          message: res.message || "Thank you! Your message was sent successfully.",
        });
        setFormData({ name: "", email: "", subject: "", message: "", honeypot: "" });
      } else {
        setStatus({
          type: "error",
          message: res?.message || "Unable to send message. Please try again.",
        });
      }
    } catch (err: any) {
      setStatus({
        type: "error",
        message: "An error occurred while transmitting your inquiry. Please reach out via email.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-14">
          <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
            09 / GET IN TOUCH
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
            Have an interesting problem to solve?
          </h2>
          <p className="text-lg sm:text-xl text-[#F3F4F6] max-w-xl mt-2 leading-relaxed font-normal">
            Always interested in conversations around AI, engineering, and building useful products.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct info & socials (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Email Copy Card */}
            <div className="p-7 rounded-2xl bg-[#141614] border border-[#232723] space-y-4 shadow-lg shadow-black/30">
              <div className="text-sm font-mono uppercase tracking-wider text-[#D1D5DB] font-bold">
                Direct Email
              </div>

              <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#0C0D0C] border border-[#262A26]">
                <span className="font-mono text-base sm:text-lg text-[#FFFFFF] font-bold truncate">
                  {safeContacts?.email || "rushikeshkothawade1@gmail.com"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-2 rounded-lg hover:bg-[#181A18] text-[#9CA3AF] hover:text-[#B8F36B] transition-colors shrink-0"
                  title="Copy email address"
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-[#B8F36B]" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              </div>

              {safeContacts?.phone && (
                <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#0C0D0C] border border-[#262A26]">
                  <span className="font-mono text-base sm:text-lg text-[#FFFFFF] font-bold truncate">
                    {safeContacts.phone}
                  </span>
                  <a
                    href={`tel:${safeContacts.phone.replace(/\s+/g, '')}`}
                    className="px-2.5 py-1 rounded-md bg-[#181A18] hover:bg-[#222622] text-[#B8F36B] transition-colors shrink-0 font-mono text-xs font-bold"
                  >
                    Call
                  </a>
                </div>
              )}

              <p className="text-base text-[#F3F4F6] leading-relaxed">
                Preferred for interview requests, architectural discussions, or technical collaboration inquiries.
              </p>
            </div>

            {/* Social Links */}
            <div className="space-y-3">
              <div className="text-sm font-mono uppercase tracking-wider text-[#D1D5DB] font-bold">
                Quick Links
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {safeContacts?.linkedin && (
                  <a
                    href={safeContacts.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-[#141614] border border-[#232723] hover:border-[#B8F36B]/50 text-sm font-mono text-[#FFFFFF] flex items-center justify-center space-x-2 transition-all hover:text-[#B8F36B]"
                  >
                    <Linkedin className="w-4 h-4 text-[#B8F36B]" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {safeContacts?.github && (
                  <a
                    href={safeContacts.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-[#141614] border border-[#232723] hover:border-[#B8F36B]/50 text-sm font-mono text-[#FFFFFF] flex items-center justify-center space-x-2 transition-all hover:text-[#B8F36B]"
                  >
                    <Github className="w-4 h-4 text-[#B8F36B]" />
                    <span>GitHub</span>
                  </a>
                )}

                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-[#141614] border border-[#232723] hover:border-[#B8F36B]/50 text-sm font-mono text-[#FFFFFF] flex items-center justify-center space-x-2 transition-all hover:text-[#B8F36B]"
                  >
                    <FileText className="w-4 h-4 text-[#B8F36B]" />
                    <span>Resume</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Working Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="p-8 sm:p-9 rounded-2xl bg-[#141614] border border-[#232723] space-y-5 shadow-xl shadow-black/40"
            >
              <div className="text-sm font-mono uppercase tracking-wider text-[#D1D5DB] pb-2 border-b border-[#232723] font-bold">
                Send a Message
              </div>

              {/* Honeypot field for bot spam trap */}
              <input
                type="text"
                name="honeypot"
                value={formData.honeypot}
                onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-mono uppercase text-[#D1D5DB] font-bold">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#0C0D0C] border border-[#262A26] text-[#FFFFFF] text-base placeholder-[#6B7280] focus:outline-none focus:border-[#B8F36B] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-mono uppercase text-[#D1D5DB] font-bold">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#0C0D0C] border border-[#262A26] text-[#FFFFFF] text-base placeholder-[#6B7280] focus:outline-none focus:border-[#B8F36B] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-mono uppercase text-[#D1D5DB] font-bold">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  placeholder="AI Engineer Opportunity / Project Inquiry"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl bg-[#0C0D0C] border border-[#262A26] text-[#FFFFFF] text-base placeholder-[#6B7280] focus:outline-none focus:border-[#B8F36B] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-mono uppercase text-[#D1D5DB] font-bold">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell me about the engineering challenge, team, or role..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl bg-[#0C0D0C] border border-[#262A26] text-[#FFFFFF] text-base placeholder-[#6B7280] focus:outline-none focus:border-[#B8F36B] transition-colors resize-none"
                />
              </div>

              {/* Status Message */}
              {status.type !== "idle" && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-mono flex items-center space-x-2.5 ${
                    status.type === "success"
                      ? "bg-[#B8F36B]/15 text-[#B8F36B] border border-[#B8F36B]/40"
                      : "bg-red-500/10 text-red-400 border border-red-500/30"
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{status.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-[#B8F36B] text-[#0C0D0C] font-bold text-base flex items-center justify-center space-x-2 hover:bg-[#CCFF80] active:scale-98 transition-all disabled:opacity-50 shadow-lg shadow-[#B8F36B]/10 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transmitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Inquiry</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
