import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        iim: {
          navy: "#1e3a8a",
          darkNavy: "#0f1f4b",
          deepNavy: "#0a1433",
          gold: "#d97706",
          goldLight: "#fef3c7",
          slate: "#334155",
        },
      },
    },
  },
  plugins: [],
};
export default config;
