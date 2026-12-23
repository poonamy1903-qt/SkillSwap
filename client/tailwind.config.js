/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F6F2",
        sidebar: "#252638",
        ink: "#292936",
        muted: "#777782",
        stroke: "#E9E7E2",
        coral: "#E58B78",
        sun: "#F2D98D",
        skysoft: "#A9C7DD",
        lavender: "#E9E5F8",
        brand: {
          50: "#E9E5F8",
          100: "#DCD5F4",
          500: "#6257C8",
          600: "#6257C8",
          700: "#5146B5",
        },
      },
    },
  },
  plugins: [],
};
