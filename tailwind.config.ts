import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FDF8F0',
        navy: '#192B41',
        'muted-slate': '#475569',
        'global-blue': '#004FFF',
        'eco-teal': '#006D77',
        'innovation-green': '#72D600',
        'hillside-ochre': '#A67A41',
        hairline: '#E2E8F0',
      },
      fontFamily: {
        display: ['var(--font-barlow)', 'Barlow', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 1px 2px rgba(25, 43, 65, 0.05), 0 6px 20px rgba(25, 43, 65, 0.04)',
        card: '0 1px 3px rgba(25, 43, 65, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
