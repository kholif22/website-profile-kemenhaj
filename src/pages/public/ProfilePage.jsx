import React, { useEffect, useState } from 'react';
import { staffAPI } from '../../services/api';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useSEO } from '../../hooks/useSEO';
import { PageHeader, SectionHeader, InfoAlert, LoadingSpinner } from '../../components/ui/index';
import { formatNewsContent } from '../../utils/helpers';
import { Building2, Target, Award, Users, ShieldCheck, MapPin, Phone, Mail, Clock, UserRound } from 'lucide-react';

const FALLBACK_HISTORY = [
  'Kementerian Haji dan Umrah Kabupaten Magetan didirikan sebagai wujud komitmen pemerintah dalam menghadirkan pelayanan publik yang terintegrasi, transparan, akuntabel, dan nyaman bagi seluruh calon jemaah haji dan umrah.',
  'Keberadaan gedung Kementerian Haji dan Umrah di Kabupaten Magetan mempertemukan seluruh proses administrasi pelayanan haji dalam satu atap, mulai dari pendaftaran setoran awal di Bank Penerima Setoran (BPS BPIH), verifikasi berkas, pemindaian biometrik (foto dan sidik jari), hingga penerimaan Surat Pendaftaran Pergi Haji (SPPH).',
  'Dengan mengedepankan prinsip pelayanan prima dan nilai-nilai keislaman, Kementerian Haji dan Umrah siap melayani masyarakat Magetan dengan sepenuh hati demi kenyamanan dan kelancaran ibadah ke Tanah Suci.',
].join('\n\n');

const FALLBACK_VISION = 'Terwujudnya pelayanan haji dan umrah yang profesional, transparan, akuntabel, berkeadilan, dan memberikan rasa aman serta kepuasan bagi masyarakat Kabupaten Magetan.';

const FALLBACK_MISSION = [
  'Meningkatkan kualitas tata kelola pelayanan pendaftaran dan pembatalan haji.',
  'Menyelenggarakan pembinaan manasik haji yang komprehensif dan mandiri.',
  'Memberikan pengawasan dan advokasi perlindungan bagi jemaah umrah.',
  'Memanfaatkan teknologi informasi untuk keterbukaan informasi publik yang cepat dan akurat.',
];

const FALLBACK_DUTIES = [
  'Pelayanan Administrasi|Melaksanakan pendaftaran, verifikasi dokumen, pembatalan, dan pelimpahan porsi calon jemaah haji.',
  'Pembinaan & Manasik|Merencanakan dan menyelenggarakan bimbingan manasik haji reguler tingkat kabupaten dan kecamatan.',
  'Advokasi & Pengawasan Umrah|Sosialisasi legalitas Penyelenggara Perjalanan Ibadah Umrah (PPIU) serta fasilitasi pengaduan jemaah.',
  'Layanan Terpadu Satu Atap|Koordinasi bersama BPS BPIH, Dinas Kesehatan, dan instansi terkait keberangkatan jemaah haji.',
];

const FALLBACK_UNITS = [
  'Loket Pendaftaran & Biometrik Haji',
  'Loket BPS BPIH Terpadu',
  'Ruang Konsultasi & Advokasi Jemaah',
  'Aula Pertemuan & Bimbingan Manasik',
];

