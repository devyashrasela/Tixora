/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', "system-ui", "sans-serif"],
        brand: ["DynaPuff", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#5B2BE0",
          dark: "#4A1FC4",
          tint: "#EDE9FC",
          wash: "#F3F1FC",
        },
        ink: "#16131F",
        mute: "#5F5B72",
        line: "#E4E1F0",
      },
    },
  },
  plugins: [],
};
