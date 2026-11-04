import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { newsAPI, agendasAPI, announcementsAPI, faqsAPI, heroSlidesAPI } from '../../services/api';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useSEO } from '../../hooks/useSEO';
import { formatDate, truncate, agendaStatusLabel, agendaStatusClass, stripHtml } from '../../utils/helpers';
import { SectionHeader, LoadingSpinner, EmptyState, Accordion } from '../../components/ui/index';
import { DecorativePanel, Circle } from '../../components/ui/Decor';
import Reveal from '../../components/ui/Reveal';
import Marquee from '../../components/ui/Marquee';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  MessageSquare,
  Star,
  ChevronLeft,
  ChevronRight,
  Phone,
  Newspaper,
  HelpCircle,
  Megaphone,
  ShieldCheck,
  Users,
} from 'lucide-react';

const marqueeItems = [
  'Kementerian Haji & Umrah RI',
  'One Stop Service',
  'Gerakan 5 Pasti Umrah',
  'SISKOPATUH',
  'SIMPU',
  'Manasik Haji',
  'Pendaftaran Porsi Haji',
];

function HeroSection({ settings, slides }) {
  const slideCount = slides.length;
  const hasSlides = slideCount > 0;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Jaga indeks tetap valid bila daftar slide berubah.
  useEffect(() => {
    setActiveIndex((i) => (slideCount > 0 ? Math.min(i, slideCount - 1) : 0));
  }, [slideCount]);

  // Autoplay: berhenti saat kursor/fokus berada di area hero, saat hanya ada
  // satu slide, atau bila pengunjung memilih mengurangi animasi.
  useEffect(() => {
    if (slideCount <= 1 || paused) return undefined;
    const reduceMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduceMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % slideCount);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slideCount, paused, activeIndex]);

  const goTo = (index) => setActiveIndex(((index % slideCount) + slideCount) % slideCount);

  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
  };

  return (
    <section className="pb-0 pt-6 md:pt-10">
      <div className="container-xl">
        <DecorativePanel className="px-4 pb-10 pt-14 sm:px-8 md:pb-14 md:pt-20">
          <div
            className="text-center"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={handleBlur}
            aria-roledescription={hasSlides ? 'carousel' : undefined}
            aria-label={hasSlides ? 'Foto slider beranda' : undefined}
          >
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-ink">
                <Star size={12} fill="currentColor" aria-hidden="true" />
                Website Resmi Instansi
              </span>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mx-auto mt-6 max-w-4xl text-3xl font-bold leading-[1.12] text-dark sm:text-4xl md:text-5xl lg:text-[3.15rem]">
                {settings.site_hero_title}
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-text md:text-base">
                {settings.site_hero_subtitle}
              </p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link to="/layanan-haji" className="btn-primary px-7">
                  Jelajahi Layanan
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/kontak" className="btn-secondary px-7">
                  Hubungi Kami
                </Link>
              </div>
            </Reveal>

            {/* Bingkai foto slider */}
            <Reveal delay={0.3} className="mt-12">
              <div className="relative mx-auto aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-2xl bg-theme-light shadow-[0_24px_70px_rgba(0,0,0,0.18)] ring-1 ring-black/5">
                {hasSlides ? (
                  <>
                    {slides.map((slide, i) => (
                      <img
                        key={slide.id}
                        src={slide.image}
                        alt={i === activeIndex ? (slide.alt_text || `Foto slider beranda ${i + 1}`) : ''}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${
                          i === activeIndex ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    ))}

                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                      style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)' }}
                      aria-hidden="true"
                    />

                    {slideCount > 1 && (
                      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => goTo(activeIndex - 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
                          aria-label="Tampilkan foto slide sebelumnya"
                        >
                          <ChevronLeft size={18} />
                        </button>

                        <div className="flex items-center gap-2">
                          {slides.map((slide, i) => (
                            <button
                              key={slide.id}
                              type="button"
                              onClick={() => goTo(i)}
                              aria-label={`Tampilkan foto slide ${i + 1}`}
                              aria-current={i === activeIndex ? 'true' : undefined}
                              className={`h-2.5 rounded-full transition-all duration-300 ${
                                i === activeIndex ? 'w-7 bg-primary' : 'w-2.5 bg-white/60'
                              }`}
                            />
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => goTo(activeIndex + 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
                          aria-label="Tampilkan foto slide berikutnya"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-theme-light via-white to-primary/10 text-center">
                    <ShieldCheck size={44} className="text-primary-dark" aria-hidden="true" />
                    <p className="max-w-sm px-6 text-sm text-text">
                      Foto kegiatan belum diunggah. Administrator dapat menambahkannya melalui menu
                      Slider Beranda.
                    </p>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </DecorativePanel>

        {/* Marquee kanal & program */}
        <Marquee
          items={marqueeItems.map((label) => (
            <span
              key={label}
              className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.16em] text-text-light"
            >
              <span className="mr-5 text-primary-dark" aria-hidden="true">
                &#9679;
              </span>
              {label}
            </span>
          ))}
          className="mt-8 border-y border-border py-5"
          duration={38}
        />
      </div>
    </section>
  );
}

function ServiceCards() {
  const services = [
    {
      icon: BookOpen,
      title: 'Layanan Haji',
      desc: 'Informasi pendaftaran, persyaratan, dan prosedur pelayanan ibadah haji.',
      path: '/layanan-haji',
    },
    {
      icon: Star,
      title: 'Layanan Umrah',
      desc: 'Panduan persiapan umrah dan informasi PPIU berizin resmi.',
      path: '/layanan-umrah',
    },
    {
      icon: Calendar,
      title: 'Informasi Manasik',
      desc: 'Jadwal kegiatan manasik haji dan umrah untuk calon jemaah.',
      path: '/manasik',
    },
    {
      icon: MessageSquare,
      title: 'Informasi & Pengaduan',
      desc: 'Sampaikan pertanyaan dan pengaduan Anda kepada kami.',
      path: '/pengaduan',
    },
  ];

  return (
    <section className="section bg-white">
      <div className="container mx-auto px-4">
        <SectionHeader
          title="Layanan Kami"
          subtitle="Akses informasi pelayanan haji dan umrah dengan mudah dan terpercaya."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, desc, path }, i) => (
            <Reveal key={title} delay={i * 0.08} className="h-full">
              <Link to={path} className="feature-card block">
                <span className="feature-card-icon">
                  <Icon size={30} aria-hidden="true" />
                </span>
                <h3 className="mb-3 mt-6 text-lg font-semibold text-dark">{title}</h3>
                <p className="text-sm leading-relaxed text-text">{desc}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary-ink">
                  Selengkapnya
                  <ChevronRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function WelcomeSection({ settings }) {
  const leaderPhoto = settings.site_welcome_photo;
  const leaderName = settings.site_welcome_name || 'Kepala Kantor';
  const leaderTitle = settings.site_welcome_title || 'Kementerian Haji dan Umrah';

  return (
    <section className="section bg-theme-light">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-14">
            {/* Foto pimpinan dengan dekorasi lingkaran */}
            <Reveal direction="left" className="md:col-span-5">
              <div className="relative mx-auto w-full max-w-sm p-5">
                <Circle className="-left-2 -top-2" size={70} variant="faint" />
                <Circle className="-right-3 top-16" size={34} variant="outline" />
                <Circle className="-bottom-3 -right-2" size={56} variant="soft" />

                <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
                  {leaderPhoto ? (
                    <>
                      <img
                        src={leaderPhoto}
                        alt={`Foto ${leaderName} - ${leaderTitle}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-4">
                        <div className="text-white">
                          <p className="truncate text-xs font-bold leading-tight">{leaderName}</p>
                          <p className="truncate text-[11px] text-text-light">{leaderTitle}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-theme-light px-6 text-center">
                      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary-ink">
                        <Users size={30} aria-hidden="true" />
                      </span>
                      <div className="text-sm font-semibold text-dark">{leaderName}</div>
                      <div className="text-xs text-text">{leaderTitle}</div>
                      <span className="mt-1 rounded-full bg-primary/20 px-2.5 py-0.5 text-[10px] font-medium text-primary-ink">
                        Foto belum diunggah
                      </span>
                    </div>
                  )}
                </div>

                <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-primary/30 bg-dark px-3 py-1 text-[11px] font-semibold text-primary shadow-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary" aria-hidden="true" />
                  Kepala Kantor
                </div>
              </div>
            </Reveal>

            {/* Teks sambutan */}
            <Reveal direction="right" delay={0.1} className="md:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary-ink">
                Sambutan Kepala Kantor
              </p>
              <h2 className="section-heading bar-left mt-3">
                Selamat Datang di Kementerian Haji dan Umrah Kabupaten Magetan
              </h2>
              <blockquote className="mt-8 border-l-4 border-primary pl-5 text-sm leading-relaxed text-text md:text-base">
                &ldquo;{settings.site_welcome_text}&rdquo;
              </blockquote>
              <div className="mt-7">
                <div className="text-base font-bold text-dark">{leaderName}</div>
                <div className="mt-0.5 text-xs font-medium text-primary-ink sm:text-sm">{leaderTitle}</div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function AnnouncementsSection({ announcements, loading }) {
  if (loading || announcements.length === 0) return null;

  return (
    <section className="border-y border-border bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-ink">
              <Megaphone size={14} aria-hidden="true" /> Pengumuman Resmi
            </p>
            <h2 className="section-heading bar-left mt-3">Informasi Penting</h2>
          </div>
          <Link
            to="/berita?tab=pengumuman"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-ink hover:underline md:text-sm"
          >
            Lihat Semua <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {announcements.map((ann, i) => (
            <Reveal key={ann.id} delay={i * 0.08}>
              <Link
                to="/berita?tab=pengumuman"
                className="block rounded-xl border border-border border-l-4 border-l-primary bg-theme-light p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="badge badge-warning text-[11px]">Penting</span>
                  <span className="text-[11px] text-text">{formatDate(ann.created_at)}</span>
                </div>
                <h3 className="mb-1 text-sm font-bold text-dark">{ann.title}</h3>
                <p className="text-xs leading-relaxed text-text">
                  {truncate(stripHtml(ann.content), 140)}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function LatestNews({ news, loading }) {
  return (
    <section className="section">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-end justify-between gap-4">
          <SectionHeader
            title="Berita & Pengumuman"
            subtitle="Informasi dan kegiatan terbaru instansi."
            center={false}
          />
          <Link
            to="/berita"
            className="mb-12 hidden items-center gap-1 text-sm font-semibold text-primary-ink hover:underline sm:flex"
          >
            Lihat Semua <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : news.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Belum ada berita"
            description="Berita akan ditampilkan setelah dipublikasikan oleh administrator."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.08} className="h-full">
                <Link
                  to={`/berita/${item.slug}`}
                  className="group block h-full overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <div className="h-48 overflow-hidden bg-theme-light">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-theme-light to-primary/10">
                        <BookOpen size={40} className="text-primary-dark/50" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="badge badge-gold text-[11px]">{item.category}</span>
                      <span className="text-[11px] text-text">{formatDate(item.published_at)}</span>
                    </div>
                    <h3 className="mb-2 text-base font-semibold leading-snug text-dark transition-colors group-hover:text-primary-ink">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-text">
                      {truncate(item.excerpt || stripHtml(item.content), 100)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link to="/berita" className="btn-secondary">
            Lihat Semua Berita
          </Link>
        </div>
      </div>
    </section>
  );
}

function UpcomingAgendas({ agendas, loading }) {
  return (
    <section className="section bg-white">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-end justify-between gap-4">
          <SectionHeader
            title="Agenda Mendatang"
            subtitle="Jadwal kegiatan manasik dan pelayanan haji."
            center={false}
          />
          <Link
            to="/manasik"
            className="mb-12 hidden items-center gap-1 text-sm font-semibold text-primary-ink hover:underline sm:flex"
          >
            Lihat Semua <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : agendas.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Belum ada agenda"
            description="Agenda kegiatan akan ditampilkan setelah ditambahkan oleh administrator."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {agendas.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.08} direction="left">
                <div className="flex gap-4 rounded-2xl border border-border bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
                  <div className="flex h-16 w-16 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-theme-light">
                    <span className="text-2xl font-bold leading-none text-primary-ink">
                      {new Date(item.event_date).getDate().toString().padStart(2, '0')}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-text">
                      {new Date(item.event_date).toLocaleDateString('id-ID', { month: 'short' })}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1">
                      <span className={`badge ${agendaStatusClass[item.status]} text-[11px]`}>
                        {agendaStatusLabel[item.status]}
                      </span>
                    </div>
                    <h3 className="mb-1 truncate text-sm font-bold text-dark">{item.title}</h3>
                    {item.start_time && (
                      <div className="mb-1 text-xs text-primary-ink">
                        {item.start_time}
                        {item.end_time ? ` - ${item.end_time}` : ''} WIB
                      </div>
                    )}
                    {item.location && <div className="text-xs text-text">{item.location}</div>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FAQSection({ faqs, loading }) {
  return (
    <section className="section">
      <div className="container mx-auto max-w-3xl px-4">
        <SectionHeader
          title="Pertanyaan Umum"
          subtitle="Jawaban atas pertanyaan yang sering ditanyakan masyarakat."
        />

        {loading ? (
          <LoadingSpinner />
        ) : faqs.length === 0 ? (
          <EmptyState icon={HelpCircle} title="Belum ada FAQ" />
        ) : (
          <Accordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
        )}

        <div className="mt-10 text-center">
          <Link to="/pengaduan" className="btn-primary">
            Ada Pertanyaan Lain? Hubungi Kami
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="section pt-0">
      <div className="container-xl">
        <DecorativePanel className="px-6 py-16 text-center md:py-20">
          <h2 className="section-heading">Ada Pertanyaan tentang Haji &amp; Umrah?</h2>
          <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-text md:text-base">
            Tim kami siap membantu Anda mendapatkan informasi yang tepat dan akurat seputar
            pelayanan haji dan umrah.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/pengaduan" className="btn-primary">
              <MessageSquare size={16} aria-hidden="true" />
              Kirim Pengaduan / Pertanyaan
            </Link>
            <Link to="/kontak" className="btn-secondary">
              <Phone size={16} aria-hidden="true" />
              Lihat Kontak
            </Link>
          </div>
        </DecorativePanel>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { settings } = useSiteSettings();
  useSEO({
    title: `${settings.site_short_name || 'Kementerian Haji dan Umrah'} - Pusat Layanan Haji dan Umrah`,
    description: settings.site_description,
    url: '/',
  });

  const [news, setNews] = useState([]);
  const [agendas, setAgendas] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState({
    news: true,
    agendas: true,
    faqs: true,
    announcements: true,
  });

  useEffect(() => {
    heroSlidesAPI.getAll()
      .then((r) => setSlides(r.data || []))
      .catch(() => setSlides([]));
  }, []);

  useEffect(() => {
    newsAPI.getAll({ status: 'published', limit: 3 })
      .then((r) => setNews(r.data.data || []))
      .catch(() => setNews([]))
      .finally(() => setLoading((p) => ({ ...p, news: false })));

    agendasAPI.getAll({ status: 'upcoming' })
      .then((r) => setAgendas((r.data || []).slice(0, 4)))
      .catch(() => setAgendas([]))
      .finally(() => setLoading((p) => ({ ...p, agendas: false })));

    faqsAPI.getAll()
      .then((r) => setFaqs((r.data || []).slice(0, 6)))
      .catch(() => setFaqs([]))
      .finally(() => setLoading((p) => ({ ...p, faqs: false })));

    announcementsAPI.getAll({ home: 'true' })
      .then((r) => setAnnouncements((r.data || []).slice(0, 2)))
      .catch(() => setAnnouncements([]))
      .finally(() => setLoading((p) => ({ ...p, announcements: false })));
  }, [settings.site_short_name]);

  return (
    <div>
      <HeroSection settings={settings} slides={slides} />
      <ServiceCards />
      <WelcomeSection settings={settings} />
      <AnnouncementsSection announcements={announcements} loading={loading.announcements} />
      <LatestNews news={news} loading={loading.news} />
      <UpcomingAgendas agendas={agendas} loading={loading.agendas} />
      <FAQSection faqs={faqs} loading={loading.faqs} />
      <CTASection />
    </div>
  );
}
