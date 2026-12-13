/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'ln-black': '#000000',
        'ln-dark': '#0a0a0a',
        'ln-panel': '#141414',
        'ln-border': '#2a2a2a',
        'ln-red': '#ff1e1e',
        'ln-red-dark': '#c40000',
        'ln-gray': '#9a9a9a',
      },
      fontFamily: {
        display: ['"Archivo Black"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'ln-glow': '0 0 25px rgba(255, 30, 30, 0.35)',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '70%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-5px)' },
          '40%, 80%': { transform: 'translateX(5px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(255,30,30,0.4)' },
          '50%': { boxShadow: '0 0 22px rgba(255,30,30,0.85)' },
        },
      },
      animation: {
        pop: 'pop 0.35s ease-out',
        shake: 'shake 0.4s ease-in-out',
        'glow-pulse': 'glow-pulse 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
