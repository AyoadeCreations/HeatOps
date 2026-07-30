/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Heat risk levels — follow industry WBGT color standards
        heat: {
          low:      '#2DCC71', // green   — safe to operate
          moderate: '#F39C12', // amber   — attention needed
          high:     '#E67E22', // orange  — action soon
          critical: '#E74C3C', // red     — act now
          extreme:  '#C0392B', // dark red — stop work
        },
        // Primary data color
        primary: {
          DEFAULT: '#0052CC',
          50:  '#E6EFFF',
          100: '#C2D6FF',
          500: '#0052CC',
          600: '#0043A3',
          700: '#003480',
        },
        // Neutral / structural
        slate: {
          50:  '#FAFBFC',
          100: '#ECEFF1',
          200: '#CFD8DC',
          400: '#90A4AE',
          500: '#607D8B',
          700: '#455A64',
          900: '#263238',
        },
        // Success (for savings / recommended state)
        success: {
          DEFAULT: '#27AE60',
          light:   '#D5F5E3',
        },
        // Loss / negative (for exposure costs)
        danger: {
          DEFAULT: '#E74C3C',
          light:   '#FDEDEC',
          dark:    '#C0392B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        // Custom display sizes for big numbers
        'display-xl': ['3rem',    { lineHeight: '1', fontWeight: '700', letterSpacing: '-0.03em' }],
        'display-lg': ['2.25rem', { lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.025em' }],
        'display-md': ['1.75rem', { lineHeight: '1.15', fontWeight: '600', letterSpacing: '-0.02em' }],
        'display-sm': ['1.25rem', { lineHeight: '1.3', fontWeight: '600', letterSpacing: '-0.01em' }],
      },
      spacing: {
        // 4px base unit
        0.5: '2px',
        1:   '4px',
        2:   '8px',
        3:   '12px',
        4:   '16px',
        5:   '20px',
        6:   '24px',
        8:   '32px',
        10:  '40px',
        12:  '48px',
        16:  '64px',
        20:  '80px',
      },
      boxShadow: {
        card:  '0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px -1px rgba(0,0,0,0.06)',
        panel: '0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)',
        elevated: '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.05)',
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
      animation: {
        'fade-in':     'fadeIn 0.3s ease-out',
        'slide-up':    'slideUp 0.4s ease-out',
        'skeleton':    'shimmer 1.5s infinite linear',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
