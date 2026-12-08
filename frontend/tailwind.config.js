/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: '#080A0F',
        surface: '#0E1117',
        'surface-hover': '#161B22',
        teal: '#00D9A3',
        'teal-dim': 'rgba(0,217,163,0.15)',
        violet: '#6C47FF',
        'violet-dim': 'rgba(108,71,255,0.15)',
        danger: '#FF5C5C',
        warning: '#F59E0B',
        success: '#10B981',
        muted: 'rgba(255,255,255,0.5)',
        'border-subtle': 'rgba(255,255,255,0.07)',
        'border-hover': 'rgba(255,255,255,0.14)',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        inter: ['Inter', 'sans-serif'],
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'rotate-gradient': 'rotate-gradient 3s linear infinite',
        'dot-pulse': 'dot-pulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'rotate-gradient': {
          from: { '--angle': '0deg' },
          to: { '--angle': '360deg' },
        },
        'dot-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.7' },
          '50%': { transform: 'scale(1.3)', opacity: '1' },
        },
      },
      backgroundImage: {
        'gradient-teal-violet': 'linear-gradient(135deg, #00D9A3, #6C47FF)',
        'gradient-card-border': 'linear-gradient(135deg, rgba(0,217,163,0.3), rgba(108,71,255,0.3))',
      },
    },
  },
  plugins: [],
}
