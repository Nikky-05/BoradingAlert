/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mist: "#f4f7fb",
        line: "#d9e2ec",
        brand: "#2563eb",
        success: "#059669",
        warning: "#d97706",
        danger: "#dc2626",
      },
      boxShadow: {
        panel: "0 14px 40px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
};
