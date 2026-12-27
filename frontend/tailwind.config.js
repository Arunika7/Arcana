/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        arcana: {
          bg: "#080411",
          deep: "#0d071d",
          card: "#130c29",
          panel: "rgba(22, 14, 46, 0.75)",
          border: "rgba(212, 175, 55, 0.25)",
          gold: "#D4AF37",
          goldLight: "#FFE599",
          goldDark: "#997314",
          purple: "#7c3aed",
          accent: "#9333ea",
          muted: "#94a3b8"
        }
      },
      fontFamily: {
        serif: ["Cinzel", "Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"]
      },
      boxShadow: {
        'gold-glow': '0 0 25px -5px rgba(212, 175, 55, 0.35)',
        'mystic-glow': '0 0 35px -5px rgba(147, 51, 234, 0.3)',
      },
      backgroundImage: {
        'celestial-radial': 'radial-gradient(circle at 50% 20%, rgba(124, 58, 237, 0.15), rgba(8, 4, 17, 0.98) 70%)',
      }
    },
  },
  plugins: [],
}
