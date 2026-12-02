/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        amena: {
          bg: '#F8F9FF',
          surface: '#FFFFFF',
          subtle: '#F2F4F9',
          border: '#DBE3EE',
          divider: '#EEF1F6',
          ink: '#0B1C30',
          muted: '#5B6B7E',
          primary: '#0E7CC0',
          primaryDark: '#0A6399',
          primaryDeep: '#075E8F',
          sky: '#0EA5E9',
          outlineBorder: '#BCD9EE',
          infoBg: '#E3F2FC',
          infoSoft: '#F4FAFF',
          success: '#006E2F',
          successBg: '#E0F2E9',
          teal: '#006B5F',
          tealBg: '#D9F6F0',
          warning: '#8A5800',
          warningBg: '#FDF0D3',
          danger: '#BA1A1A',
          dangerBg: '#FDE5E3',
          dangerBorder: '#F0C4C0',
        },
      },
      fontFamily: {
        display: ['Manrope', 'System'],
        sans: ['Inter', 'System'],
      },
      borderRadius: {
        card: '18px',
        hero: '20px',
        btn: '16px',
        input: '14px',
      },
    },
  },
  plugins: [],
};
