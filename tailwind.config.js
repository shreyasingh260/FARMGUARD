/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Legacy (kept so existing pages don't break)
        forest: '#14532D',
        leaf: '#c9dc8a',
        canvas: '#F0F7EF',
        ink: '#17231C',
        muted: '#647067',
        // New design tokens
        fg: {
          dark: '#14532D',
          primary: '#228B45',
          sage: '#A7C4A0',
          light: '#F0F7EF',
          bg: '#FAFCFA',
          card: '#FFFFFF',
          text: '#17231C',
          muted: '#647067',
          border: '#E2EAE2',
          low: '#DCFCE7',
          moderate: '#FEF3C7',
          high: '#FEE2E2',
          info: '#DBEAFE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
        'card-lg': '18px',
        btn: '10px',
      },
      boxShadow: {
        soft: '0 2px 12px rgba(20,83,45,0.07)',
        card: '0 1px 4px rgba(20,83,45,0.06)',
      },
    },
  },
  plugins: [],
}
