/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        ink: "#13141a",
        slate: "#5b6172",
        mist: "#eef0f4",
        paper: "#fbfbfd",
        signal: "#2f5bff",
        right: "#0f9d6b",
        wrong: "#e0533d",
      },
    },
  },
  plugins: [],
};
