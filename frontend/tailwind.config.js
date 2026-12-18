/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: '#F4FFFF',
        navy: {
          950: '#061116',
          900: '#071C24',
          850: '#08242E',
          800: '#0A3039',
          700: '#114450',
        },
        cyber: {
          300: '#5CF2FA',
          400: '#00E5F0',
          500: '#00BFA6',
          600: '#009683',
        },
        electric: {
          400: '#00E5F0',
          500: '#00BFA6',
          600: '#009E89',
        },
        cyan: {
          50: '#EEFEFF',
          100: '#D4FCFE',
          200: '#9BF6FC',
          300: '#4DEEF7',
          400: '#00E5F0',
          500: '#00BFA6',
          600: '#009482',
          700: '#0A3039',
          900: '#071C24',
        },
        slate: {
          100: '#F4FFFF',
          200: '#DCF0F3',
          300: '#B8D0D5',
          400: '#A5BEC3',
          500: '#709096',
          600: '#2E5B66',
          700: '#144450',
          800: '#0E343E',
          900: '#071C24',
          950: '#061116',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 22px -6px rgba(0, 229, 240, 0.28)',
        'glow-blue': '0 0 20px -6px rgba(0, 191, 166, 0.35)',
        'cyber-card': '0 12px 30px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 0 rgba(0, 229, 240, 0.08)',
      },
    },
  },
  plugins: [],
}
