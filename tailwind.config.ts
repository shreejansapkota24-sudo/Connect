import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}", "./config/**/*.{ts,tsx}", "./data/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "rgb(var(--brand) / <alpha-value>)",
          dark: "rgb(var(--brand-dark) / <alpha-value>)",
          deeper: "rgb(var(--brand-deeper) / <alpha-value>)",
          light: "rgb(var(--brand-light) / <alpha-value>)",
          soft: "rgb(var(--brand-soft) / <alpha-value>)",
        },
        mountain: {
          DEFAULT: "#0F223D",
          mid: "#1B365D",
          deep: "#091527",
        },
        cream: {
          DEFAULT: "#FAF7F2",
          warm: "#F4EFE6",
        },
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          soft: "rgb(var(--ink-soft) / <alpha-value>)",
          mute: "rgb(var(--ink-mute) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-deva)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "var(--font-deva)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: {
        card: "0 4px 24px -6px rgba(15,34,61,0.08), 0 1px 3px rgba(15,34,61,0.04)",
        lift: "0 22px 48px -14px rgba(15,34,61,0.18), 0 4px 12px -4px rgba(15,34,61,0.06)",
        glow: "0 16px 40px -10px rgb(var(--brand) / 0.35)",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        fadeUp: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "none" } },
        floatSlow: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        chatPop: { from: { opacity: "0", transform: "translateY(12px) scale(0.96)" }, to: { opacity: "1", transform: "none" } },
        splashLogo: {
          "0%": { opacity: "0", transform: "scale(0.86) translateY(10px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        drawLine: {
          from: { strokeDashoffset: "360" },
          to: { strokeDashoffset: "0" },
        },
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        fadeUp: "fadeUp .55s cubic-bezier(0.22, 1, 0.36, 1) both",
        floatSlow: "floatSlow 5s ease-in-out infinite",
        chatPop: "chatPop .22s cubic-bezier(0.22, 1, 0.36, 1) both",
        splashLogo: "splashLogo 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both",
        drawLine: "drawLine 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards",
      },
    },
  },
  plugins: [],
};

export default config;
