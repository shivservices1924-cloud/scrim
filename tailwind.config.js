/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rush: {
          dark: '#0E1117',
          darker: '#090C10',
          card: '#171C26',
          cardLight: '#1E2533',
          cardHover: '#242C3C',
          border: '#2A313E',
          orange: '#FF7A1A',
          orangeLight: '#FF923F',
          orangeDark: '#E0640C',
          orangeGlow: 'rgba(255, 122, 26, 0.35)',
          gold: '#FF7A1A',
          goldLight: '#FF923F',
          goldDark: '#E0640C',
          goldGlow: 'rgba(255, 122, 26, 0.35)',
          green: '#22C55E',
          red: '#EF4444',
          textMuted: '#8B949E'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Inter', 'Rajdhani', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}
