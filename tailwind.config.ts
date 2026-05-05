import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#BFA37A",
          50: "#F8F4ED",
          100: "#F0E7D4",
          200: "#DFCBA0",
          300: "#CFB28E",
          400: "#BFA37A",
          500: "#A38758",
          600: "#866B40",
          700: "#5F4B2C",
        },
        navy: {
          DEFAULT: "#0B1120",
          50: "#1A2238",
          100: "#151B2D",
          200: "#0F1426",
          300: "#0B1120",
          400: "#070B16",
          500: "#04060E",
        },
        ash: {
          DEFAULT: "#E5E7EB",
          50: "#F8F9FB",
          100: "#E5E7EB",
          200: "#CBD0D8",
          300: "#9AA3B2",
          400: "#6B7280",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 4px 30px -10px rgba(191, 163, 122, 0.45)",
        soft: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 0 0 1px rgba(255,255,255,0.06)",
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #BFA37A 0%, #DFCBA0 50%, #BFA37A 100%)",
        "navy-gradient":
          "linear-gradient(180deg, #0B1120 0%, #151B2D 100%)",
        "hero-glow":
          "radial-gradient(80% 60% at 30% 20%, rgba(191,163,122,0.18) 0%, rgba(11,17,32,0) 60%)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 320ms ease-out",
        "toast-in": "toast-in 180ms ease-out",
        shimmer: "shimmer 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
