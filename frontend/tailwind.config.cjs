/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#A67C52",
          50:  "#FAF6F2",
          100: "#F2E9DE",
          200: "#E5D3BC",
          300: "#D4B896",
          400: "#C4A484",
          500: "#A67C52",
          600: "#8B6440",
          700: "#6F4E30",
          800: "#4A3220",
          900: "#2A1A0E",
        },
        secondary: {
          DEFAULT: "#C4A484",
          light: "#EDE2D3",
        },
        brown: {
          50:  "#FAF6F2",
          100: "#F7F3ED",
          200: "#EDE2D3",
          300: "#E5D9CA",
          400: "#C4A484",
          500: "#A67C52",
          600: "#887B6D",
          700: "#6B5A4A",
          800: "#3D3025",
          900: "#1E1510",
        },
        surface: "#FFFFFF",
        background: "#F7F3ED",
        sidebar: "#EDE2D3",
        border: "#E5D9CA",
        "text-dark":  "#3D3025",
        "text-muted": "#887B6D",
        success: {
          DEFAULT: "#388E62",
          light:   "#D1FAE5",
          dark:    "#065F46",
        },
        warning: {
          DEFAULT: "#D49A36",
          light:   "#FEF3C7",
          dark:    "#92400E",
        },
        danger: {
          DEFAULT: "#C65B50",
          light:   "#FEE2E2",
          dark:    "#991B1B",
        },
        info: {
          DEFAULT: "#3B82F6",
          light:   "#DBEAFE",
          dark:    "#1E40AF",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(61, 48, 37, 0.08), 0 1px 2px 0 rgba(61, 48, 37, 0.06)",
        "card-hover": "0 4px 12px 0 rgba(61, 48, 37, 0.12), 0 2px 4px 0 rgba(61, 48, 37, 0.08)",
        sidebar: "2px 0 8px 0 rgba(61, 48, 37, 0.06)",
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
};
