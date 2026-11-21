"use client";

import { useState } from "react";
import { Recommendation } from "../../lib/types";
import { Quote, ExternalLink, MessageSquareQuote } from "lucide-react";

interface RecommendationsSectionProps {
  recommendations?: Recommendation[];
}

export function RecommendationsSection({
  recommendations = [],
}: RecommendationsSectionProps) {
  const [activeTab, setActiveTab] = useState<"received" | "given">("received");

  const receivedList = recommendations.filter(
    (r) => (r.type || "received").toLowerCase() === "received"
  );
  const givenList = recommendations.filter(
    (r) => (r.type || "").toLowerCase() === "given"
  );

  const displayList = activeTab === "received" ? receivedList : givenList;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <section id="recommendations" className="py-24 border-t border-[#232723]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="font-mono text-sm uppercase tracking-widest text-[#B8F36B] font-bold mb-2">
              07 / ENDORSEMENTS &amp; TESTIMONIALS
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFFFF]">
              Recommendations
            </h2>
            <p className="text-sm sm:text-base text-[#9CA3AF] mt-2 max-w-xl">
              Verified peer recommendations and technical endorsements from teammates and engineering collaborators.
            </p>
          </div>

          {/* Subtabs: Received vs Given */}
          <div className="inline-flex p-1 rounded-xl bg-[#141614] border border-[#262A26] self-start md:self-auto">
            <button
              onClick={() => setActiveTab("received")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === "received"
                  ? "bg-[#1E221E] text-[#B8F36B] shadow-sm border border-[#2F352F]"
                  : "text-[#9CA3AF] hover:text-[#FFFFFF]"
              }`}
            >
              Received ({receivedList.length})
            </button>
            <button
              onClick={() => setActiveTab("given")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === "given"
                  ? "bg-[#1E221E] text-[#B8F36B] shadow-sm border border-[#2F352F]"
                  : "text-[#9CA3AF] hover:text-[#FFFFFF]"
              }`}
            >
              Given ({givenList.length})
            </button>
          </div>
        </div>

        {/* Recommendations Cards */}
        {displayList.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#141614] border border-[#262A26] text-center space-y-3">
            <MessageSquareQuote className="w-8 h-8 text-[#9CA3AF] mx-auto opacity-60" />
            <h3 className="text-base font-bold text-[#FFFFFF]">
              No {activeTab} recommendations recorded yet
            </h3>
            <p className="text-xs font-mono text-[#9CA3AF] max-w-md mx-auto">
              {activeTab === "given"
                ? "Given recommendations can be added and managed directly from the master management portal."
                : "Received peer endorsements will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {displayList.map((rec) => (
              <div
                key={rec.id}
                className="p-8 rounded-2xl bg-[#141614] border border-[#262A26] hover:border-[#B8F36B]/40 transition-all space-y-6 shadow-lg shadow-black/30 group"
              >
                {/* Author Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start space-x-4">
                    {/* Author Avatar or Monogram */}
                    {rec.authorAvatarUrl ? (
                      <img
                        src={rec.authorAvatarUrl}
                        alt={rec.authorName}
                        className="w-12 h-12 rounded-full object-cover border border-[#2B302B] shrink-0 shadow-sm"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#1A1D1A] border border-[#2B302B] text-[#B8F36B] font-mono font-bold flex items-center justify-center shrink-0 text-sm">
                        {getInitials(rec.authorName)}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center flex-wrap gap-2">
                        {rec.authorLinkedin ? (
                          <a
                            href={rec.authorLinkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-lg font-bold text-[#FFFFFF] hover:text-[#B8F36B] transition-colors inline-flex items-center gap-1.5"
                          >
                            <span>{rec.authorName}</span>
                            <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                          </a>
                        ) : (
                          <span className="text-lg font-bold text-[#FFFFFF]">
                            {rec.authorName}
                          </span>
                        )}

                        <span className="text-xs font-mono text-[#9CA3AF] px-2 py-0.5 rounded bg-[#181A18] border border-[#2B302B]">
                          · {rec.connectionDegree || "1st"}
                        </span>
                      </div>

                      <div className="text-sm text-[#D1D5DB] font-medium">
                        {rec.authorTitle}
                      </div>

                      {rec.relationship && (
                        <div className="text-xs font-mono text-[#9CA3AF]">
                          {rec.relationship}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* LinkedIn Direct Link Pill */}
                  {rec.authorLinkedin && (
                    <a
                      href={rec.authorLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-mono bg-[#181A18] border border-[#2B302B] text-[#D1D5DB] hover:text-[#B8F36B] hover:border-[#B8F36B]/50 transition-colors shrink-0 w-fit"
                      title="View full endorsement on LinkedIn"
                    >
                      <span>View on LinkedIn</span>
                      <ExternalLink className="w-3 h-3 text-[#B8F36B]" />
                    </a>
                  )}
                </div>

                {/* Recommendation Quote Content */}
                <div className="pt-4 border-t border-[#262A26] relative">
                  <Quote className="w-8 h-8 text-[#B8F36B]/20 absolute -top-1 left-0 -translate-y-1/2 pointer-events-none" />
                  <p className="text-base sm:text-lg text-[#F3F4F6] leading-relaxed italic pl-6 border-l-2 border-[#B8F36B]/40">
                    "{rec.text}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
