/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'forest-green': '#165236',
        'deep-green': '#0E2E1E',
        'sage-green': '#7FAF88',
        'lime-accent': '#A6DF74',
        cream: '#ECF7ED',
        'mint-soft': '#DFF2E1',
        'dark-bg': '#101B16',
        'dark-card': '#16251E',
        'dark-border': '#243A2F',
      },
      fontFamily: {
        heading: ['Urbanist', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 10px 36px rgba(22, 82, 54, 0.12)',
        glow: '0 0 36px rgba(140, 214, 108, 0.35)',
      },
      backgroundImage: {
        'botanical-radial':
          'radial-gradient(circle at 18% 18%, rgba(166, 223, 116, 0.35), transparent 48%), radial-gradient(circle at 82% 24%, rgba(127, 175, 136, 0.32), transparent 52%), linear-gradient(160deg, #F3FBF3 0%, #E4F5E6 48%, #D6EED9 100%)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3.5s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(2deg)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
