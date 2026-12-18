export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#101B35",
        royal: "#3157D5",
        emerald: "#16A878",
        canvas: "#F6F8FC",
        surface: "#FFFFFF",
        line: "#E6EAF2",
        muted: "#6B7690",
        danger: "#E5484D",
        warning: "#F5A524",
      },
      borderRadius: {
        input: "12px",
        card: "16px",
        hero: "24px",
      },
      boxShadow: {
        surface: "0 1px 2px rgba(16,27,53,.06), 0 8px 24px rgba(16,27,53,.06)",
      },
      fontFamily: {
        heading: ["Plus Jakarta Sans", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
