/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070B16',
          900: '#0B1020',
          850: '#0E1527',
          800: '#111827',
          750: '#151D2F',
          700: '#1B253A',
          600: '#263149',
        },
        accent: {
          DEFAULT: '#6366F1',
          soft: '#818CF8',
          dim: '#4F46E5',
        },
        mint: {
          DEFAULT: '#22C55E',
          soft: '#4ADE80',
          dim: '#16A34A',
        },
        amber: {
          DEFAULT: '#F59E0B',
          soft: '#FBBF24',
        },
        coral: {
          DEFAULT: '#F87171',
          soft: '#FCA5A5',
        },
      },
      fontFamily: {
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(99, 102, 241, 0.22), 0 18px 60px -20px rgba(99, 102, 241, 0.45)',
        card: '0 24px 60px -36px rgba(0, 0, 0, 0.8)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.055) 1px, transparent 1px)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'slide-in-right': 'slide-in-right 0.25s ease-out both',
        'pulse-soft': 'pulse-soft 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
