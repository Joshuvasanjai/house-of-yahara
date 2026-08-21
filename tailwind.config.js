export default {
  darkMode: "class",

  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        ink: {
          50: "#FAF7F2",
          100: "#F3EEE7",
          200: "#E7DED2",
          300: "#D3C5B5",
          400: "#A89885",
          500: "#7A6C5B",
          600: "#5B4F43",
          700: "#43392F",
          800: "#2D241E",
          900: "#171311",
        },

        clay: {
          50: "#FFF9F2",
          100: "#F5EBDD",
          200: "#E9D3B0",
          300: "#D8B57B",
          400: "#C89A55",
          500: "#B88A44",
          600: "#9A7135",
          700: "#7B592B",
          800: "#5A4020",
          900: "#3D2B16",
        },

        sage: {
          50: "#f4f6f2",
          100: "#e3e9dc",
          200: "#c7d3b8",
          300: "#a3b88e",
          400: "#7d9a68",
          500: "#5e7c4b",
          600: "#4a633b",
          700: "#3a4e30",
          800: "#2d3b26",
          900: "#1f2919",
        },
      },

      fontFamily: {
        serif: ["EB Garamond", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },

  plugins: [],
};
