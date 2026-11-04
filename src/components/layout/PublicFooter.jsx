import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';

const navLinks = [
  { label: 'Beranda', path: '/' },
  { label: 'Profil Instansi', path: '/profil' },
  { label: 'Berita & Pengumuman', path: '/berita' },
  { label: 'Informasi & Pengaduan', path: '/pengaduan' },
];

const serviceLinks = [
  { label: 'Layanan Haji', path: '/layanan-haji' },
  { label: 'Layanan Umrah', path: '/layanan-umrah' },
  { label: 'Informasi Manasik', path: '/manasik' },
  { label: 'Kontak & Lokasi', path: '/kontak' },
];

function FooterLink({ to, children }) {
  return (
    <li>
      <Link
        to={to}
        className="group inline-flex items-center gap-1.5 py-1 text-sm text-text transition-colors hover:text-primary-ink"
      >
        <ChevronRight
          size={13}
          aria-hidden="true"
          className="text-primary-dark/60 transition-transform group-hover:translate-x-0.5"
        />
        <span>{children}</span>
      </Link>
    </li>
  );
}

function SocialIcon({ href, label, children }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-text transition-all duration-200 hover:border-primary hover:bg-theme-light hover:text-primary-ink"
    >
      {children}
    </a>
  );
}

export default function PublicFooter() {
  const { settings } = useSiteSettings();
  const year = new Date().getFullYear();
  const hasSocial =
    settings.site_facebook || settings.site_instagram || settings.site_youtube || settings.site_twitter;

  return (
    <footer className="border-t border-border bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 border-b border-border py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/logo-kemenhaj.png"
                alt="Logo Kementerian Haji dan Umrah Republik Indonesia"
                className="h-12 w-12 object-contain"
              />
              <span>
                <span className="block text-base font-bold leading-tight text-dark">
                  {settings.site_short_name || 'Kementerian Haji dan Umrah'}
                </span>
                <span className="block text-xs font-medium uppercase tracking-[0.16em] text-text-light">
                  Kabupaten Magetan
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-text">
              {settings.site_description ||
                'Kementerian Haji dan Umrah Kabupaten Magetan melayani pendaftaran, konsultasi, dan pembinaan jemaah secara profesional dan berintegritas.'}
            </p>

            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-text-light">
                Media Sosial Resmi
              </p>
              {hasSocial ? (
                <div className="flex flex-wrap gap-2">
                  <SocialIcon href={settings.site_facebook} label="Facebook">
                    <Facebook size={16} />
                  </SocialIcon>
                  <SocialIcon href={settings.site_instagram} label="Instagram">
                    <Instagram size={16} />
                  </SocialIcon>
                  <SocialIcon href={settings.site_youtube} label="YouTube">
                    <Youtube size={16} />
                  </SocialIcon>
                  <SocialIcon href={settings.site_twitter} label="Twitter">
                    <Twitter size={16} />
                  </SocialIcon>
                </div>
              ) : (
                <p className="text-xs italic text-text-light">Tautan media sosial belum dikonfigurasi.</p>
              )}
            </div>
          </div>

          {/* Navigasi */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-dark">
              <span className="inline-block h-4 w-1 rounded-full bg-primary" aria-hidden="true" />
              Navigasi
            </h3>
            <ul className="space-y-1">
              {navLinks.map((link) => (
                <FooterLink key={link.path} to={link.path}>
                  {link.label}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* Layanan */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-dark">
              <span className="inline-block h-4 w-1 rounded-full bg-primary" aria-hidden="true" />
              Layanan
            </h3>
            <ul className="space-y-1">
              {serviceLinks.map((link) => (
                <FooterLink key={link.path} to={link.path}>
                  {link.label}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div className="lg:col-span-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-dark">
              <span className="inline-block h-4 w-1 rounded-full bg-primary" aria-hidden="true" />
              Kontak & Lokasi
            </h3>
            <ul className="space-y-3 text-sm text-text">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-theme-light text-primary-ink">
                  <MapPin size={15} aria-hidden="true" />
                </span>
                <span className="leading-relaxed">{settings.site_address || 'Jl. Raya Magetan, Jawa Timur'}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-theme-light text-primary-ink">
                  <Phone size={15} aria-hidden="true" />
                </span>
                <span>{settings.site_phone || '-'}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-theme-light text-primary-ink">
                  <Mail size={15} aria-hidden="true" />
                </span>
                <span>{settings.site_email || '-'}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-theme-light text-primary-ink">
                  <Clock size={15} aria-hidden="true" />
                </span>
                <span>{settings.site_hours || 'Senin - Jumat: 07.30 - 16.00 WIB'}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 py-6 text-xs text-text sm:flex-row">
          <p>{settings.site_footer_text || `© ${year} Kementerian Haji dan Umrah Kabupaten Magetan. Seluruh hak cipta dilindungi.`}</p>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-text transition-colors hover:text-primary-ink"
          >
            <Shield size={13} aria-hidden="true" />
            <span>Portal Pegawai</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
