"use client";

import { useState, useEffect } from "react";
import { Certification, Achievement } from "../../lib/types";
import { ShieldCheck, Award, ExternalLink, Image as ImageIcon, X } from "lucide-react";

interface CertificationsSectionProps {
  certifications: Certification[];
  achievements?: Achievement[];
}

function SafeImage({
  src,
  alt,
  className,
  fallbackLabel,
  fallbackHelp,
}: {
  src: string;
  alt: string;
  className: string;
  fallbackLabel: string;
  fallbackHelp?: string;
}) {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
  }, [src]);

  if (error || !src) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center space-y-1 bg-[#121412]">
        <ImageIcon className="w-5 h-5 text-[#B8F36B]" />
        <span className="text-xs font-mono font-bold text-[#FFFFFF]">
          {fallbackLabel}
        </span>
        {fallbackHelp && (
          <span className="text-[11px] font-mono text-[#9CA3AF]">
            {fallbackHelp}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
    />
  );
}

export function CertificationsSection({ certifications, achievements = [] }: CertificationsSectionProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<{ title: string; url: string } | null>(null);

  return (
    <section id="certifications" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
              08 / AWARDS &amp; VERIFIED CREDENTIALS
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
              Awards, Honors &amp; Certifications
            </h2>
          </div>
          <p className="text-lg sm:text-xl text-[#F3F4F6] max-w-lg leading-relaxed font-normal">
            National competitive milestones, cloud architecture accreditations, and verifiable digital badges.
          </p>
        </div>

        {/* 1. Competitive Awards & Honors */}
        {achievements.length > 0 && (
          <div className="mb-12 space-y-5">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold px-3 py-1 rounded-full bg-[#181A18] border border-[#2B302B]">
                COMPETITIVE EXAMINATIONS &amp; AWARDS
              </span>
              <div className="h-[1px] flex-1 bg-[#232723]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {achievements.map((ach, idx) => {
                const photoUrl = ach.imageUrl;
                return (
                  <div
                    key={idx}
                    className="p-7 rounded-2xl bg-[#141614] border border-[#B8F36B]/40 hover:border-[#B8F36B] transition-all space-y-4 shadow-xl shadow-black/40 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-3 rounded-xl bg-[#B8F36B] text-[#0C0D0C]">
                            <Award className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-lg sm:text-xl font-bold text-[#FFFFFF]">
                              {ach.title}
                            </h3>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-extrabold text-[#B8F36B] px-3.5 py-1.5 rounded-full bg-[#181A18] border border-[#B8F36B]/30">
                          {ach.rank}
                        </span>
                      </div>

                      <p className="text-base text-[#F3F4F6] leading-relaxed">
                        {ach.description}
                      </p>

                      {/* Photo / Scorecard Thumbnail Slot */}
                      {photoUrl && (
                      <div
                        onClick={() => setSelectedPhoto({ title: ach.title, url: photoUrl })}
                        className="relative w-full h-36 rounded-xl bg-[#0C0D0C] border border-[#262A26] hover:border-[#B8F36B]/50 transition-all cursor-pointer overflow-hidden group flex items-center justify-center"
                        title="Click to view full scorecard"
                      >
                        <SafeImage
                          src={photoUrl}
                          alt={`${ach.title} Scorecard`}
                          className="w-full h-full object-cover object-top opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                          fallbackLabel="Scorecard Photo Preview"
                          fallbackHelp={`Scorecard: ${ach.title}`}
                        />
                      </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#262A26] flex items-center justify-between text-sm font-mono">
                      <span className="text-[#9CA3AF]">
                        Competitive Examination
                      </span>
                      {ach.verificationUrl && (
                        <a
                          href={ach.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 text-[#B8F36B] hover:underline font-bold"
                        >
                          <span>Verify</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Professional Cloud & AI Certifications */}
        <div className="space-y-5">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#B8F36B] font-bold px-3 py-1 rounded-full bg-[#181A18] border border-[#2B302B]">
              PROFESSIONAL CLOUD &amp; DATA CERTIFICATIONS
            </span>
            <div className="h-[1px] flex-1 bg-[#232723]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {certifications.map((cert) => {
              const certPhotoUrl = cert.imageUrl || `/certificates/${cert.id}.png`;
              return (
                <div
                  key={cert.id}
                  className="p-6 rounded-2xl bg-[#141614] border border-[#262A26] hover:border-[#B8F36B]/60 transition-all flex flex-col justify-between space-y-4 shadow-lg shadow-black/30 group"
                >
                  <div className="space-y-4">
                    {/* Header with Issuer Pill */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#181A18] border border-[#2B302B] text-[#B8F36B] font-bold">
                        {cert.issuer}
                      </span>
                      <ShieldCheck className="w-5 h-5 text-[#B8F36B]" />
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-[#FFFFFF] group-hover:text-[#B8F36B] transition-colors leading-snug">
                        {cert.name}
                      </h3>
                      <div className="text-sm font-mono text-[#D1D5DB]">
                        Status: {cert.issued}
                      </div>
                    </div>

                    {/* Certificate / Badge Photo Slot */}
                    <div
                      onClick={() => setSelectedPhoto({ title: cert.name, url: certPhotoUrl })}
                      className="relative w-full h-32 rounded-xl bg-[#0C0D0C] border border-[#262A26] hover:border-[#B8F36B]/50 transition-all cursor-pointer overflow-hidden group/thumb flex items-center justify-center"
                      title="Click to view credential badge"
                    >
                      <SafeImage
                        src={certPhotoUrl}
                        alt={`${cert.name} Badge`}
                        className="w-full h-full object-contain p-2 opacity-80 group-hover/thumb:opacity-100 group-hover/thumb:scale-105 transition-all duration-300"
                        fallbackLabel="Certificate Badge Preview"
                        fallbackHelp={`Badge: ${cert.id}`}
                      />
                    </div>
                  </div>

                  {/* Footer with Verification */}
                  <div className="pt-4 border-t border-[#262A26] flex items-center justify-between">
                    <span className="text-sm font-mono text-[#D1D5DB]">
                      {cert.credentialId}
                    </span>

                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 text-sm font-mono text-[#B8F36B] hover:underline font-bold"
                    >
                      <span>Verify</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lightbox Photo Inspection Modal */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#141614] border border-[#2B302B] rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#262A26]">
              <h3 className="text-lg sm:text-xl font-bold text-[#FFFFFF]">
                {selectedPhoto.title}
              </h3>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="p-2 rounded-xl bg-[#181A18] text-[#9CA3AF] hover:text-[#FFFFFF] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full max-h-[70vh] overflow-hidden rounded-2xl bg-[#0C0D0C] border border-[#262A26] flex items-center justify-center p-4">
              <SafeImage
                src={selectedPhoto.url}
                alt={selectedPhoto.title}
                className="max-h-[65vh] w-auto object-contain rounded-lg"
                fallbackLabel="No image file found yet"
                fallbackHelp={selectedPhoto.url}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
