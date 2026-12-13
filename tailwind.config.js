/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Cores de SUPERFÍCIE seguem o tema global (CSS vars em index.css).
        // Assim border-ink/bg-paper/text-ink etc. mudam com o tema do usuário.
        paper: 'var(--bg)',
        'paper-2': 'var(--panel-2)',
        'paper-3': 'var(--panel-2)',
        panel: 'var(--panel)',
        ink: 'var(--border)',
        'ink-soft': 'var(--muted)',
        'ink-faint': 'var(--faint)',
        text: 'var(--text)',
        line: 'var(--border)',
        accent: 'var(--accent)',
        // Cores FIXAS de categoria/status (identidade, não mudam com o tema).
        jogos: '#7c4dff',
        filmes: '#2bb3e8',
        series: '#18b566',
        animes: '#ff5c8a',
        quero: '#f0a500',
        jogando: '#2bb3e8',
        zerei: '#18b566',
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
