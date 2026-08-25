import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ABFASHION Primary & Neutral Palette
        wine: {
          50: "#FAF3F4",
          100: "#F3E3E6",
          200: "#E6C4CB",
          300: "#D39EAA",
          400: "#B86A7C",
          500: "#8C2C42",
          DEFAULT: "#5A1725", // Brand Primary Deep Burgundy / Wine
          600: "#5A1725",
          700: "#49101C",
          800: "#380B14",
          900: "#27060C",
          950: "#1A0307",
        },
        ivory: {
          DEFAULT: "#FAF7F0", // Warm Ivory background
          light: "#FFFDF9",
          dark: "#F2ECE0",
          border: "#E8DFD0",
        },
        gold: {
          light: "#D4B67E",
          DEFAULT: "#B08A45", // Muted Antique Gold Accent
          hover: "#9C7736",
          dark: "#7A5A23",
          muted: "#8C6A2E",
        },
        charcoal: {
          50: "#F6F5F5",
          100: "#E7E5E4",
          200: "#D1CDCA",
          300: "#A8A29D",
          400: "#78716C",
          500: "#57534E",
          DEFAULT: "#211E1C", // Deep Charcoal
          600: "#211E1C",
          700: "#1A1715",
          800: "#131110",
          900: "#0C0B0A",
        },
        beige: {
          light: "#F7F3EC",
          DEFAULT: "#E9E0D3", // Warm Beige
          dark: "#D8CCBC",
          border: "#D2C5B3",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "Inter", "-apple-system", "sans-serif"],
      },
      letterSpacing: {
        widest: ".15em",
        luxury: ".2em",
      },
      boxShadow: {
        card: "0 2px 12px -2px rgba(33, 30, 28, 0.06)",
        "card-hover": "0 12px 30px -4px rgba(90, 23, 37, 0.12)",
        drawer: "-4px 0 24px rgba(33, 30, 28, 0.15)",
        modal: "0 20px 40px -15px rgba(33, 30, 28, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
