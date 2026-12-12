import type { Config } from "tailwindcss";

// Brand colours are CSS variables so the admin can change them in Settings → Brand
// without a rebuild (see src/lib/brand.ts and the root layout).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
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
        ink: { DEFAULT: "#1c1917", soft: "#57534e", mute: "#78716c" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-deva)", "system-ui", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: {
        card: "0 4px 24px -6px rgba(28,25,23,0.08), 0 1px 3px rgba(28,25,23,0.04)",
        lift: "0 22px 48px -14px rgba(28,25,23,0.18), 0 4px 12px -4px rgba(28,25,23,0.06)",
        glow: "0 16px 40px -10px rgb(var(--brand) / 0.35)",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        fadeUp: { from: { opacity: "0", transform: "translateY(18px)" }, to: { opacity: "1", transform: "none" } },
        kenBurns: { "0%": { transform: "scale(1.14)" }, "100%": { transform: "scale(1.0)" } },
        introBar: { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        floatSlow: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-7px)" } },
        chatPop: { from: { opacity: "0", transform: "translateY(12px) scale(0.96)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        fadeUp: "fadeUp .65s cubic-bezier(0.22, 1, 0.36, 1) both",
        kenBurns: "kenBurns 6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        introBar: "introBar 4.5s linear forwards",
        floatSlow: "floatSlow 5s ease-in-out infinite",
        chatPop: "chatPop .25s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
