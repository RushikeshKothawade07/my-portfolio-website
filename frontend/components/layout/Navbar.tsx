"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Command } from "lucide-react";

interface NavbarProps {
  statusIndicator?: string;
  onOpenCommandPalette?: () => void;
}

export function Navbar({
  statusIndicator = "Available for Select Roles",
  onOpenCommandPalette,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "About", href: "/#about" },
    { label: "Footprint", href: "/#footprint" },
    { label: "Experience", href: "/#experience" },
    { label: "Projects", href: "/#projects" },
    { label: "Stack", href: "/#skills" },
    { label: "Certifications", href: "/#certifications" },
    { label: "Endorsements", href: "/#recommendations" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#0D0E0D]/90 backdrop-blur-md border-b border-[#222622] py-3.5 shadow-lg shadow-black/20"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        {/* Brand & Clean Status Badge */}
        <div className="flex items-center space-x-4">
          <Link
            href="/#hero"
            className="font-mono text-base tracking-wider font-bold text-[#F9FAFB] hover:text-[#B8F36B] transition-colors"
          >
            RK<span className="text-[#B8F36B]">/</span>AI-ENG
          </Link>

          {/* Clean, Refined Status Pill */}
          <div className="hidden sm:flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#151715] border border-[#222622]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B8F36B] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B8F36B]"></span>
            </span>
            <span className="text-xs font-mono text-[#E5E7EB] tracking-tight">
              Online
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-8 font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[#D1D5DB] hover:text-[#FFFFFF] transition-colors text-sm font-mono uppercase tracking-wider hover:text-[#B8F36B]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions: Cmd+K */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenCommandPalette}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-[#222622] bg-[#151715] hover:border-[#B8F36B]/50 text-[#9CA3AF] hover:text-[#F9FAFB] transition-all text-xs font-mono"
            title="Press Cmd+K to search"
          >
            <Command className="w-3.5 h-3.5" />
            <span className="text-[11px]">K</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md border border-[#222622] text-[#9CA3AF] hover:text-[#F9FAFB]"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#222622] bg-[#151715] px-6 py-4 space-y-3">
          <div className="flex items-center space-x-2 py-1 text-xs text-[#D1D5DB] font-mono border-b border-[#222622] pb-2">
            <span className="h-2 w-2 rounded-full bg-[#B8F36B] inline-block"></span>
            <span>Online</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm text-[#F9FAFB] hover:text-[#B8F36B] font-mono uppercase tracking-wide"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-[#222622] flex justify-between items-center">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenCommandPalette) onOpenCommandPalette();
              }}
              className="text-xs font-mono text-[#9CA3AF] hover:text-[#B8F36B] flex items-center space-x-1"
            >
              <Command className="w-3.5 h-3.5 mr-1" /> Search (⌘K)
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
