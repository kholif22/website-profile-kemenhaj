import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useSEO } from '../../hooks/useSEO';
import { PageHeader, SectionHeader, InfoAlert } from '../../components/ui/index';
import { MapPin, Phone, Mail, Clock, MessageSquare, ExternalLink, Navigation, Facebook, Instagram, Youtube, Twitter } from 'lucide-react';

// Titik lokasi resmi di Google Maps. Nama "Kemenhaj Magetan" sudah terdaftar
// sebagai place, sehingga embed dan tautan langsung mengarah ke titik tersebut.
const MAP_QUERY = 'Kemenhaj Magetan';
const MAP_SEARCH_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
const MAP_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

export default function ContactPage() {
  const { settings } = useSiteSettings();
  useSEO({
    title: 'Kontak & Lokasi',
    description: 'Alamat kantor, telepon, email, jam pelayanan, dan peta lokasi Kementerian Haji dan Umrah Kabupaten Magetan.',
    url: '/kontak',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="pb-24">
      <PageHeader
        title="Kontak & Lokasi Kantor"
        subtitle="Informasi alamat, nomor pelayanan, jam kerja, dan peta lokasi Kementerian Haji dan Umrah Kabupaten Magetan"
        breadcrumbs={['Beranda', 'Kontak & Lokasi']}
      />

      <div className="container mx-auto px-4 mt-12 max-w-6xl">
        {/* Verification Note */}
        <InfoAlert type="info">
          <strong>Informasi Verifikasi:</strong> Data kontak dan koordinat lokasi yang tercantum merupakan kanal resmi pelayanan masyarakat Kementerian Haji dan Umrah Kabupaten Magetan.
        </InfoAlert>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">

          {/* Kolom Kiri: Detail Kontak (5 kolom) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-border bg-white p-6 shadow-card md:p-8">
              <h2 className="mb-6 text-xl font-semibold text-dark">Kantor Pelayanan Terpadu</h2>

              <div className="space-y-6 text-xs text-text md:text-sm">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-dark flex-shrink-0" style={{ background: 'var(--color-gold)' }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <strong className="mb-1 block text-dark">Alamat Kantor:</strong>
                    <p className="leading-relaxed">{settings.site_address}</p>
                    <p className="text-text text-xs mt-0.5">Kabupaten Magetan, Jawa Timur</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-dark flex-shrink-0" style={{ background: 'var(--color-gold)' }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <strong className="mb-1 block text-dark">Telepon &amp; WhatsApp Pelayanan:</strong>
                    <p>{settings.site_phone}</p>
                    <span className="text-xs text-primary-ink font-medium">Buka pada jam kerja kantor</span>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-dark flex-shrink-0" style={{ background: 'var(--color-gold)' }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <strong className="mb-1 block text-dark">Email Resmi:</strong>
                    <p>{settings.site_email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-dark flex-shrink-0" style={{ background: 'var(--color-gold)' }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <strong className="mb-1 block text-dark">Jam Operasional:</strong>
                    <p>{settings.site_hours}</p>
                    <p className="text-text text-xs mt-1">Sabtu, Minggu & Hari Libur Nasional: Tutup</p>
                  </div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="mt-8 border-t border-border pt-6">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-dark">Media Sosial Resmi:</h3>
                <div className="flex items-center gap-3">
                  {settings.site_facebook && (
                    <a href={settings.site_facebook} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-border hover:bg-theme-light text-text" aria-label="Facebook">
                      <Facebook size={18} />
                    </a>
                  )}
                  {settings.site_instagram && (
                    <a href={settings.site_instagram} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-border hover:bg-theme-light text-text" aria-label="Instagram">
                      <Instagram size={18} />
                    </a>
                  )}
                  {settings.site_youtube && (
                    <a href={settings.site_youtube} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-border hover:bg-theme-light text-text" aria-label="YouTube">
                      <Youtube size={18} />
                    </a>
                  )}
                  {settings.site_twitter && (
                    <a href={settings.site_twitter} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-border hover:bg-theme-light text-text" aria-label="Twitter">
                      <Twitter size={18} />
                    </a>
                  )}
                  {!settings.site_facebook && !settings.site_instagram && !settings.site_youtube && (
                    <p className="text-xs text-text-light">Tautan media sosial belum dikonfigurasi.</p>
                  )}
                </div>
              </div>

              {/* CTA ke Form Pengaduan */}
              <div className="mt-8 border-t border-border pt-6">
                <Link to="/pengaduan" className="btn-primary flex w-full items-center justify-center gap-2 py-3 text-xs">
                  <MessageSquare size={16} /> Buka Formulir Pertanyaan Online
                </Link>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Peta Lokasi (7 kolom) */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-white p-6 shadow-card md:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="text-base font-semibold text-dark">Peta Navigasi Lokasi</h3>
                  <div className="flex items-center gap-3">
                    <a
                      href={MAP_DIRECTIONS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-ink hover:underline"
                    >
                      <Navigation size={13} /> Rute
                    </a>
                    <a
                      href={MAP_SEARCH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-ink hover:underline"
                    >
                      Buka di Google Maps <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
                <p className="text-xs text-text mb-6">
                  Gedung Kementerian Haji dan Umrah berada di kawasan Kantor Kementerian Haji dan Umrah Kabupaten Magetan untuk mempermudah akses jemaah.
                </p>

                {/* Map Embed Container */}
                <div className="w-full h-80 md:h-96 rounded-2xl overflow-hidden border border-border bg-theme-light relative">
                  <iframe
                    title="Peta Lokasi Kemenhaj Magetan"
                    src={MAP_EMBED_URL}
                    className="w-full h-full border-0"
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-border bg-theme-light p-4 text-xs text-text sm:flex-row sm:items-center">
                <span>Panduan Akses: Dekat pusat pemerintahan Kabupaten Magetan dan mudah diakses transportasi umum.</span>
                <a
                  href={MAP_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 flex-shrink-0 font-semibold text-primary-ink hover:underline"
                >
                  <Navigation size={13} /> Petunjuk Arah
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
