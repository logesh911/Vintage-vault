/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    colors: { ink: '#11110f', panel: '#1b1a17', gold: '#c5a46d', cream: '#f3eee5' },
    fontFamily: { display: ['Playfair Display', 'serif'], sans: ['DM Sans', 'sans-serif'] }
  }},
  plugins: []
}
