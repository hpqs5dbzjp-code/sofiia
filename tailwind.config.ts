import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme"; // Import defaultTheme to extend font families

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", ...fontFamily.sans], // Set Inter as the primary sans-serif font
      },
      colors: {
        // Custom SofiIA Palette
        primary: {
          DEFAULT: "#FF9900",
          light: "#FCAF17",
          soft: "#FFD188",
          foreground: "#0D0D0F", // Text on primary should be dark
        },
        bgMain: "#0D0D0F", // Darkest, for sidebar
        bgPage: "#262626", // Main content background - UPDATED to be slightly lighter
        bgPanel: "#282828", // For cards, popovers, etc.
        bgElevated: "#333333", // For secondary elements
        surface: "#3A3A3A", // For muted elements
        surfaceAlt: "#444444", // For accent elements
        textPrimary: "#FFFFFF",
        textSecondary: "#E5E5E5",
        textTertiary: "#B3B3B3",
        borderLight: "rgba(255,255,255,0.08)",
        borderSoft: "rgba(255,255,255,0.04)",
        error: "#FF4D4F",
        warning: "#FFCC00",
        success: { // New success color for dark theme
          DEFAULT: "#22C55E",
          foreground: "#FFFFFF",
          background: "rgba(34, 197, 94, 0.2)", // Light background for success messages
          border: "#16A34A",
        },

        // Shadcn/ui mappings to custom palette
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",
        popover: "var(--popover)",
        "popover-foreground": "var(--popover-foreground)",
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        input: "var(--input)",
        ring: "var(--ring)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
  plugins: [require("tailwindcss-animate")],
} satisfies Config;