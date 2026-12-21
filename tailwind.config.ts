import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFFFFF",
        brand: { DEFAULT: "#62300F", dark: "#4A2209", soft: "#F8E3CE" },
        ink: "#2A1308",
        muted: "#7A5C48",
        line: "#EADCCD",
        tile: "#F7EBDF",
        circle: "#F6E0CC",
        wa: { DEFAULT: "#1E7B4E", dark: "#17633E" },
        gold: "#A9651A",
        danger: "#B3261E",
        badge: { DEFAULT: "#F3E7D3", text: "#5C3A12" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-lora)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 4px 16px rgba(98,48,15,.08)",
        sheet: "0 8px 24px rgba(42,27,18,.12)",
      },
      borderRadius: { hero: "28px" },
    },
  },
  plugins: [],
};
export default config;