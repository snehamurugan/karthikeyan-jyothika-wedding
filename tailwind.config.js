/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: '#4A101B',
        burgundy: '#651C2C',
        gold: '#B08D57',
        'gold-deep': '#7A5A2C',
        'gold-light': '#D9BC82',
        ivory: '#F5EBD8',
        parchment: '#E9D8B5',
        brown: '#39251D',
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        script: ['"Great Vibes"', '"Cormorant Garamond"', 'cursive'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
