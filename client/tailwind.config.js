/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142B4A', // Primary Navy Blue
          dark: '#0e1e35',
          light: '#2457A7', // Secondary Royal Blue
          secondary: '#2457A7'
        },
        royal: {
          DEFAULT: '#2457A7',
          hover: '#1b4588',
          light: '#ebf2fc'
        },
        saffron: {
          DEFAULT: '#F2A541', // Accent Saffron
          hover: '#e0932e',
          light: '#fef6ec'
        },
        surface: {
          DEFAULT: '#FFFFFF', // Main Background
          alt: '#F3F6FA',     // Alternate Section Background
          light: '#F3F6FA',
          card: '#FFFFFF',
          border: '#E2E8F0'   // Borders
        },
        content: {
          DEFAULT: '#263445', // Main Text
          dark: '#263445',
          muted: '#64748B'    // Secondary Text
        },
        status: {
          success: '#16a34a',
          error: '#dc2626',
          warning: '#d97706'
        },
        brand: {
          50: '#F3F6FA',
          100: '#e5edf7',
          200: '#c5d7ed',
          300: '#94b6de',
          400: '#5c90cb',
          500: '#3873b5',
          600: '#2862a4',
          700: '#2457A7', // Secondary Royal Blue
          800: '#142B4A', // Primary Navy Blue
          900: '#142B4A', // Primary Navy Blue
          950: '#142B4A', // Primary Navy Blue
        },
        accent: {
          50: '#fef6ec',
          100: '#fdebd3',
          200: '#fbd4a4',
          300: '#f7bc74',
          400: '#f4a541',
          500: '#F2A541', // Accent Saffron
          600: '#e0932e',
          700: '#b8721c',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Source Sans 3', 'sans-serif'],
        marathi: ['"Noto Sans Devanagari"', 'sans-serif']
      }
    },
  },
  plugins: [],
}
