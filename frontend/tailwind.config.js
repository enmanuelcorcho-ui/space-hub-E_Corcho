/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sena: {
          green: '#39A900',
          dark: '#1e1e1e',
          darkGreen: '#00324D',
          lightGreen: '#eef9ea',
          accent: '#F57C00',
          gray: '#f8fafc',
          blue: '#0284c7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
