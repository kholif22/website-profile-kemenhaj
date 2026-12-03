import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { newsAPI, agendasAPI, announcementsAPI, faqsAPI, heroSlidesAPI } from '../../services/api';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useSEO } from '../../hooks/useSEO';
import { formatDate, truncate, agendaStatusLabel, agendaStatusClass, stripHtml } from '../../utils/helpers';
import { SectionHeader, LoadingSpinner, EmptyState, Accordion } from '../../components/ui/index';
import { DecorativePanel } from '../../components/ui/Decor';
import Reveal from '../../components/ui/Reveal';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe2,
  HelpCircle,
  MapPin,
  Megaphone,
  MessageSquare,
  Newspaper,
  Phone,
  Star,
  Users,
} from 'lucide-react';

const MONTHS_ID = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];

function getDateParts(value) {
  if (!value) return { day: '--', month: '---' };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '---' };
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: MONTHS_ID[date.getMonth()],
  };
}

function DateBadge({ value, className = '' }) {
  const { day, month } = getDateParts(value);
  return (
    <div
      className={`flex h-12 w-11 flex-col items-center justify-center bg-white text-center shadow-md ring-1 ring-black/5 ${className}`}
      title={formatDate(value)}
    >
      <span className="text-base font-bold leading-none text-dark">{day}</span>
      <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-text-light">
        {month}
      </span>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, href, linkLabel = 'Lihat Semua', controls }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-plhut-black text-white shadow-sm">
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold uppercase tracking-[0.05em] text-dark md:text-xl">
            {title}
          </h2>
          <span className="mt-1.5 block h-0.5 w-12 rounded-full bg-primary" aria-hidden="true" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {href && (
          <Link
            to={href}
            className="mr-1 hidden items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary-ink hover:underline sm:inline-flex"
          >
            {linkLabel}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
        {controls}
      </div>
    </div>
  );
}

function CarouselArrows({ onPrev, onNext, canPrev, canNext, label }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Navigasi ${label}`}>
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-primary hover:text-primary-ink disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`${label} sebelumnya`}
      >
        <ChevronLeft size={17} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-primary hover:text-primary-ink disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`${label} berikutnya`}
      >
        <ChevronRight size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

function useHorizontalCarousel(itemCount) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    updateState();
    track.addEventListener('scroll', updateState, { passive: true });
    window.addEventListener('resize', updateState);
    return () => {
      track.removeEventListener('scroll', updateState);
      window.removeEventListener('resize', updateState);
    };
  }, [updateState, itemCount]);

  const scroll = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' });
  };

  return { trackRef, canPrev, canNext, scroll };
}

function HeroBanner({ slides, loading, settings }) {
  const slideCount = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setActiveIndex((index) => (slideCount > 0 ? Math.min(index, slideCount - 1) : 0));
  }, [slideCount]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReduceMotion(event.matches);
    setReduceMotion(query.matches);

    if (query.addEventListener) query.addEventListener('change', handleChange);
    else query.addListener(handleChange);

    return () => {
      if (query.removeEventListener) query.removeEventListener('change', handleChange);
      else query.removeListener(handleChange);
    };
  }, []);

  useEffect(() => {
    if (slideCount <= 1 || paused || reduceMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slideCount);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [activeIndex, paused, reduceMotion, slideCount]);

  const goTo = (index) => {
    if (slideCount === 0) return;
    setActiveIndex(((index % slideCount) + slideCount) % slideCount);
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
  };

  return (
    <section
      className="w-full bg-white"
      aria-roledescription={slideCount > 0 ? 'carousel' : undefined}
      aria-label={slideCount > 0 ? 'Banner foto beranda' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={handleBlur}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-primary/30 bg-theme-light sm:aspect-[16/6] lg:aspect-[16/5]">
        {loading ? (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-theme-light via-white to-theme-light" />
        ) : slideCount > 0 ? (
          slides.map((slide, index) => (
            <img
              key={slide.id}
              src={slide.image}
              alt={index === activeIndex ? (slide.alt_text || `Banner beranda ${index + 1}`) : ''}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              aria-hidden={index === activeIndex ? undefined : 'true'}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                index === activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-white via-theme-light to-primary/25 px-6 text-center">
            <img src="/logo-kemenhaj.png" alt="" className="h-14 w-14 object-contain" />
            <p className="text-base font-semibold text-dark">
              {settings.site_short_name || 'Kementerian Haji dan Umrah'}
            </p>
            <p className="max-w-sm text-xs text-text">
              Foto banner akan ditampilkan setelah ditambahkan oleh administrator.
            </p>
          </div>
        )}
      </div>

      {!loading && slideCount > 1 && (
        <div className="border-b border-primary/30 bg-white">
          <div className="container-xl flex items-center justify-between gap-3 py-3">
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-ink sm:block">
              Banner Instansi
            </span>

            <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
              <div className="flex items-center gap-1.5" role="group" aria-label="Pilih banner">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(index)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      index === activeIndex
                        ? 'w-7 bg-primary'
                        : 'w-2.5 bg-primary/25 hover:bg-primary/50'
                    }`}
                    aria-label={`Tampilkan banner ${index + 1}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                  />
                ))}
              </div>

              <span
                className="text-[11px] font-semibold tracking-[0.16em] text-primary-ink"
                aria-live="polite"
              >
                {String(activeIndex + 1).padStart(2, '0')}
                <span className="mx-1 text-primary/60">/</span>
                {String(slideCount).padStart(2, '0')}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goTo(activeIndex - 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/50 bg-white text-primary-ink transition-colors hover:bg-primary hover:text-black"
                  aria-label="Tampilkan banner sebelumnya"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIndex + 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/50 bg-white text-primary-ink transition-colors hover:bg-primary hover:text-black"
                  aria-label="Tampilkan banner berikutnya"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function WelcomeSection({ settings }) {
  const leaderPhoto = settings.site_welcome_photo_cutout || settings.site_welcome_photo;
  const hasCutout = Boolean(settings.site_welcome_photo_cutout);
  const leaderName = settings.site_welcome_name || 'Kepala Kantor';
  const leaderTitle = settings.site_welcome_title || 'Kementerian Haji dan Umrah';

  return (
    <section className="relative overflow-hidden bg-theme-light pb-14 pt-8 md:pb-16 md:pt-12">
      <div className="container-xl relative">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-14">
          <Reveal direction="left" className="md:col-span-5">
            <div className="relative mx-auto flex max-w-sm items-end justify-center">
              {leaderPhoto ? (
                <img
                  src={leaderPhoto}
                  alt={`Foto ${leaderName} - ${leaderTitle}`}
                  loading="lazy"
                  decoding="async"
                  className={`relative z-10 max-h-[300px] w-auto object-contain sm:max-h-[400px] ${
                    hasCutout ? 'drop-shadow-[0_24px_40px_rgba(0,0,0,0.22)]' : 'mix-blend-multiply'
                  }`}
                />
              ) : (
                <div className="relative z-10 flex h-72 w-64 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-white/60 px-6 text-center sm:h-80">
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
          </Reveal>

          <Reveal direction="right" delay={0.1} className="md:col-span-7">
            <h1 className="section-heading bar-left">
              Selamat Datang di Kementerian Haji dan Umrah Kabupaten Magetan
            </h1>
            <blockquote className="mt-8 border-l-4 border-primary pl-5 text-sm leading-relaxed text-text md:text-base">
              &ldquo;{settings.site_welcome_text}&rdquo;
            </blockquote>
            <div className="mt-7">
              <div className="text-base font-bold text-dark">{leaderName}</div>
              <div className="mt-0.5 text-xs font-medium text-primary-ink sm:text-sm">{leaderTitle}</div>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/profil" className="btn-primary text-xs">
                Profil Instansi
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/kontak" className="btn-secondary text-xs">
                <Phone size={14} aria-hidden="true" />
                Hubungi Kami
              </Link>
            </div>
          </Reveal>
        </div>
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
      icon: CalendarDays,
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
    <section className="section bg-white" id="layanan">
      <div className="container-xl">
        <SectionHeader
          title="Layanan Haji & Umrah"
          subtitle="Akses informasi pelayanan haji dan umrah dengan mudah dan terpercaya."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, desc, path }, i) => (
            <Reveal key={title} delay={i * 0.08} className="h-full">
              <Link to={path} className="feature-card block">
                <span className="feature-card-icon">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="mb-1.5 mt-4 text-base font-semibold text-dark">{title}</h3>
                <p className="text-[13px] leading-relaxed text-text">{desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary-ink">
                  Selengkapnya
                  <ChevronRight size={13} aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function NewsCard({ item }) {
  const excerpt = item.excerpt || stripHtml(item.content);
  const authorName = (item.author_name || 'Admin').replace(/^Administrator\b.*/i, 'Admin');

  return (
    <Link
      to={`/berita/${item.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-theme-light">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-theme-light to-primary/10 text-primary-dark/50">
            <Newspaper size={34} aria-hidden="true" />
          </div>
        )}
        <DateBadge value={item.published_at || item.created_at} className="absolute left-0 top-0" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-dark transition-colors group-hover:text-primary-ink">
          {item.title}
        </h3>
        <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-text-light">
          Oleh {authorName}
          <span className="mx-1.5 text-border">|</span>
          <span className="text-primary-ink">{item.category || 'Umum'}</span>
        </p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-text">
          {truncate(excerpt, 120)}
        </p>
      </div>
    </Link>
  );
}