function splitLines(value, fallback = []) {
  const source = value && value.trim() ? value : fallback.join('\n');
  return source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function parseDuties(value) {
  return splitLines(value, FALLBACK_DUTIES).map((line) => {
    const [title, ...description] = line.split('|');
    return {
      title: title.trim(),
      description: description.join('|').trim(),
    };
  });
}

/* Icon mapping untuk tugas dan fungsi */
const dutyIcons = [ShieldCheck, Target, Award, Building2];

export default function ProfilePage() {
  const { settings } = useSiteSettings();
  const [staff, setStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);

  useSEO({
    title: 'Profil Instansi',
    description: settings.site_description || 'Sejarah, visi, misi, tugas, dan struktur layanan Kementerian Haji dan Umrah Kabupaten Magetan.',
    url: '/profil',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    staffAPI.getAll()
      .then((res) => setStaff(res.data || []))
      .catch(() => setStaff([]))
      .finally(() => setStaffLoading(false));
  }, []);

  const missionItems = splitLines(settings.profile_mission, FALLBACK_MISSION);
  const dutyItems = parseDuties(settings.profile_duties);
  const unitItems = splitLines(settings.profile_units, FALLBACK_UNITS);
  const officePhotoCaption = settings.profile_office_photo_caption || 'Kantor Kementerian Haji dan Umrah Kabupaten Magetan';

  return (
    <div className="pb-20">
      <PageHeader
        title="Profil Instansi"
        subtitle="Mengenal lebih dekat Kementerian Haji dan Umrah Kabupaten Magetan"
        breadcrumbs={['Beranda', 'Profil Instansi']}
      />

      <div className="container mx-auto px-4 mt-12">
        {/* Notice of Demo Data / Institutional Notice */}
        <div className="max-w-4xl mx-auto mb-8">
          <InfoAlert type="info">
            <strong>Catatan Resmi:</strong> Seluruh informasi profil kelembagaan yang ditampilkan mengacu pada ketetapan resmi Kantor Kementerian Haji dan Umrah Kabupaten Magetan. Data pejabat, pegawai, dan kontak dapat diperbarui secara berkala oleh pengelola instansi.
          </InfoAlert>
        </div>

        {/* Foto kantor */}
        {settings.profile_office_photo && (
          <section className="max-w-4xl mx-auto mb-16">
            <figure className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
              <div className="flex w-full items-center justify-center bg-theme-light">
                <img
                  src={settings.profile_office_photo}
                  alt={officePhotoCaption}
                  className="w-full max-h-[480px] object-contain"
                />
              </div>
              {officePhotoCaption && (
                <figcaption className="border-t border-border px-6 py-3 text-center text-xs text-text">
                  {officePhotoCaption}
                </figcaption>
              )}
            </figure>
          </section>
        )}

        {/* Section: Sejarah & Gambaran Umum */}
        <section className="max-w-4xl mx-auto mb-16">
          <div className="card p-8 md:p-10 relative overflow-hidden">
            {/* Subtle gold top bar */}
            <div
              className="absolute top-0 left-0 right-0 h-0.5"
              style={{ background: 'linear-gradient(90deg, var(--color-gold), var(--color-gold-dark), transparent)' }}
            />
            <div className="flex items-start gap-4 mb-6">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-dark flex-shrink-0 shadow-sm"
                style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))' }}
              >
                <Building2 size={22} />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold" style={{ color: 'var(--color-black)' }}>
                  Gambaran Umum &amp; Sejarah
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-gold-dark)' }}>Kementerian Haji dan Umrah Kabupaten Magetan</p>
              </div>
            </div>

            <div
              className="prose-plhut text-sm md:text-base text-text"
              dangerouslySetInnerHTML={{ __html: formatNewsContent(settings.profile_history || FALLBACK_HISTORY) }}
            />
          </div>
        </section>

        {/* Section: Visi & Misi */}
        <section className="max-w-4xl mx-auto mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visi */}
            <div className="card p-8 relative overflow-hidden">
              <div
                className="absolute top-0 left-0 right-0 h-0.5"
                style={{ background: 'linear-gradient(90deg, var(--color-gold), var(--color-gold-dark), transparent)' }}
              />
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 text-dark shadow-sm"
                style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))' }}
              >
                <Target size={22} />
              </div>
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-black)' }}>Visi</h3>
              <p className="text-sm leading-relaxed text-text whitespace-pre-line pl-3 border-l-2" style={{ borderColor: 'var(--color-gold)' }}>
                {settings.profile_vision || FALLBACK_VISION}
              </p>
            </div>

            {/* Misi */}
            <div className="card p-8 relative overflow-hidden">
              <div
                className="absolute top-0 left-0 right-0 h-0.5"
                style={{ background: 'linear-gradient(90deg, var(--color-gold), var(--color-gold-dark), transparent)' }}
              />
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 text-dark shadow-sm"
                style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))' }}
              >
                <Award size={22} />
              </div>
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-black)' }}>Misi</h3>
              <ul className="text-sm space-y-3 text-text">
                {missionItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      className="mt-1 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-dark"
                      style={{ background: 'var(--color-gold)' }}
                    >
                      {i + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section: Tugas dan Fungsi */}
        <section className="max-w-4xl mx-auto mb-16">
          <div className="card p-8 md:p-10 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-0.5"
              style={{ background: 'linear-gradient(90deg, var(--color-gold), var(--color-gold-dark), transparent)' }}
            />
            <div className="flex items-start gap-4 mb-7">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-dark flex-shrink-0 shadow-sm"
                style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))' }}
              >
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold" style={{ color: 'var(--color-black)' }}>Tugas dan Fungsi</h3>
                <p className="text-xs text-text mt-0.5">Berdasarkan Regulasi Penyelenggaraan Haji dan Umrah</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-text">
              {dutyItems.map((item, i) => {
                const DutyIcon = dutyIcons[i % dutyIcons.length];
                return (
                  <div
                    key={i}
                    className="p-5 rounded-xl border transition-all duration-200 hover:shadow-sm"
                    style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(255,207,0,0.15)' }}
                      >
                        <DutyIcon size={14} className="text-primary-dark" />
                      </span>
                      <h4 className="font-semibold text-dark">{item.title}</h4>
                    </div>
                    {item.description && <p className="text-xs leading-relaxed pl-10">{item.description}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section: Struktur Pimpinan */}
        <section className="max-w-4xl mx-auto mb-16">
          <SectionHeader title="Struktur &amp; Pejabat" subtitle="Pengelola dan penanggung jawab pelayanan Kementerian Haji dan Umrah" />
          <div className="card p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Foto Pimpinan */}
              <div
                className="flex flex-col items-center justify-center p-7 rounded-2xl border text-center relative overflow-hidden"
                style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
              >
                {/* Decorative gold glow */}
                <div
                  className="absolute top-0 left-0 right-0 h-0.5"
                  style={{ background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)' }}
                />
                {settings.site_welcome_photo ? (
                  <img
                    src={settings.site_welcome_photo}
                    alt={settings.site_welcome_name || 'Pimpinan'}
                    className="w-28 h-28 rounded-full object-cover object-top mb-4 shadow-lg"
                    style={{ ring: '4px solid rgba(255,207,0,0.25)', outline: '4px solid rgba(255,207,0,0.2)' }}
                  />
                ) : (
                  <div
                    className="w-28 h-28 rounded-full flex items-center justify-center mb-4 text-dark shadow-lg"
                    style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))', outline: '4px solid rgba(255,207,0,0.2)' }}
                  >
                    <Users size={44} />
                  </div>
                )}
                <h4 className="font-bold text-base text-dark">{settings.site_welcome_name}</h4>
                <p className="text-xs font-semibold mt-1" style={{ color: 'var(--color-gold-dark)' }}>{settings.site_welcome_title}</p>
                <span
                  className="mt-3 text-[11px] px-3 py-1 rounded-full font-semibold"
                  style={{ background: 'rgba(255,207,0,0.15)', color: 'var(--color-gold-dark)', border: '1px solid rgba(255,207,0,0.3)' }}
                >
                  Pejabat Penanggung Jawab
                </span>
              </div>

              {/* Info Struktural */}
              <div className="space-y-5 text-sm text-text">
                <p className="leading-relaxed">
                  Pengelolaan operasional kantor berada di bawah naungan Seksi Penyelenggaraan Haji dan Umrah (PHU) Kantor Kementerian Haji dan Umrah Kabupaten Magetan.
                </p>
                <div
                  className="p-5 rounded-xl border"
                  style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
                >
                  <p className="font-semibold text-dark mb-3 flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center"
                      style={{ background: 'rgba(255,207,0,0.2)' }}
                    >
                      <Building2 size={12} className="text-primary-ink" />
                    </span>
                    Unit Layanan Aktif:
                  </p>
                  <ul className="space-y-2">
                    {unitItems.map((unit, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-text">
                        <span
                          className="mt-1 w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: 'rgba(255,207,0,0.2)' }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-gold-dark)' }} />
                        </span>
                        {unit}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Pegawai & Karyawan */}
        {!staffLoading && staff.length > 0 && (
          <section className="max-w-4xl mx-auto mb-16">
            <SectionHeader title="Pegawai &amp; Karyawan" subtitle="Tim yang melayani masyarakat di Kementerian Haji dan Umrah Kabupaten Magetan" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {staff.map((person) => (
                <div
                  key={person.id}
                  className="group rounded-2xl border border-border bg-white p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <div
                    className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-theme-light ring-4 ring-primary/20 transition-shadow duration-300 group-hover:ring-primary/40"
                  >
                    {person.photo ? (
                      <img
                        src={person.photo}
                        alt={person.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserRound size={34} className="text-primary-dark/40" />
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-dark leading-snug">{person.name}</h4>
                  <p className="text-xs font-semibold mt-1" style={{ color: 'var(--color-gold-dark)' }}>{person.position}</p>
                  {person.unit && <p className="text-[11px] text-text mt-1">{person.unit}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {staffLoading && (
          <div className="max-w-4xl mx-auto mb-16">
            <LoadingSpinner text="Memuat data pegawai..." size="sm" />
          </div>
        )}

        {/* Section: Kontak & Jam Layanan */}
        <section className="max-w-4xl mx-auto">
          <div className="card p-8 md:p-10 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-0.5"
              style={{ background: 'linear-gradient(90deg, var(--color-gold), var(--color-gold-dark), transparent)' }}
            />
            <h3 className="text-xl font-bold mb-7 text-dark">Lokasi &amp; Jam Kerja</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-text">
              <div className="space-y-5">
                <div
                  className="flex items-start gap-4 p-4 rounded-xl"
                  style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(255,207,0,0.15)' }}
                  >
                    <MapPin size={16} className="text-primary-dark" />
                  </div>
                  <div>
                    <strong className="block text-dark text-xs font-semibold uppercase tracking-wide mb-1">Alamat Kantor</strong>
                    <span className="text-text">{settings.site_address}</span>
                  </div>
                </div>
                <div
                  className="flex items-start gap-4 p-4 rounded-xl"
                  style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(255,207,0,0.15)' }}
                  >
                    <Phone size={16} className="text-primary-dark" />
                  </div>
                  <div>
                    <strong className="block text-dark text-xs font-semibold uppercase tracking-wide mb-1">Telepon / WhatsApp</strong>
                    <span className="text-text">{settings.site_phone}</span>
                  </div>
                </div>
                <div
                  className="flex items-start gap-4 p-4 rounded-xl"
                  style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(255,207,0,0.15)' }}
                  >
                    <Mail size={16} className="text-primary-dark" />
                  </div>
                  <div>
                    <strong className="block text-dark text-xs font-semibold uppercase tracking-wide mb-1">Email Resmi</strong>
                    <span className="text-text">{settings.site_email}</span>
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="flex items-start gap-4 p-4 rounded-xl h-full"
                  style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(255,207,0,0.15)' }}
                  >
                    <Clock size={16} className="text-primary-dark" />
                  </div>
                  <div>
                    <strong className="block text-dark text-xs font-semibold uppercase tracking-wide mb-1">Jam Operasional</strong>
                    <span className="text-text">{settings.site_hours}</span>
                    <p className="text-xs text-text-light mt-2 p-2.5 rounded-lg" style={{ background: 'rgba(0,0,0,0.04)' }}>
                      Sabtu, Minggu &amp; Hari Libur Nasional: Tutup
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
