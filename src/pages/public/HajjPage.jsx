import React, { useState, useEffect } from 'react';
import { servicesAPI, faqsAPI } from '../../services/api';
import { useSEO } from '../../hooks/useSEO';
import { PageHeader, SectionHeader, InfoAlert, Accordion, LoadingSpinner } from '../../components/ui/index';
import { BookOpen, FileCheck, CheckCircle2, ExternalLink, HelpCircle, ShieldAlert } from 'lucide-react';

export default function HajjPage() {
  useSEO({
    title: 'Layanan Haji',
    description: 'Panduan pendaftaran porsi, persyaratan dokumen, biometrik, dan alur pelayanan haji reguler Kabupaten Magetan.',
    url: '/layanan-haji',
  });
  const [services, setServices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);

    Promise.all([
      servicesAPI.getAll({ category: 'haji' }),
      faqsAPI.getAll({ category: 'haji' })
    ])
      .then(([srvRes, faqRes]) => {
        setServices(srvRes.data || []);
        setFaqs(faqRes.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pb-20">
      <PageHeader
        title="Layanan Haji"
        subtitle="Informasi resmi pendaftaran, persyaratan, prosedur, dan pembinaan jemaah haji Kabupaten Magetan"
        breadcrumbs={['Beranda', 'Layanan', 'Layanan Haji']}
      />

      <div className="container mx-auto px-4 mt-12 max-w-5xl">
        {/* Official Disclaimer Alert */}
        <InfoAlert type="warning">
          <strong>Perhatian:</strong> Pendaftaran haji resmi hanya dilakukan melalui loket Kementerian Haji dan Umrah Kabupaten Magetan dan Bank Penerima Setoran (BPS) BPIH terdaftar. Website ini bersifat portal informasi dan tidak melakukan pemungutan biaya secara daring.
        </InfoAlert>

        {/* Section: Pengenalan Layanan */}
        <section className="mb-14">
          <div className="card p-8 md:p-10 relative overflow-hidden">
            {/* Gold left accent bar */}
            <div
              className="absolute top-0 left-0 w-1 h-full"
              style={{ background: 'linear-gradient(180deg, var(--color-gold) 0%, var(--color-gold-dark) 100%)', borderRadius: '14px 0 0 14px' }}
            />
            <div className="pl-5">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-dark">
                Pusat Pelayanan Haji Satu Atap
              </h2>
              <p className="text-sm md:text-base leading-relaxed text-text mb-7">
                Kementerian Haji dan Umrah Kabupaten Magetan menyediakan fasilitas pelayanan pendaftaran dan pembatalan haji reguler, verifikasi dokumen, perekaman biometrik, dan koordinasi dengan Bank Penerima Setoran (BPS) BPIH. Calon jemaah dapat menyelesaikan seluruh proses administrasi awal hanya dalam satu kunjungan.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-5 border-t border-border">
                {[
                  'Pendaftaran Cepat & Terpadu',
                  'Foto & Biometrik di Tempat',
                  'Langsung Terbit SPPH',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: 'rgba(255,207,0,0.07)', border: '1px solid rgba(255,207,0,0.18)' }}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(255,207,0,0.18)' }}
                    >
                      <CheckCircle2 className="text-primary-dark" size={15} />
                    </div>
                    <span className="text-xs md:text-sm font-medium text-dark">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section: Cek Nomor Porsi & Estimasi */}
        <section className="mb-14">
          <div
            className="rounded-2xl text-dark relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-dark) 100%)' }}
          >
            {/* Decorative circles */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-20" style={{ background: 'rgba(255,255,255,0.4)' }} />
            <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full opacity-15" style={{ background: 'rgba(0,0,0,0.25)' }} />

            <div className="relative p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 mb-3 text-xs font-bold uppercase tracking-widest opacity-75">
                  <ShieldAlert size={12} /> Informasi Resmi Kemenag RI
                </div>
                <h3 className="text-xl font-bold mb-2">Pengecekan Nomor Porsi &amp; Estimasi Keberangkatan</h3>
                <p className="text-xs md:text-sm opacity-85 max-w-xl leading-relaxed">
                  Perkiraan tahun keberangkatan dapat berubah sesuai kuota resmi pemerintah yang ditetapkan Kementerian Agama RI setiap tahunnya. Anda dapat mengecek status porsi melalui aplikasi resmi <strong>Haji Pintar / Pusaka SuperApps</strong> atau portal resmi Kemenag.
                </p>
              </div>
              <a
                href="https://haji.go.id/data-informasi"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                style={{ background: 'var(--color-black)', color: 'var(--color-gold)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}
              >
                Cek Estimasi Resmi <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* Section: Layanan Terdaftar */}
        <section className="mb-14">
          <SectionHeader title="Daftar Layanan &amp; Prosedur" subtitle="Panduan teknis persyaratan dan alur pengurusan" />

          {loading ? (
            <LoadingSpinner text="Memuat daftar layanan..." />
          ) : services.length === 0 ? (
            <div className="card p-10 text-center">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(255,207,0,0.1)' }}
              >
                <BookOpen size={28} style={{ color: 'var(--color-gold-dark)', opacity: 0.6 }} />
              </div>
              <p className="text-text text-sm">Belum ada informasi layanan haji tambahan yang dimasukkan.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {services.map((svc) => (
                <div key={svc.id} className="card p-6 md:p-8 hover:shadow-lg transition-shadow duration-300">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <h3 className="text-lg md:text-xl font-bold text-dark">{svc.title}</h3>
                    <span className="badge badge-gold uppercase text-[10px] tracking-wider flex-shrink-0">Haji</span>
                  </div>

                  <p className="text-sm text-text mb-6 leading-relaxed">{svc.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div
                      className="rounded-xl p-5"
                      style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
                    >
                      <h4 className="font-bold text-xs text-dark uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(255,207,0,0.15)' }}
                        >
                          <FileCheck size={13} className="text-primary-dark" />
                        </span>
                        Persyaratan Dokumen
                      </h4>
                      <pre className="text-xs text-text font-sans whitespace-pre-wrap leading-relaxed">
                        {svc.requirements || 'Persyaratan dapat dikonfirmasi ke loket Kementerian Haji dan Umrah.'}
                      </pre>
                    </div>

                    <div
                      className="rounded-xl p-5"
                      style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
                    >
                      <h4 className="font-bold text-xs text-dark uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(255,207,0,0.15)' }}
                        >
                          <BookOpen size={13} className="text-primary-dark" />
                        </span>
                        Tahapan / Prosedur
                      </h4>
                      <pre className="text-xs text-text font-sans whitespace-pre-wrap leading-relaxed">
                        {svc.procedure || 'Ikuti alur loket terpadu di kantor Kementerian Haji dan Umrah.'}
                      </pre>
                    </div>
                  </div>

                  {svc.official_url && (
                    <div className="mt-5 pt-4 border-t border-border flex justify-end">
                      <a
                        href={svc.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold transition-all hover:gap-2.5"
                        style={{ color: 'var(--color-gold-dark)' }}
                      >
                        Sumber / Regulasi Resmi <ExternalLink size={13} />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section: FAQ Haji */}
        <section className="mb-14">
          <SectionHeader title="Pertanyaan Seputar Haji" subtitle="Tanya jawab umum terkait administrasi dan pelaksanaan haji" />
          {faqs.length > 0 ? (
            <Accordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
          ) : (
            <p className="text-center text-sm text-text py-8">FAQ haji akan diperbarui berkala.</p>
          )}
        </section>
      </div>
    </div>
  );
}