function LatestNews({ news, loading }) {
  const { trackRef, canPrev, canNext, scroll } = useHorizontalCarousel(news.length);

  return (
    <section className="section border-t border-border bg-plhut-bg">
      <div className="container-xl">
        <SectionTitle
          icon={Globe2}
          title="Berita Terbaru"
          href="/berita"
          controls={
            <CarouselArrows
              onPrev={() => scroll(-1)}
              onNext={() => scroll(1)}
              canPrev={canPrev}
              canNext={canNext}
              label="Berita"
            />
          }
        />

        {loading ? (
          <LoadingSpinner />
        ) : news.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Belum ada berita"
            description="Berita akan ditampilkan setelah dipublikasikan oleh administrator."
          />
        ) : (
          <div
            ref={trackRef}
            className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden px-1 pb-1"
          >
            {news.map((item) => (
              <div
                key={item.id}
                className="w-[86%] flex-shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
              >
                <NewsCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function AnnouncementCard({ item }) {
  const excerpt = stripHtml(item.content);

  return (
    <Link
      to="/berita?tab=pengumuman"
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-theme-light">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-dark via-[#2a2a2a] to-primary/30 text-primary">
            <Megaphone size={32} aria-hidden="true" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/70">
              Pengumuman Resmi
            </span>
          </div>
        )}
        <DateBadge value={item.start_date || item.created_at} className="absolute left-0 top-0" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-dark transition-colors group-hover:text-primary-ink">
          {item.title}
        </h3>
        <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-text-light">
          Pengumuman Resmi
          <span className="mx-1.5 text-border">|</span>
          <span className="text-primary-ink">
            {Number(item.priority) >= 2 ? 'Penting' : 'Informasi'}
          </span>
        </p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-text">
          {truncate(excerpt, 120)}
        </p>
      </div>
    </Link>
  );
}

function AnnouncementsSection({ announcements, loading }) {
  const { trackRef, canPrev, canNext, scroll } = useHorizontalCarousel(announcements.length);

  if (!loading && announcements.length === 0) return null;

  return (
    <section className="section bg-white">
      <div className="container-xl">
        <SectionTitle
          icon={Megaphone}
          title="Pengumuman"
          href="/berita?tab=pengumuman"
          controls={
            <CarouselArrows
              onPrev={() => scroll(-1)}
              onNext={() => scroll(1)}
              canPrev={canPrev}
              canNext={canNext}
              label="Pengumuman"
            />
          }
        />

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div
            ref={trackRef}
            className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden px-1 pb-1"
          >
            {announcements.map((item) => (
              <div
                key={item.id}
                className="w-[86%] flex-shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
              >
                <AnnouncementCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function UpcomingAgendas({ agendas, loading }) {
  return (
    <section className="section bg-plhut-bg">
      <div className="container-xl">
        <SectionTitle icon={CalendarDays} title="Agenda Mendatang" href="/manasik" />

        {loading ? (
          <LoadingSpinner />
        ) : agendas.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Belum ada agenda"
            description="Agenda kegiatan akan ditampilkan setelah ditambahkan oleh administrator."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {agendas.map((item, i) => {
              const { day, month } = getDateParts(item.event_date);
              return (
                <Reveal key={item.id} delay={i * 0.06} className="h-full">
                  <div className="flex h-full flex-col rounded-xl border border-border bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-11 flex-col items-center justify-center rounded-lg bg-theme-light text-center">
                        <span className="text-base font-bold leading-none text-primary-ink">{day}</span>
                        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-text-light">
                          {month}
                        </span>
                      </div>
                      <span className={`badge ${agendaStatusClass[item.status] || 'badge-gray'} text-[10px]`}>
                        {agendaStatusLabel[item.status] || 'Agenda'}
                      </span>
                    </div>

                    <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-dark">
                      {item.title}
                    </h3>

                    <div className="mt-2 space-y-1 text-xs text-text">
                      {item.start_time && (
                        <p className="flex items-center gap-1.5">
                          <Clock size={13} className="flex-shrink-0 text-primary-dark" aria-hidden="true" />
                          {item.start_time}
                          {item.end_time ? ` - ${item.end_time}` : ''} WIB
                        </p>
                      )}
                      {item.location && (
                        <p className="flex items-start gap-1.5">
                          <MapPin size={13} className="mt-0.5 flex-shrink-0 text-primary-dark" aria-hidden="true" />
                          <span className="line-clamp-2">{item.location}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function FAQSection({ faqs, loading }) {
  return (
    <section className="section bg-white">
      <div className="container-xl max-w-3xl">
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

        <div className="mt-8 text-center">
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
    <section className="section bg-plhut-bg pt-0">
      <div className="container-xl">
        <DecorativePanel className="px-6 py-12 text-center md:py-14">
          <h2 className="section-heading">Ada Pertanyaan tentang Haji &amp; Umrah?</h2>
          <p className="mx-auto mt-7 max-w-xl text-sm leading-relaxed text-text md:text-base">
            Tim kami siap membantu Anda mendapatkan informasi yang tepat dan akurat seputar
            pelayanan haji dan umrah.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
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

  const [heroSlides, setHeroSlides] = useState([]);
  const [heroLoading, setHeroLoading] = useState(true);
  const [news, setNews] = useState([]);
  const [agendas, setAgendas] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState({
    news: true,
    agendas: true,
    faqs: true,
    announcements: true,
  });

  useEffect(() => {
    heroSlidesAPI.getAll()
      .then((r) => setHeroSlides((Array.isArray(r.data) ? r.data : []).filter((slide) => slide?.image)))
      .catch(() => setHeroSlides([]))
      .finally(() => setHeroLoading(false));
  }, []);

  useEffect(() => {
    newsAPI.getAll({ status: 'published', limit: 8 })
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
      .then((r) => setAnnouncements((r.data || []).slice(0, 8)))
      .catch(() => setAnnouncements([]))
      .finally(() => setLoading((p) => ({ ...p, announcements: false })));
  }, [settings.site_short_name]);

  return (
    <div>
      <HeroBanner slides={heroSlides} loading={heroLoading} settings={settings} />
      <WelcomeSection settings={settings} />
      <ServiceCards />
      <LatestNews news={news} loading={loading.news} />
      <AnnouncementsSection announcements={announcements} loading={loading.announcements} />
      <UpcomingAgendas agendas={agendas} loading={loading.agendas} />
      <FAQSection faqs={faqs} loading={loading.faqs} />
      <CTASection />
    </div>
  );
}
