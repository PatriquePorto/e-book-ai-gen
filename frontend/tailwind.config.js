/** @type {import('tailwindcss').Config} */
export default {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#FBFAF7',
          100: '#F7F5F0',
          200: '#F0EDE5',
          300: '#E7E2D8',
        },
        ink: {
          950: '#141312',
          900: '#191817',
          800: '#2A2724',
          700: '#3D3934',
          600: '#57524A',
          500: '#6F695F',
          400: '#8C8578',
        },
        pine: {
          50: '#EFF3F1',
          100: '#DDE7E2',
          200: '#B9CEC5',
          400: '#5C8577',
          600: '#2C5247',
          700: '#234239',
          800: '#1B342C',
          900: '#14261F',
          950: '#0F1D18',
        },
        clay: {
          300: '#D9A987',
          400: '#C98F68',
          500: '#B97850',
          600: '#A2633D',
        },
        line: '#E5E0D6',
        'line-strong': '#D6CFC2',
        danger: '#A8453C',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 19, 18, 0.04), 0 12px 32px -16px rgba(20, 19, 18, 0.18)',
        input: '0 1px 2px rgba(20, 19, 18, 0.03)',
        button:
          'inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 1px 2px rgba(20, 19, 18, 0.16), 0 8px 20px -8px rgba(20, 38, 31, 0.35)',
        cover:
          '0 30px 60px -22px rgba(0, 0, 0, 0.65), 0 10px 24px -12px rgba(0, 0, 0, 0.45)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.23, 1, 0.32, 1)',
        gentle: 'cubic-bezier(0.77, 0, 0.175, 1)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out both',
        'float-soft': 'float-soft 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
