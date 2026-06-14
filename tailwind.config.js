/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // ElevenLabs parchment system
        canvas: '#fdfcfc',
        sand: '#f5f3f1',
        sand2: '#efece9',
        ash: '#e5e5e5',
        ink: '#000000',
        driftwood: '#777169',
        fog: '#a59f97',
        // fuel status — color as data only
        ok: '#16a34a',
        warn: '#d97706',
        bad: '#dc2626',
      },
      fontFamily: {
        display: ['Figtree', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        ring: 'rgba(0,0,0,0.06) 0px 0px 0px 1px, rgba(0,0,0,0.04) 0px 1px 2px 0px',
        card: 'rgba(0,0,0,0.4) 0px 0px 1px 0px, rgba(0,0,0,0.04) 0px 1px 1px 0px, rgba(0,0,0,0.04) 0px 2px 4px 0px',
        inset: 'rgba(0,0,0,0.075) 0px 0px 0px 0.5px inset',
      },
      keyframes: {
        'slide-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pop: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slide-up 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)',
        'fade-in': 'fade-in 0.2s ease-out',
        pop: 'pop 0.18s ease-out',
      },
    },
  },
  plugins: [],
}
