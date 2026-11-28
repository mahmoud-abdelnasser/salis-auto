/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1F3B",
        brand: "#0A5ED7",
        accent: "#F97316",
      },
      fontFamily: {
        sans: ["Inter", "IBM Plex Sans Arabic", "sans-serif"],
        arabic: ["IBM Plex Sans Arabic", "sans-serif"],
      },
      keyframes: {
        // Drawer slides in from the inline-end edge: that's the right side in
        // LTR and the left side in RTL, so the two directions need opposite
        // translateX starting points (this is a genuine mirroring case, so it
        // legitimately uses the `rtl:` variant rather than logical utilities).
        "slide-in-end": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        "slide-in-start": { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(0)" } },
      },
      animation: {
        "slide-in-end": "slide-in-end 200ms ease-out",
        "slide-in-start": "slide-in-start 200ms ease-out",
      },
    },
  },
  plugins: [],
};
