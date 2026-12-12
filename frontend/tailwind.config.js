/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f2f1ff',
          100: '#e7e5ff',
          200: '#d1cdff',
          300: '#b0a8ff',
          400: '#8b7cfd',
          500: '#6f5bf6',
          600: '#5b3ee8',
          700: '#4c30cc',
          800: '#3f29a6',
          900: '#362584',
        },
        ink: {
          50: '#f7f7f9',
          100: '#eeeef2',
          200: '#dedfe5',
          300: '#c2c4ce',
          400: '#8e91a0',
          500: '#6b6e7d',
          600: '#535663',
          700: '#40424d',
          800: '#262830',
          900: '#16171d',
          950: '#0e0f13',
        },
        success: '#3f9e6b',
        warning: '#c98a24',
        danger: '#c2534f',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 18, 27, 0.04), 0 8px 24px -12px rgba(16, 18, 27, 0.18)',
        lift: '0 2px 4px rgba(16, 18, 27, 0.05), 0 16px 32px -16px rgba(16, 18, 27, 0.28)',
        panel: '0 24px 60px -24px rgba(16, 18, 27, 0.35)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
