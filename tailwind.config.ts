import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        slateLine: "#d8dee7",
        ocean: "#0f6b7a",
        moss: "#5b7b4a",
        gold: "#c5892d",
        paper: "#f7f8f5"
      },
      boxShadow: {
        soft: "0 16px 50px rgba(23, 32, 42, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
