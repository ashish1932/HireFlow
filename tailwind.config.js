/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#000000',
          light: '#f3f4f6',
          dark: '#111827',
        },
        secondary: {
          DEFAULT: '#6b7280',
          light: '#f9fafb',
        },
        success: {
          DEFAULT: '#059669',
          bg: '#f0fdf4',
        },
        warning: {
          DEFAULT: '#d97706',
        },
        danger: {
          DEFAULT: '#dc2626',
        },
        text: {
          main: '#0f172a',
          muted: '#64748b',
        },
        border: {
          subtle: '#e5e7eb',
        },
        bg: {
          main: '#ffffff',
          surface: '#ffffff',
        }
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      }
    },
  },
  plugins: [],
}
