/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#641E32',
          light: '#7E2740',
          dark: '#3D101F',
        },
        cinema: {
          bg: '#111013',
          surface: '#191619',
          elevated: '#221E23',
          border: '#2E282F',
          white: '#F5F0EB',
          gold: '#C5A16A',
          gray: '#89848A',
          available: '#3A6B4C',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
