/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'forest-green': '#123D2A',
        'deep-green': '#0B2118',
        'sage-green': '#A8C3A0',
        'lime-accent': '#B6E388',
        cream: '#F6F5ED',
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
        glass: '0 8px 32px rgba(11, 33, 24, 0.22)',
        glow: '0 0 36px rgba(182, 227, 136, 0.25)',
      },
      backgroundImage: {
        'botanical-radial':
          'radial-gradient(circle at 20% 20%, rgba(182, 227, 136, 0.14), transparent 45%), radial-gradient(circle at 80% 30%, rgba(168, 195, 160, 0.12), transparent 50%)',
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
