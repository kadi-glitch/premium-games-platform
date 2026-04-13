/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark': {
          '900': '#0B0C10',
          '800': '#1A1C23',
          '700': '#2A2D35',
          '600': '#3A3D45',
        },
        'gold': {
          '500': '#D4AF37',
          '600': '#C99F31',
          '400': '#E5C158',
        },
      },
      fontFamily: {
        'sans': ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'sans-serif'],
      },
      boxShadow: {
        'gold': '0 0 20px rgba(212, 175, 55, 0.5)',
        'gold-lg': '0 0 40px rgba(212, 175, 55, 0.3)',
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(135deg, #0B0C10 0%, #0B0C10 50%, #1A1C23 100%)',
      },
    },
  },
  plugins: [],
};
