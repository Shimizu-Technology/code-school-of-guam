/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      /* 
        Slightly smaller default padding (1rem) if you want 
        tighter spacing on mobile, or stick with 2rem. 
      */
      padding: {
        DEFAULT: "1rem",
        sm: "2rem",
        lg: "4rem",
        xl: "6rem",
        "2xl": "8rem",
      },
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      /* 
        Optionally define a custom font family here 
        to match your Google Font (e.g., 'Inter'). 
      */
      fontFamily: {
        sans: ["var(--d-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        /* The chat assistant and the flappy-bird demo are written with "ruby". It is the site's green now. */
        ruby: {
          50: "#f4f6ef",
          100: "#e4ead9",
          200: "#cfdabb",
          300: "#b3c29a",
          400: "#8fa173",
          500: "#5c6e45",
          600: "#4d5d39",
          700: "#424f31",
          800: "#333e26",
          900: "#262f1c",
          950: "#151b10",
        },
      },
      /* 
        Adjust border radius or add new breakpoints if desired. 
        For example, you can add an 'xs' breakpoint if you want. 
      */
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  /* 
    tailwindcss-animate is already included 
    for your accordion animations, etc. 
  */
  plugins: [require("tailwindcss-animate")],
}
