import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07080c",
        accent: "#5b8cff",
        danger: "#ff4d4d",
        chrome: "#c9d1dc",
      },
      fontFamily: {
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        pulseRed: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(255,77,77,.6)" },
          "50%": { boxShadow: "0 0 0 8px rgba(255,77,77,0)" },
        },
      },
      animation: { pulseRed: "pulseRed 1.6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
