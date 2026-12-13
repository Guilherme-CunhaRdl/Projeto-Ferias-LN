/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Base "papel" preto & branco…
        paper: '#f7f4ec',
        'paper-2': '#efe9dc',
        'paper-3': '#e6dfcf',
        ink: '#141210',
        'ink-soft': '#4a443d',
        'ink-faint': '#8a8276',
        line: '#1a1a1a',
        // …com acentos de cor pra dar vida (usados com parcimônia).
        accent: '#e8482b', // laranja-avermelhado (destaque principal)
        'accent-dark': '#c4371d',
        jogos: '#7c4dff', // roxo
        filmes: '#2bb3e8', // azul
        series: '#18b566', // verde
        animes: '#ff5c8a', // rosa
        quero: '#f0a500', // amarelo-mostarda
        jogando: '#2bb3e8', // azul
        zerei: '#18b566', // verde
      },
      fontFamily: {
        // Fonte principal com personalidade porém legível + uma display pesada.
        display: ['Fredoka', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sketch: '4px 4px 0 0 #141210',
        'sketch-sm': '2px 2px 0 0 #141210',
        soft: '0 6px 20px -6px rgba(20,18,16,0.25)',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '70%': { transform: 'scale(1.04)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-4px)' },
          '40%, 80%': { transform: 'translateX(4px)' },
        },
        'fade-up': {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        pop: 'pop 0.3s ease-out',
        shake: 'shake 0.4s ease-in-out',
        'fade-up': 'fade-up 0.25s ease-out',
      },
    },
  },
  plugins: [],
}
