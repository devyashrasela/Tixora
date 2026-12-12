/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        aurora: {
          teal: "#0D4F5C",
          cyan: "#14747F",
          coral: "#C95D4B",
          amber: "#D98A4E",
          ink: "#0B1721",
        },
        glass: {
          surface: "rgba(255, 255, 255, 0.14)",
          surfaceHover: "rgba(255, 255, 255, 0.20)",
          border: "rgba(255, 255, 255, 0.25)",
          scrim: "rgba(11, 23, 33, 0.45)",
        },
      },
      borderRadius: {
        card: "1.25rem",
        pill: "9999px",
      },
    },
  },
  plugins: [],
};
