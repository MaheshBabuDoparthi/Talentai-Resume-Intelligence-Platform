/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#080710',
        violetGlow: '#7c5cff',
        indigoPulse: '#4f46e5',
      },
      boxShadow: {
        glow: '0 0 35px rgba(124, 92, 255, 0.28)',
        card: '0 12px 40px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
