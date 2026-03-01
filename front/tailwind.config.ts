// tailwind.config.ts
import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';
import forms from '@tailwindcss/forms';
import scrollbar from 'tailwind-scrollbar';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Medical Brand Colors
        medical: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9', // Primary Action
          700: '#0369a1', // Hover States
          900: '#0c4a6e', // Text Contrast
        },
        // CDSS Severity Tokens (WCAG 2.1 AA Compliant)
        alert: {
          info: '#3b82f6',    // Blue
          warning: '#f59e0b', // Amber/Yellow
          critical: '#ef4444',// Red
        },
        surface: {
          DEFAULT: '#ffffff',
          subdued: '#f8fafc', // slate-50 (배경용)
        }
      },
      height: {
        screen: '100dvh', // 모바일 브라우저 툴바 대응
      },
      fontFamily: {
        sans: ['Inter', 'Pretendard', 'sans-serif'], // 가독성 최우선 폰트
      },
    },
  },
  plugins: [
    typography,
    forms,
    scrollbar,
  ],
} satisfies Config;
