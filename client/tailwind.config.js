/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./App.js","./screens",".js", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors:{
        them_color:"#0A92FA"
      },
      fontFamily:{
        "poppins":["Poppins","sans-serif"]
      }
    },
  },
  plugins: [],
}