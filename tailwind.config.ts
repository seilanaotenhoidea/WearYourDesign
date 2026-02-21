import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#080b19',
        abyss: '#100a2b',
        violet: '#4a2e7f',
        glow: '#d14cff'
      },
      boxShadow: {
        glow: '0 0 40px rgba(209,76,255,0.22)'
      }
    }
  },
  plugins: []
};

export default config;
