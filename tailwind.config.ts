import type { Config } from "tailwindcss";

// Design direction: "dispatch desk" — inspired by telegram/wire-service message
// slips, not a generic chat-app look. Deep ink-navy surface, warm signal-amber
// accent for anything "live" (unread, online, sending), paper-white bubbles.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0E1A",
          900: "#12162A",
          800: "#1B2038",
          700: "#262C4A",
          600: "#38406B",
        },
        paper: {
          50: "#FBFAF6",
          100: "#F3F1E8",
          200: "#E8E4D3",
        },
        signal: {
          400: "#F2B24A",
          500: "#E89A2C",
          600: "#C97F1B",
        },
        wire: {
          500: "#5B7FDE",
          600: "#4A69C0",
        },
        danger: {
          400: "#EF6B6B",
          500: "#DC4444",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        chat: "1.125rem",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 80%, 100%": { transform: "scale(0.6)", opacity: "0.4" },
          "40%": { transform: "scale(1)", opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(6px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 1.2s infinite ease-in-out",
        "slide-up": "slide-up 0.18s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
