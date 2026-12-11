export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        adire: { 50: '#EEF0FA', 100: '#DDE1F5', 600: '#2F3FA3', 700: '#26358A', 900: '#141C4A' },
        marigold: { 400: '#F7C04F', 500: '#F2B134', 600: '#D9961A' },
        paper: '#F7F7FB', ink: '#14172B',
      },
      fontFamily: { display: ['"Bricolage Grotesque"', 'sans-serif'], sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: { lift: '0 1px 2px rgba(20,28,74,.06), 0 8px 24px -12px rgba(20,28,74,.25)' },
      keyframes: {
        rise: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: { rise: 'rise .5s ease-out both', fade: 'rise .25s ease-out both' },
    },
  },
  plugins: [],
};
