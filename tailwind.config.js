/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './*.html',
    './partials/*.html',
    './js/*.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        pixel: ['Silkscreen', 'monospace'],
      },
      colors: {
        background: '#faf6f1',
        foreground: '#2c1810',
        card: '#ffffff',
        'card-foreground': '#2c1810',
        primary: '#8b5e3c',
        'primary-foreground': '#faf6f1',
        secondary: '#f0e6da',
        'secondary-foreground': '#2c1810',
        muted: '#f0e6da',
        'muted-foreground': '#68574b',
        accent: '#c49a6c',
        'accent-foreground': '#2c1810',
        border: '#ddd0c3',
        torch: '#d97706',
        'torch-soft': '#f59e0b',
        cavern: '#1a1310',
        'cavern-card': '#241b16',
        'cavern-border': '#3a2b23',
      },
      borderRadius: {
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
};
