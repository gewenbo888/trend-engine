import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // deep predictive-terminal void — blue-black with a violet undertone
        void: {
          950: "#06070f",
          900: "#090b16",
          800: "#0d101f",
          700: "#141829",
          600: "#1c2139",
          500: "#28304f",
        },
        // signal — electric cyan/teal: momentum, flow, the live trend (primary)
        signal: {
          600: "#0fb8c4",
          500: "#22e6d6",
          400: "#5cf2e6",
          300: "#9bfaf1",
        },
        // surge — hot magenta/rose: virality, contagion, the breakout
        surge: {
          600: "#e0327a",
          500: "#ff4d8d",
          400: "#ff79ab",
          300: "#ffa9c8",
        },
        // pulse — amber/gold: attention, value, capital flow
        pulse: {
          600: "#e89412",
          500: "#ffb627",
          400: "#ffcb5c",
          300: "#ffe0a0",
        },
        // synth — violet: AI, prediction, synthetic & engineered trends
        synth: {
          600: "#6f4bff",
          500: "#8b6dff",
          400: "#aa93ff",
          300: "#cabfff",
        },
        // cool light text on void
        ghost: {
          50: "#f6f8fd",
          100: "#e9edf7",
          200: "#c4cbe0",
          300: "#969ec0",
          500: "#646c92",
          700: "#3a4061",
        },
      },
      fontFamily: {
        display: ['"Sora"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Manrope"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        zh: ['"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        signalcard: "inset 0 1px 0 rgba(155,250,241,0.06), 0 24px 60px -28px rgba(0,0,0,0.92)",
        glow: "0 0 40px -8px rgba(34,230,214,0.55)",
        glowsurge: "0 0 36px -8px rgba(255,77,141,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
