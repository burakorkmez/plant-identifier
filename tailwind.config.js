/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: require('./src/colors.json'),
      fontFamily: {
        display: ['YoungSerif'],
        body: ['Hanken'],
        medium: ['HankenMedium'],
        strong: ['HankenSemiBold'],
        bold: ['HankenBold'],
        latin: ['HankenItalic'],
      },
    },
  },
};
