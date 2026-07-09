/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tape: {
          case: '#2b2320',
          shell: '#e8dcc4',
          label: '#f4ecd8',
          reel: '#3a322d',
          accent: '#c1502e',
          accent2: '#8a9a5b',
        },
      },
      fontFamily: {
        hand: ['"Corben"', 'serif'],
        marker: ['"Corben"', 'serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
