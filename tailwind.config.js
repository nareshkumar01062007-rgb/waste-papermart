/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#173b31",
        "forest-deep": "#102d26",
        paper: "#f2f0e8",
        "paper-light": "#fbfaf5",
        acid: "#d8e774",
        copper: "#ad5b38",
        ink: "#202822",
        moss: "#58725d",
      },
      fontFamily: {
        sans: ["DM Sans", "Segoe UI", "sans-serif"],
        serif: ["DM Serif Display", "Georgia", "serif"],
        mono: ["DM Mono", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
