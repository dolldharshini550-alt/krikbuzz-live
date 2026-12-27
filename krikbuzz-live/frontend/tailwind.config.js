/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kb: {
          bg: '#150A24',
          card: '#201036',
          border: '#3A1F5D',
          lime: '#C6F432',
          magenta: '#FF2E93',
          dark: '#150A24',
          cardDark: '#201036',
          borderDark: '#3A1F5D',
          lightBg: '#150A24',
          textLight: '#FFFFFF',
          red: '#FF2E93',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        lime: '0 12px 32px rgba(198, 244, 50, 0.32)',
        magenta: '0 10px 28px rgba(255, 46, 147, 0.34)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.95', transform: 'scale(1.06)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
