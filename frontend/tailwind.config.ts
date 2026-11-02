import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: "#101110",
          surface: "#181A18",
          card: "#141614",
          border: "#292D28",
          text: "#F2F2EC",
          muted: "#999E97",
          accent: "#B8F36B",
          accentHover: "#cbf988",
          accentGlow: "rgba(184, 243, 107, 0.15)",
        },
        light: {
          bg: "#F7F7F2",
          surface: "#FFFFFF",
          card: "#F0F0EA",
          border: "#E1E4DC",
          text: "#171917",
          muted: "#70756E",
          accent: "#729E3C",
          accentHover: "#5e8430",
          accentGlow: "rgba(114, 158, 60, 0.12)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "Geist Mono", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
