/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        uganda: {
          red: '#D90000',
          black: '#000000',
          yellow: '#FCDC04',
          white: '#FFFFFF',
          grey: '#9E9E9E',
          'light-grey': '#F5F5F5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
