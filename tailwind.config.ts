import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pbos: {
          navy: "#0f1117",
          indigo: "#6366f1"
        }
      },
      boxShadow: {
        glow: "0 0 40px rgba(99,102,241,0.25)"
      }
    }
  },
  plugins: []
};
export default config;
