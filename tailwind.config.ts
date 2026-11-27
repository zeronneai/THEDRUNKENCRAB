import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0E1F2B", soft: "#16303F", line: "#27465A" },
        foam: "#FBF4E4",
        amber: { DEFAULT: "#F2A30F", deep: "#C97A00", light: "#FFD466" },
        claw: { DEFAULT: "#D92B1E", deep: "#A31A10" },
        wood: { DEFAULT: "#B5651D", dark: "#6E3A10" },
        sea: "#1F7A7F",
        ok: "#3E9B4F",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        hand: ["var(--font-hand)", "cursive"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        cond: ["var(--font-cond)", "sans-serif"],
      },
      keyframes: {
        sway: { "0%,100%": { transform: "rotate(-7deg) translateX(-6px)" }, "50%": { transform: "rotate(7deg) translateX(6px)" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        ticker: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        pop: { "0%": { transform: "scale(.92)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
        drawer: { "0%": { transform: "translateX(100%)" }, "100%": { transform: "translateX(0)" } },
        sheet: { "0%": { transform: "translateY(100%)" }, "100%": { transform: "translateY(0)" } },
        wave: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        pour: { "0%": { height: "0%" }, "100%": { height: "var(--fill, 78%)" } },
        ring: { "0%": { transform: "rotate(0)" }, "100%": { transform: "rotate(360deg)" } },
      },
      animation: {
        sway: "sway 3.2s ease-in-out infinite",
        floaty: "floaty 5s ease-in-out infinite",
        ticker: "ticker 34s linear infinite",
        pop: "pop .35s cubic-bezier(.2,.9,.3,1.2) both",
        drawer: "drawer .3s cubic-bezier(.2,.9,.2,1) both",
        sheet: "sheet .32s cubic-bezier(.2,.9,.2,1) both",
        wave: "wave 9s linear infinite",
        "wave-slow": "wave 16s linear infinite",
        ring: "ring 40s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
