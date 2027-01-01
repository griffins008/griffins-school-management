import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: { brand: { 50: "#eff8ff", 500: "#1677ff", 600: "#1167dc", 700: "#0d55b8" } }
    }
  },
  plugins: []
} satisfies Config;
