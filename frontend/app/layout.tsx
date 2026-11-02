import type { Metadata } from "next";
import "./globals.css";
import { ScrollProgress } from "../components/ui/ScrollProgress";
import { CustomCursor } from "../components/ui/CustomCursor";
import { SpiderWebMesh } from "../components/ui/SpiderWebMesh";

export const metadata: Metadata = {
  title: "Rushikesh Kothawade | AI Engineer | Generative AI & Machine Learning",
  description:
    "Production-quality AI Engineer portfolio of Rushikesh Kothawade. Data Science Analyst at Deloitte building multi-agent architectures, RAG pipelines, and scalable backend infrastructure.",
  keywords: [
    "Rushikesh Kothawade",
    "AI Engineer",
    "Generative AI",
    "LangGraph",
    "Multi-agent Systems",
    "RAG",
    "FastAPI",
    "Deloitte",
    "Machine Learning",
    "System Design",
  ],
  authors: [{ name: "Rushikesh Kothawade" }],
  creator: "Rushikesh Kothawade",
  metadataBase: new URL("https://rushikesh.dev"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://rushikesh.dev",
    title: "Rushikesh Kothawade | AI Engineer",
    description:
      "AI Engineer with 2.5+ years of experience building AI-powered applications, multi-agent workflows, and scalable backend systems.",
    siteName: "Rushikesh Kothawade Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rushikesh Kothawade | AI Engineer",
    description:
      "Building intelligent systems. Thinking beyond the model. Data Science Analyst at Deloitte.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0E0F0E] text-[#F3F4F6] antialiased font-sans selection:bg-[#B8F36B] selection:text-[#0E0F0E] relative">
        <SpiderWebMesh />
        <ScrollProgress />
        <CustomCursor />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
