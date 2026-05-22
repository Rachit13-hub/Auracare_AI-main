/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F6F3EE',
        'bg-2': '#FFFBF4',
        ink: '#1A1A1A',
        'ink-2': '#4A463F',
        muted: '#8B857A',
        line: '#E8E1D4',
        peach: '#FFB5A7',
        'peach-deep': '#FF8E7A',
        'peach-soft': '#FFE4DC',
        butter: '#FFD670',
        'butter-deep': '#F5BE3A',
        'butter-soft': '#FFF1C9',
        lav: '#8B7CFF',
        'lav-deep': '#6B58F2',
        'lav-soft': '#E5DFFF',
        green: '#B8D8B0',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(26,26,26,.05), 0 2px 8px rgba(26,26,26,.04)',
        md: '0 4px 12px rgba(26,26,26,.06), 0 12px 32px rgba(26,26,26,.06)',
        lg: '0 24px 60px -12px rgba(26,26,26,.18)',
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        'floaty-slow': 'floaty 10s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        'spin-slow': 'spin 12s linear infinite',
        'fade-in': 'fadeIn 0.6s ease forwards',
        'slide-up': 'slideUp 0.7s cubic-bezier(.22,.8,.32,1) forwards',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
