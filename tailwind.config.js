/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta "caderno de rabiscos" — preto no papel branco.
        paper: '#f5f1e8', // papel off-white
        'paper-2': '#ece6d8', // papel um tom mais escuro (faixas/cards)
        ink: '#111111', // tinta/grafite principal
        'ink-soft': '#444444', // tinta secundária
        'ink-faint': '#8a8378', // texto apagado
        line: '#1a1a1a', // bordas desenhadas
      },
      fontFamily: {
        // Títulos manuscritos + corpo legível.
        display: ['"Patrick Hand"', 'cursive'],
        hand: ['"Caveat"', 'cursive'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        // Sombra tipo marcador: deslocada e dura, sem blur.
        sketch: '4px 4px 0 0 #111111',
        'sketch-sm': '2px 2px 0 0 #111111',
      },
      borderRadius: {
        // Cantos "tortos" (desenhados à mão).
        doodle: '255px 15px 225px 15px / 15px 225px 15px 255px',
        'doodle-2': '15px 225px 15px 255px / 255px 15px 225px 15px',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.6) rotate(-3deg)', opacity: '0' },
          '70%': { transform: 'scale(1.06) rotate(1deg)' },
          '100%': { transform: 'scale(1) rotate(0)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0) rotate(0)' },
          '20%, 60%': { transform: 'translateX(-4px) rotate(-1deg)' },
          '40%, 80%': { transform: 'translateX(4px) rotate(1deg)' },
        },
        // "Tremidinha" constante de desenho animado quadro a quadro.
        wiggle: {
          '0%, 100%': { transform: 'rotate(-0.6deg)' },
          '50%': { transform: 'rotate(0.6deg)' },
        },
      },
      animation: {
        pop: 'pop 0.35s ease-out',
        shake: 'shake 0.4s ease-in-out',
        wiggle: 'wiggle 0.3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
