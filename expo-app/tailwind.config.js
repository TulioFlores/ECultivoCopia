/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./lib/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Tema basado en ecultivo-web (globals.css tema claro)
        bg: {
          main: "#F9FAFB",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          hover: "#F3F4F6",
        },
        outline: {
          subtle: "#F3F4F6",
          strong: "#E5E7EB",
        },
        content: {
          main: "#111827",
          muted: "#4B5563",
        },
        brand: {
          main: "#228B22",
          hover: "#1B6F1B",
          subtle: "#F1FAF1",
          strong: "#145314",
        },
        error: {
          main: "#D32F2F",
          hover: "#B71C1C",
          subtle: "#FFEBEE",
        },
        success: {
          main: "#44A944",
          subtle: "#E3F5E3",
        },
        warning: {
          main: "#F59E0B",
          subtle: "#FEF3C7",
        },
        info: {
          main: "#3B82F6",
          subtle: "#EFF6FF",
        },
        bee: {
          DEFAULT: "#FBBF10",
          dark: "#854D0E",
          light: "#FEF9C3",
        },
        neutral: {
          50: "#F9FAFB",
          100: "#F3F4F6",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#1F2937",
          900: "#111827",
        },
      },
      fontFamily: {
        sans: ["System"],
      },
    },
  },
  plugins: [],
};
