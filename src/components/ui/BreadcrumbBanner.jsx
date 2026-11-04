import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Circle } from './Decor';

// Label breadcrumb yang punya halaman tujuan. Label lain (mis. "Layanan"
// yang berupa dropdown tanpa halaman indeks) ditampilkan sebagai teks biasa.
const CRUMB_PATHS = {
  Beranda: '/',
  Berita: '/berita',
  'Berita & Pengumuman': '/berita',
  'Profil Instansi': '/profil',
  'Kontak & Lokasi': '/kontak',
  'Informasi & Pengaduan': '/pengaduan',
};

/**
 * Banner halaman gaya Andromeda: panel cream bergelombang + breadcrumb.
 * Menggantikan header gelap bertitik pada versi sebelumnya.
 */
export default function BreadcrumbBanner({ title, subtitle, breadcrumbs = [] }) {
  return (
    <section className="page-header" aria-labelledby="page-banner-title">
      <Circle className="left-[8%] top-[18%]" size={28} variant="outline" />
      <Circle className="left-[3%] bottom-[16%]" size={64} variant="faint" />
      <Circle className="right-[6%] top-[22%]" size={18} />
      <Circle className="right-[2%] bottom-[18%]" size={54} variant="outline" />
      <Circle className="left-[30%] top-[10%]" size={14} variant="soft" />

      <div className="relative z-10 container mx-auto px-4 text-center">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center justify-center gap-1 text-xs text-text"
          >
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <span key={`${crumb}-${index}`} className="inline-flex items-center gap-1">
                  {index > 0 && (
                    <ChevronRight size={12} className="text-primary-dark" aria-hidden="true" />
                  )}
                  {isLast ? (
                    <span className="font-medium text-dark" aria-current="page">
                      {crumb}
                    </span>
                  ) : CRUMB_PATHS[crumb] ? (
                    <Link
                      to={CRUMB_PATHS[crumb]}
                      className="transition-colors hover:text-primary-ink"
                    >
                      {crumb}
                    </Link>
                  ) : (
                    <span className="text-text">{crumb}</span>
                  )}
                </span>
              );
            })}
          </nav>
        )}

        <h1
          id="page-banner-title"
          className="text-2xl font-semibold text-dark md:text-4xl"
        >
          {title}
        </h1>

        <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-primary" aria-hidden="true" />

        {subtitle && (
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-text md:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
