/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warna utama instansi (dipertahankan dari identitas PLHUT).
        primary: {
          DEFAULT: '#FFCF00',
          dark: '#CCA300',
          light: '#FFE066',
          // Varian gelap khusus teks/link agar kontras tetap lolos WCAG AA.
          ink: '#8A6A00',
        },
        // Permukaan cream ala Andromeda.
        theme: {
          light: '#FFFBF0',
        },
        border: {
          DEFAULT: '#E8E3D5',
          secondary: '#FFF0C2',
        },
        text: {
          DEFAULT: '#666666',
          dark: '#222222',
          light: '#9A9A9A',
        },
        gold: {
          DEFAULT: '#FFCF00',
          dark: '#CCA300',
          light: '#FFE066',
        },
        plhut: {
          black: '#171717',
          bg: '#F8F7F2',
          border: '#E8E3D5',
          'text-primary': '#222222',
          'text-secondary': '#6B6B6B',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        primary: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Skala tipografi Andromeda (base 16px, rasio 1.246).
        base: '16px',
        h1: '3.003rem',
        'h1-sm': '2.402rem',
        h2: '2.41rem',
        'h2-sm': '1.928rem',
        h3: '1.934rem',
        'h3-sm': '1.547rem',
        h4: '1.552rem',
        h5: '1.246rem',
        h6: '1rem',
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        card: '0 4px 25px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 10px 35px rgba(0, 0, 0, 0.09)',
        soft: '0 10px 50px rgba(0, 0, 0, 0.08)',
        header: '0 2px 8px rgba(32, 45, 73, 0.1)',
      },
      maxWidth: {
        container: '1380px',
        'container-xl': '1440px',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        marquee: 'marquee 30s linear infinite',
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
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
