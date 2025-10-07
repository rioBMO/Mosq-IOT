/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#b8dcff',
          100: '#70baff',
          200: '#2997ff',
          300: '#0074e0',
          400: '#004e98',
          500: '#003f7a',
          600: '#002f5c',
          700: '#00203d',
          800: '#00101f',
          900: '#000000',
        },
        pumpkin: {
          DEFAULT: '#ff6700',
          100: '#331400',
          200: '#662900',
          300: '#993d00',
          400: '#cc5200',
          500: '#ff6700',
          600: '#ff8533',
          700: '#ffa366',
          800: '#ffc299',
          900: '#ffe0cc'
        },
        anti_flash_white: {
          DEFAULT: '#ebebeb',
          100: '#2f2f2f',
          200: '#5e5e5e',
          300: '#8d8d8d',
          400: '#bcbcbc',
          500: '#ebebeb',
          600: '#efefef',
          700: '#f3f3f3',
          800: '#f7f7f7',
          900: '#fbfbfb'
        },
        silver: {
          DEFAULT: '#c0c0c0',
          100: '#262626',
          200: '#4d4d4d',
          300: '#737373',
          400: '#999999',
          500: '#c0c0c0',
          600: '#cccccc',
          700: '#d9d9d9',
          800: '#e6e6e6',
          900: '#f2f2f2'
        },
        bice_blue: {
          DEFAULT: '#3a6ea5',
          100: '#0c1621',
          200: '#172c42',
          300: '#234264',
          400: '#2f5885',
          500: '#3a6ea5',
          600: '#568bc4',
          700: '#80a8d2',
          800: '#aac5e1',
          900: '#d5e2f0'
        },
        polynesian_blue: {
          DEFAULT: '#004e98',
          100: '#00101f',
          200: '#00203d',
          300: '#002f5c',
          400: '#003f7a',
          500: '#004e98',
          600: '#0074e0',
          700: '#2997ff',
          800: '#70baff',
          900: '#b8dcff'
        },
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}