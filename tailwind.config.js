/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#ffffff',
        ink: {
          900: '#000000',
          700: '#27272b',
          500: '#666666',
          300: '#bdbdbd',
        },
        brand: {
          50: '#e4e9ff',
          100: '#e4e9ff',
          200: '#d2d4d7',
          300: '#a95ef8',
          400: '#5551ff',
          500: '#5551ff',
          600: '#5551ff',
          700: '#27272b',
          800: '#27272b',
          900: '#000000',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 22, 31, 0.04), 0 12px 32px -20px rgba(20, 22, 31, 0.18)',
        lift: '0 2px 4px rgba(20, 22, 31, 0.05), 0 22px 44px -24px rgba(20, 22, 31, 0.28)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
