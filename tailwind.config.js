/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        surface: "var(--surface)",
        surface2: "var(--surface-2)",
        ink: "var(--ink)",
        ink2: "var(--ink2)",
        gold: "var(--gold)",
        goldsoft: "var(--gold-soft)",
        accent: "var(--accent)",
        accentsoft: "var(--accent-soft)",
        onaccent: "var(--on-accent)",
        jade: "var(--jade)",
        jadesoft: "var(--jade-soft)",
        line: "var(--line)"
      },
      borderRadius: { sm2: "12px", md2: "16px", lg2: "24px" }
    }
  },
  plugins: []
};
