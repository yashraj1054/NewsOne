/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        primaryStart: "#5B4BFF",
        primaryEnd: "#B84BFF",
      },
    },
  },
  plugins: [],
};

