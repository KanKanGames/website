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
        background: '#0e0c0b',
        foreground: '#f1eae0',
        card: '#161311',
        'card-foreground': '#f1eae0',
        secondary: '#1f1b18',
        'secondary-foreground': '#f1eae0',
        muted: '#1b1714',
        'muted-foreground': '#b3a799',
        border: '#2c2622',
        'border-strong': '#3f3731',
        primary: '#e54835',
        'primary-foreground': '#fffaf5',
        accent: '#eb9a38',
        'accent-foreground': '#161210',
        moss: '#6bb864',
        paper: '#efe8dc',
        'paper-ink': '#161210',
        'paper-muted': '#594e45',
        'paper-border': '#cfc4b4',
        'paper-tint': '#e6ded0',
      },
      borderRadius: {
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
};
