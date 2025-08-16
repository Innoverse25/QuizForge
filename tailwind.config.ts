import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // Oxford Quiz Platform Brand Colors
        'oxford-blue': {
          DEFAULT: 'var(--oxford-blue)',
          50: 'hsl(211, 83%, 95%)',
          100: 'hsl(211, 83%, 90%)',
          200: 'hsl(211, 83%, 80%)',
          300: 'hsl(211, 83%, 70%)',
          400: 'hsl(211, 83%, 60%)',
          500: 'var(--oxford-blue)',
          600: 'hsl(211, 83%, 30%)',
          700: 'hsl(211, 83%, 25%)',
          800: 'hsl(211, 83%, 20%)',
          900: 'hsl(211, 83%, 15%)',
        },
        'education-green': {
          DEFAULT: 'var(--education-green)',
          50: 'hsl(122, 44%, 95%)',
          100: 'hsl(122, 44%, 90%)',
          200: 'hsl(122, 44%, 80%)',
          300: 'hsl(122, 44%, 70%)',
          400: 'hsl(122, 44%, 60%)',
          500: 'var(--education-green)',
          600: 'hsl(122, 44%, 25%)',
          700: 'hsl(122, 44%, 20%)',
          800: 'hsl(122, 44%, 15%)',
          900: 'hsl(122, 44%, 10%)',
        },
        'highlight-orange': {
          DEFAULT: 'var(--highlight-orange)',
          50: 'hsl(32, 100%, 95%)',
          100: 'hsl(32, 100%, 90%)',
          200: 'hsl(32, 100%, 80%)',
          300: 'hsl(32, 100%, 70%)',
          400: 'hsl(32, 100%, 60%)',
          500: 'var(--highlight-orange)',
          600: 'hsl(32, 100%, 40%)',
          700: 'hsl(32, 100%, 35%)',
          800: 'hsl(32, 100%, 30%)',
          900: 'hsl(32, 100%, 25%)',
        },
        'soft-gray': {
          DEFAULT: 'var(--soft-gray)',
          50: 'hsl(0, 0%, 99%)',
          100: 'var(--soft-gray)',
          200: 'hsl(0, 0%, 95%)',
          300: 'hsl(0, 0%, 90%)',
          400: 'hsl(0, 0%, 85%)',
          500: 'hsl(0, 0%, 80%)',
          600: 'hsl(0, 0%, 70%)',
          700: 'hsl(0, 0%, 60%)',
          800: 'hsl(0, 0%, 50%)',
          900: 'hsl(0, 0%, 40%)',
        },
        'charcoal': {
          DEFAULT: 'var(--charcoal)',
          50: 'hsl(0, 0%, 85%)',
          100: 'hsl(0, 0%, 80%)',
          200: 'hsl(0, 0%, 70%)',
          300: 'hsl(0, 0%, 60%)',
          400: 'hsl(0, 0%, 50%)',
          500: 'hsl(0, 0%, 40%)',
          600: 'hsl(0, 0%, 30%)',
          700: 'hsl(0, 0%, 20%)',
          800: 'hsl(0, 0%, 15%)',
          900: 'var(--charcoal)',
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
        inter: ["Inter", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
