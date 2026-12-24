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
        oat: "#DFD5C2",
        camel: "#C9B5A0",
        taupe: "#BB9C84",
        cream: "#F6F1E7",
        "cream-soft": "#EDE5D6",
        espresso: "#5B3415",
        ink: "#000000",
        "ink-photo": "#010101",
        whatsapp: "#40C351",
        "status-ok": "#2E6F40",
        "status-ok-bg": "#E3F2E7",
        "status-warn": "#9A5B13",
        "status-warn-bg": "#FBEED7",
        "status-err": "#9E2A2B",
        "status-err-bg": "#F9E4E4",
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
      },
      borderRadius: {
        pill: "80px",
        card: "20px",
        photo: "12px",
        chip: "10px",
      },
      boxShadow: {
        ambient: "0px 4px 7px rgba(0, 0, 0, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;

