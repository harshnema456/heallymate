import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Navy base ──
        navy: {
          DEFAULT: '#0c1029',
          deep: '#070b1a',
          light: '#111540',
          card: 'rgba(15, 20, 50, 0.65)',
        },
        // ── Accent palette ──
        'accent-blue': {
          DEFAULT: '#3b82f6',
          light: '#60a5fa',
          dark: '#2563eb',
          muted: 'rgba(59, 130, 246, 0.15)',
        },
        'accent-green': {
          DEFAULT: '#22c55e',
          light: '#4ade80',
          muted: 'rgba(34, 197, 94, 0.15)',
        },
        'accent-purple': {
          DEFAULT: '#8b5cf6',
          light: '#a78bfa',
          muted: 'rgba(139, 92, 246, 0.15)',
        },
        'accent-cyan': {
          DEFAULT: '#06b6d4',
          light: '#22d3ee',
          muted: 'rgba(6, 182, 212, 0.15)',
        },
        'accent-amber': {
          DEFAULT: '#f59e0b',
          light: '#fbbf24',
          muted: 'rgba(245, 158, 11, 0.15)',
        },
        // ── Semantic ──
        danger: {
          DEFAULT: '#ef4444',
          muted: 'rgba(239, 68, 68, 0.15)',
        },
        success: {
          DEFAULT: '#22c55e',
          muted: 'rgba(34, 197, 94, 0.15)',
        },
        warning: {
          DEFAULT: '#f59e0b',
          muted: 'rgba(245, 158, 11, 0.15)',
        },
        // ── Text ──
        'text-primary': '#f1f5f9',
        'text-secondary': '#94a3b8',
        'text-muted': '#64748b',
        // ── Border ──
        'border-subtle': 'rgba(148, 163, 184, 0.08)',
        'border-hover': 'rgba(148, 163, 184, 0.18)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.45s ease-out',
        'slide-down': 'slideDown 0.45s ease-out',
        'slide-in-left': 'slideInLeft 0.45s ease-out',
        'pulse-soft': 'pulseSoft 2.5s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        shimmer: 'shimmer 1.6s ease infinite',
        'spin-slow': 'spin-slow 8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-468px 0' },
          '100%': { backgroundPosition: '468px 0' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      boxShadow: {
        'glow-blue': '0 0 30px rgba(59, 130, 246, 0.12)',
        'glow-green': '0 0 30px rgba(34, 197, 94, 0.12)',
        'glow-purple': '0 0 30px rgba(139, 92, 246, 0.12)',
        'glow-cyan': '0 0 30px rgba(6, 182, 212, 0.12)',
        card: '0 4px 24px rgba(0, 0, 0, 0.15)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
