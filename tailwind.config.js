/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/flowbite-react/**/*.{js,mjs,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        porcelain: "#F4F6F9",
        ivory: "#E9EEF5",
        "warm-border": "#DDE4EE",
        emerald: {
          brand: "#1E40AF",
          deep: "#1E3A8A",
          soft: "#E8EEFC",
        },
        heather: {
          DEFAULT: "#0F766E",
          light: "#0D9488",
          soft: "#E6F6F4",
        },
        lime: {
          callout: "#BAE6FD",
        },
        amber: {
          callout: "#D97706",
        },
        charcoal: "#0F172A",
        stone: {
          muted: "#475569",
        },
      },
      fontFamily: {
        display: ['"Outfit"', '"Plus Jakarta Sans"', "sans-serif"],
        sans: ['"Plus Jakarta Sans"', '"Outfit"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
        urdu: ['"Noto Nastaliq Urdu"', '"Plus Jakarta Sans"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
