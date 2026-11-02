"use client";

import { EngineeringProfileLink } from "../../lib/types";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

interface ProfilesDirectoryProps {
  profiles: EngineeringProfileLink[];
}

function BrandIcon({ id }: { id: string }) {
  switch (id) {
    case "leetcode":
      return (
        <svg className="w-6 h-6 text-[#FFA116]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .666-1.607L9.4 7.67l4.083-4.371c.525-.561.493-1.44-.07-1.966A1.365 1.365 0 0 0 13.483 0zm-2.88 8.42a1.381 1.381 0 0 0-.985.403l-4.57 4.571a1.382 1.382 0 0 0 1.954 1.954l4.57-4.571a1.38 1.38 0 0 0-.969-2.357z" />
        </svg>
      );
    case "youtube":
      return (
        <svg className="w-6 h-6 text-[#FF0000]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "credly":
      return (
        <svg className="w-6 h-6 text-[#FF6B00]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 3.6a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8zm-1.8 4.2v8.4l6-4.2-6-4.2z" />
        </svg>
      );
    case "huggingface":
      return (
        <svg className="w-6 h-6 text-[#FFD21E]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm-3.5 7a1.5 1.5 0 1 1-1.5 1.5A1.5 1.5 0 0 1 8.5 9Zm7 0a1.5 1.5 0 1 1-1.5 1.5A1.5 1.5 0 0 1 15.5 9Zm-3.5 8a5 5 0 0 1-4.24-2.33.75.75 0 0 1 1.28-.78A3.5 3.5 0 0 0 12 15.5a3.5 3.5 0 0 0 2.96-1.61.75.75 0 0 1 1.28.78A5 5 0 0 1 12 17Z" />
        </svg>
      );
    case "kaggle":
      return (
        <svg className="w-6 h-6 text-[#20BEFF]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.825 23.859c-.022.09-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.453 1.383v5.188c0 .188-.094.266-.281.266H5.438c-.188 0-.281-.078-.281-.266V.266C5.156.078 5.25 0 5.438 0h2.563c.188 0 .281.078.281.266v14.484l6.398-6.613c.14-.141.293-.211.457-.211h3.313c.164 0 .258.051.281.141.023.117-.023.234-.141.352l-6.328 6.422 6.586 8.648c.117.141.14.258.07.352z" />
        </svg>
      );
    case "github":
      return (
        <svg className="w-6 h-6 text-[#FFFFFF]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg className="w-6 h-6 text-[#0A66C2]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.979 0 1.778-.773 1.778-1.729V1.73C24 .774 23.205 0 22.225 0z" />
        </svg>
      );
    case "gfg":
    case "geeksforgeeks":
      return (
        <svg className="w-6 h-6 text-[#2F8D46]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.12 10.37c-.36-.45-.88-.72-1.46-.75-.38-.02-.76.08-1.08.28-.48.3-.77.82-.77 1.39v1.42c0 .57.29 1.09.77 1.39.32.2.7.3 1.08.28.58-.03 1.1-.3 1.46-.75.36-.45.54-1.03.54-1.64 0-.61-.18-1.19-.54-1.62zm-7.12 0c-.36-.45-.88-.72-1.46-.75-.38-.02-.76.08-1.08.28-.48.3-.77.82-.77 1.39v1.42c0 .57.29 1.09.77 1.39.32.2.7.3 1.08.28.58-.03 1.1-.3 1.46-.75.36-.45.54-1.03.54-1.64 0-.61-.18-1.19-.54-1.62zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.65 11.75c-.65.81-1.58 1.3-2.62 1.35-.68.04-1.37-.15-1.95-.53-.41-.27-.75-.62-.99-1.03-.24.41-.58.76-.99 1.03-.58.38-1.27.57-1.95.53-1.04-.05-1.97-.54-2.62-1.35-.65-.81-.98-1.85-.93-2.92.05-1.07.48-2.07 1.2-2.81.72-.74 1.7-1.15 2.77-1.15.54 0 1.08.1 1.57.31.49-.21 1.03-.31 1.57-.31 1.07 0 2.05.41 2.77 1.15.72.74 1.15 1.74 1.2 2.81.05 1.07-.28 2.11-.93 2.92z"/>
        </svg>
      );
    case "hackerrank":
      return (
        <svg className="w-6 h-6 text-[#00EA64]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm1.782 17.06h-3.564V6.94h3.564v4.062h-1.564v1.996h1.564v4.062zM7.34 14.862V9.138h1.996v5.724H7.34zm7.324 0V9.138h1.996v5.724h-1.996z" />
        </svg>
      );
    case "codeforces":
      return (
        <svg className="w-6 h-6" viewBox="0 0 24 24">
          <path fill="#FFD43B" d="M4.5 7.5a1.5 1.5 0 0 1 1.5 1.5v10.5a1.5 1.5 0 0 1-3 0V9a1.5 1.5 0 0 1 1.5-1.5z"/>
          <path fill="#1F8ACB" d="M12 3a1.5 1.5 0 0 1 1.5 1.5v15a1.5 1.5 0 0 1-3 0v-15A1.5 1.5 0 0 1 12 3z"/>
          <path fill="#FF334B" d="M19.5 12a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-3 0v-6a1.5 1.5 0 0 1 1.5-1.5z"/>
        </svg>
      );
    case "instagram":
      return (
        <svg className="w-6 h-6 text-[#E1306C]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      );
    case "x":
    case "twitter":
      return (
        <svg className="w-6 h-6 text-[#FFFFFF]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      );
    default:
      return <CheckCircle2 className="w-6 h-6 text-[#B8F36B]" />;
  }
}

export function ProfilesDirectory({ profiles }: ProfilesDirectoryProps) {
  return (
    <section id="footprint" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-14">
          <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
            02 / VERIFIED PLATFORMS &amp; DIRECTORY
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
            Engineering Footprint
          </h2>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl bg-[#141614] border border-[#232723] hover:border-[#B8F36B]/60 transition-all duration-300 flex items-center justify-between group shadow-xl shadow-black/30"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[#181A18] border border-[#2B302B] flex items-center justify-center p-2 group-hover:scale-110 transition-transform overflow-hidden shrink-0">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                  ) : (
                    <BrandIcon id={item.id} />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-lg sm:text-xl text-[#FFFFFF] group-hover:text-[#B8F36B] transition-colors">
                      {item.name}
                    </span>
                  </div>
                  <div className="text-base font-mono text-[#E5E7EB]">
                    {item.handle}
                  </div>
                  {item.badgeText && (
                    <div className="text-sm font-mono text-[#B8F36B]">
                      {item.badgeText}
                    </div>
                  )}
                </div>
              </div>

              <ArrowUpRight className="w-5 h-5 text-[#9CA3AF] group-hover:text-[#B8F36B] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
