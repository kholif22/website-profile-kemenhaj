import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

/**
 * Menangkap error render/lazy-load agar halaman tidak menjadi layar putih.
 * Header/footer tetap tampil karena boundary dipasang di dalam layout.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Halaman gagal dirender:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-[55vh] items-center justify-center bg-white px-4 py-16">
        <div className="w-full max-w-lg rounded-2xl border border-primary/30 bg-white p-8 text-center shadow-card">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary-ink">
            <AlertTriangle size={26} aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-xl font-bold text-dark">Halaman gagal dimuat</h1>
          <p className="mt-2 text-sm leading-relaxed text-text">
            Terjadi kendala saat memuat halaman ini. Silakan muat ulang, atau kembali ke beranda.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary text-xs"
            >
              <RotateCcw size={15} aria-hidden="true" />
              Muat Ulang
            </button>
            <a href="/" className="btn-secondary text-xs">
              <Home size={15} aria-hidden="true" />
              Kembali ke Beranda
            </a>
          </div>
        </div>
      </div>
    );
  }
}
