/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'app-bg': '#F1F5F9',
        'app-card': '#FFFFFF',
        'app-accent': '#2DD4BF',
        'app-primary': '#3B82F6',
      },
    },
  },
  plugins: [],
}