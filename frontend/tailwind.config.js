/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: 'var(--brand-bg)',
          surface: 'var(--brand-surface)',
          elevated: 'var(--brand-elevated)',
          border: 'var(--brand-border)',
          primary: 'var(--brand-primary)',
          primaryGlow: 'var(--brand-primary-glow)',
          success: 'var(--brand-success)',
          danger: 'var(--brand-danger)',
          warning: 'var(--brand-warning)',
          muted: 'var(--brand-muted)',
          body: 'var(--brand-body)',
          heading: 'var(--brand-heading)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'glow-top': '0 -1px 12px var(--tw-shadow-color)',
        'premium': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'premium-lg': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
