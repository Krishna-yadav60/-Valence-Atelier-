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
        charcoal: {
          DEFAULT: "#090907",
          deep: "#141410",
          elevated: "#1B1B16",
        },
        earth: {
          DEFAULT: "#6C5636",
          light: "#8A7049",
          dark: "#4E3E26",
        },
        sage: {
          DEFAULT: "#899D73",
          light: "#A3B58E",
          dark: "#6B7E57",
        },
        cream: {
          DEFAULT: "#E9E5DC",
          muted: "#C8C3B8",
        },
        ash: "#85847D",
      },
      fontFamily: {
        display: ["var(--font-syne)", "sans-serif"],
        serif: ["var(--font-cormorant)", "serif"],
        sans: ["var(--font-jakarta)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      letterSpacing: {
        editorial: "-0.03em",
        widecaps: "0.18em",
      },
    },
  },
  plugins: [],
};

export default config;
