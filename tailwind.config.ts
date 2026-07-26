import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0E1420",
        panel: "#141B29",
        panelAlt: "#182236",
        border: "#2A3547",
        borderSoft: "#1E2739",
        ink: "#E7ECF3",
        muted: "#8A94A6",
        faint: "#5C6579",
        amber: "#E3A542",
        teal: "#4FD1C5",
        blue: "#5B8DEF",
        danger: "#E3696B",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
