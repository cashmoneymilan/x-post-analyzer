/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dashboard color palette
        dashboard: {
          bg: '#0a0a0f',
          surface: '#12121a',
          panel: '#1a1a24',
          border: '#2a2a3a',
          text: '#f0f0f0',
          muted: '#6b7280',
        },
        accent: {
          primary: '#00d4aa',      // Muted teal
          secondary: '#c084fc',    // Soft purple
          warning: '#fbbf24',      // Warm yellow
          danger: '#f87171',       // Soft red
          success: '#34d399',      // Green
        },
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['Space Mono', 'Menlo', 'Monaco', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px currentColor' },
          '100%': { boxShadow: '0 0 20px currentColor' },
        },
      },
    },
  },
  plugins: [],
}
