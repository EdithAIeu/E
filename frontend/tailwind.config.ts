import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0d0d0d",
        panel: "#141414",
        line: "#292929",
        ember: "#ff5b1f",
        "ember-soft": "#35170c",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255, 91, 31, .22), 0 18px 45px rgba(0, 0, 0, .28)",
      },
    },
  },
  plugins: [],
};

export default config;
