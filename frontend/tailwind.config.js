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
        night: {
          950: '#06070A',
          900: '#08090C',
          850: '#0A0C11',
          800: '#101218',
          750: '#141720',
          700: '#171922',
          600: '#20232D',
          500: '#2A2E3A',
        },
        mist: {
          50: '#FBFBFD',
          100: '#F5F5F7',
          200: '#DCDCDF',
          300: '#B9BBC4',
          400: '#9699A5',
          500: '#7C7F8B',
          600: '#5B5E6A',
        },
        iris: {
          200: '#DDD5FF',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
        },
        azure: '#67A8FF',
        ember: '#FF8D76',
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
        grotesk: ['Manrope', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 19, 18, 0.04), 0 12px 32px -16px rgba(20, 19, 18, 0.18)',
        input: '0 1px 2px rgba(20, 19, 18, 0.03)',
        button:
          'inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 1px 2px rgba(20, 19, 18, 0.16), 0 8px 20px -8px rgba(20, 38, 31, 0.35)',
        cover:
          '0 30px 60px -22px rgba(0, 0, 0, 0.65), 0 10px 24px -12px rgba(0, 0, 0, 0.45)',
        'cover-deep':
          '0 60px 90px -30px rgba(0, 0, 0, 0.85), 0 24px 48px -18px rgba(0, 0, 0, 0.6)',
        glow: '0 0 0 1px rgba(139, 92, 246, 0.24), 0 18px 60px -18px rgba(139, 92, 246, 0.5)',
        'glow-soft': '0 20px 90px -30px rgba(139, 92, 246, 0.45)',
        'inner-hair': 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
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
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -12px, 0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(0, -16px, 0) rotate(1.2deg)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '33%': { transform: 'translate3d(6px, -8px, 0)' },
          '66%': { transform: 'translate3d(-5px, -4px, 0)' },
        },
        marquee: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
        blink: {
          '0%, 45%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        shimmer: {
          from: { transform: 'translateX(-120%)' },
          to: { transform: 'translateX(220%)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.55' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out both',
        'float-soft': 'float-soft 7s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float-slow 12s ease-in-out infinite',
        drift: 'drift 14s ease-in-out infinite',
        marquee: 'marquee 38s linear infinite',
        blink: 'blink 1.1s step-end infinite',
        shimmer: 'shimmer 2.4s ease-in-out infinite',
        'spin-slow': 'spin-slow 26s linear infinite',
        'pulse-ring': 'pulse-ring 2.8s ease-out infinite',
      },
    },
  },
  plugins: [],
}
