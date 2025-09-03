import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef8ff',
          100: '#d6edff',
          200: '#aeddff',
          300: '#7bcbff',
          400: '#49b5ff',
          500: '#1d98ff',
          600: '#0b79db',
          700: '#085fae',
          800: '#0a4d89',
          900: '#0d416f',
        },
      },
    },
  },
  plugins: [],
};

export default config;

