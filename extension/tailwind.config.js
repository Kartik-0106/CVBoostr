/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7f4",
          100: "#d7ece3",
          200: "#aed9c8",
          300: "#7bc0a8",
          400: "#4b9f83",
          500: "#2f8268",
          600: "#226753",
          700: "#1c5343",
          800: "#194337",
          900: "#15382e",
        },
        ink: {
          900: "#161a18",
          700: "#3a423e",
          500: "#69726d",
          300: "#a9b0ac",
          100: "#e7eae8",
        },
        amber: { 400: "#e0a63a", 500: "#c98a1f" },
        rose: { 400: "#d6684f", 500: "#bd4e37" },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
