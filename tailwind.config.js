/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        amber: {
          horang: '#DC993B',
          light: '#E6AA50',
          dark: '#B87B25',
          deep: '#9E661A',
          soft: '#FBF4E7',
        },
        cream: {
          muzzle: '#F2EDD5',
          paper: '#FAF7F0',
          ivory: '#FFFDF8',
        },
        ink: {
          deep: '#111113',
          charcoal: '#18181B',
          warm: '#3A2E20',
          slate: '#52525B',
          muted: '#71717A',
          line: '#EAE3D2',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans KR"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
