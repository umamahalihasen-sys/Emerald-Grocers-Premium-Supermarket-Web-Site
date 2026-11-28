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
        forest: {
          50: "#f0f7f4",
          100: "#dbeef5",
          200: "#b5dfd1",
          300: "#80c4ab",
          400: "#4ea483",
          500: "#2d8664",
          600: "#1f6a4e",
          700: "#19543e",
          800: "#154332",
          900: "#123D2D",
          950: "#092219",
          DEFAULT: "#123D2D",
        },
        cream: {
          50: "#fdfcf9",
          100: "#FAF8F2",
          200: "#F4F0E5",
          300: "#EAE3D2",
          400: "#DDD1B9",
          DEFAULT: "#F4F0E5",
        },
        gold: {
          50: "#faf6ed",
          100: "#f3ead3",
          200: "#ebd8aa",
          300: "#dfbf7a",
          400: "#d4a94f",
          500: "#C9A45C",
          600: "#b58e45",
          700: "#947137",
          800: "#795b31",
          900: "#654c2c",
          DEFAULT: "#C9A45C",
        },
        darkText: "#26332C",
        lightBg: "#F8F8F5",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
