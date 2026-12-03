import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { newsAPI, announcementsAPI } from '../../services/api';
import { useSEO } from '../../hooks/useSEO';
import { PageHeader, SectionHeader, LoadingSpinner, EmptyState, Pagination, Badge } from '../../components/ui/index';
import { formatDate, truncate, stripHtml, categoryClass } from '../../utils/helpers';
import { Search, Filter, Newspaper, Megaphone, Calendar, ArrowRight, AlertTriangle } from 'lucide-react';

const CATEGORIES = [
  'Semua Kategori',
  'Berita Instansi',
  'Pelayanan Haji',
  'Pelayanan Umrah',
  'Manasik',
  'Pengumuman',
  'Edukasi Masyarakat'
];

export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  // Tab aktif disimpan di URL (?tab=pengumuman) agar bisa ditautkan langsung,
  // termasuk dari kartu pengumuman di beranda.
  const activeTab = searchParams.get('tab') === 'pengumuman' ? 'announcements' : 'news';
  const setActiveTab = (tab) => {
    setSearchParams(tab === 'announcements' ? { tab: 'pengumuman' } : {});
  };
  const [newsList, setNewsList] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua Kategori');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useSEO({
    title: activeTab === 'announcements' ? 'Pengumuman Resmi' : 'Berita & Pengumuman',
    description: 'Berita kegiatan, informasi pelayanan, dan pengumuman resmi Kementerian Haji dan Umrah Kabupaten Magetan.',
    url: '/berita',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (activeTab === 'news') {
      fetchNews(page, category, search);
    } else {
      fetchAnnouncements();
    }
  }, [activeTab, page, category]);

  const fetchNews = (p = 1, cat = category, q = search) => {
    setLoading(true);
    setError('');
    const params = {
      page: p,
      limit: 9,
      status: 'published'
    };
    if (cat !== 'Semua Kategori') params.category = cat;
    if (q.trim()) params.search = q.trim();

    newsAPI.getAll(params)
      .then((res) => {
        setNewsList(res.data.data || []);
        setTotalPages(res.data.totalPages || 1);
      })
      .catch((err) => {
        console.error(err);
        setNewsList([]);
        setTotalPages(1);
        setError('Daftar berita gagal dimuat. Periksa koneksi lalu coba lagi.');
      })
      .finally(() => setLoading(false));
  };

  const fetchAnnouncements = () => {
    setLoading(true);
    setError('');
    announcementsAPI.getAll({ all: 'false' })
      .then((res) => setAnnouncements(res.data || []))
      .catch((err) => {
        console.error(err);
        setAnnouncements([]);
        setError('Daftar pengumuman gagal dimuat. Periksa koneksi lalu coba lagi.');
      })
      .finally(() => setLoading(false));
  };

  const retryLoad = () => {
    if (activeTab === 'news') fetchNews(page, category, search);
    else fetchAnnouncements();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchNews(1, category, search);
  };

  return (
    <div className="pb-20">
      <PageHeader
        title="Berita & Pengumuman"
        subtitle="Pusat informasi kegiatan resmi, siaran pers, dan pengumuman Kementerian Haji dan Umrah Kabupaten Magetan"
        breadcrumbs={['Beranda', 'Berita & Pengumuman']}
      />

      <div className="container mx-auto px-4 mt-12 max-w-6xl">
        {/* Tab Selector */}
        <div className="flex border-b border-border mb-8">
          <button
            onClick={() => { setActiveTab('news'); setPage(1); }}
            className={`flex items-center gap-2 pb-3 px-6 font-semibold text-sm transition-all border-b-2 ${
              activeTab === 'news'
                ? 'border-primary text-primary-ink'
                : 'border-transparent text-text hover:text-primary-ink'
            }`}
          >
            <Newspaper size={18} /> Berita & Artikel
          </button>
          <button
            onClick={() => { setActiveTab('announcements'); }}
            className={`flex items-center gap-2 pb-3 px-6 font-semibold text-sm transition-all border-b-2 ${
              activeTab === 'announcements'
                ? 'border-primary text-primary-ink'
                : 'border-transparent text-text hover:text-primary-ink'
            }`}
          >
            <Megaphone size={18} /> Pengumuman Resmi
          </button>
        </div>

        {error ? (
          <div className="rounded-2xl border border-primary/30 bg-white p-8 text-center shadow-card">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary-ink">
              <AlertTriangle size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-bold text-dark">Data gagal dimuat</h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-text">{error}</p>
            <button type="button" onClick={retryLoad} className="btn-primary mt-6 text-xs">
              Coba Lagi
            </button>
          </div>
        ) : activeTab === 'news' ? (
          <div>
            {/* Search & Category Filter Bar */}
            <div className="card p-4 md:p-6 mb-8">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                {/* Search Form */}
                <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
                  <input
                    type="text"
                    placeholder="Cari judul berita..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input-field pl-10 pr-4 py-2 text-xs"
                  />
                  <Search size={16} className="absolute left-3 top-3 text-text-light" />
                </form>

                {/* Category Dropdown */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <span className="text-xs text-text flex-shrink-0">Kategori:</span>
                  <select
                    value={category}
                    onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                    className="input-field py-2 text-xs w-full md:w-56"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* News Cards Grid */}
            {loading ? (
              <LoadingSpinner text="Memuat berita..." />
            ) : newsList.length === 0 ? (
              <EmptyState
                icon={Newspaper}
                title="Tidak ada berita yang ditemukan"
                description={search ? `Tidak ada hasil untuk kata kunci "${search}".` : 'Belum ada artikel berita yang dipublikasikan.'}
              />
            ) : (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {newsList.map((item) => (
                    <Link
                      key={item.id}
                      to={`/berita/${item.slug}`}
                      className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                    >
                      <div>
                        <div className="relative h-48 w-full overflow-hidden bg-theme-light">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-theme-light text-primary-dark">
                              <Newspaper size={40} className="opacity-50" aria-hidden="true" />
                            </div>
                          )}
                          <span className={`absolute top-3 left-3 badge ${categoryClass[item.category] || 'badge-gold'}`}>
                            {item.category}
                          </span>
                        </div>

                        <div className="p-5">
                          <div className="mb-2 flex items-center gap-1.5 text-[11px] text-text">
                            <Calendar size={13} aria-hidden="true" /> {formatDate(item.published_at || item.created_at)}
                          </div>
                          <h3 className="mb-2 line-clamp-2 text-sm font-semibold leading-snug text-dark transition-colors group-hover:text-primary-ink">
                            {item.title}
                          </h3>
                          <p className="line-clamp-3 text-xs leading-relaxed text-text">
                            {truncate(item.excerpt || stripHtml(item.content), 120)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-border px-5 pb-5 pt-2 text-xs font-semibold text-primary-ink">
                        <span>Baca Selengkapnya</span>
                        <ArrowRight size={14} />
                      </div>
                    </Link>
                  ))}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={(p) => setPage(p)}
                />
              </div>
            )}
          </div>
        ) : (
          /* Announcements Tab */
          <div>
            {loading ? (
              <LoadingSpinner text="Memuat pengumuman..." />
            ) : announcements.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title="Tidak ada pengumuman aktif"
                description="Semua informasi resmi yang aktif akan ditampilkan di bagian ini."
              />
            ) : (
              <div className="space-y-4">
                {announcements.map((ann) => (
                  <div key={ann.id} className="rounded-2xl border border-border border-l-4 border-l-primary bg-white p-6 shadow-card">
                    {ann.image && (
                      <img
                        src={ann.image}
                        alt={ann.title}
                        loading="lazy"
                        decoding="async"
                        className="mb-4 h-44 w-full rounded-xl object-cover"
                      />
                    )}
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-warning text-xs">Penting</span>
                        <h3 className="text-base font-semibold text-dark">{ann.title}</h3>
                      </div>
                      <span className="text-xs text-text">
                        {formatDate(ann.created_at)}
                      </span>
                    </div>
                    <div className="whitespace-pre-wrap pl-1 text-xs leading-relaxed text-text md:text-sm">
                      {ann.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
