/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0F0F14',
        surface: '#1A1A23',
        border: '#2A2A36',
        primary: '#F84464',
        accent: '#FFB400',
        success: '#22C55E',
        danger: '#EF4444',
        text: '#F5F5F7',
        muted: '#9CA3AF',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 12px 40px rgba(248, 68, 100, 0.18)',
      },
    },
  },
  plugins: [],
}
