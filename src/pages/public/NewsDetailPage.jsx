import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { newsAPI } from '../../services/api';
import { useSEO } from '../../hooks/useSEO';
import { PageHeader, LoadingSpinner, Badge, EmptyState } from '../../components/ui/index';
import { formatDate, categoryClass, stripHtml, formatNewsContent } from '../../utils/helpers';
import { Calendar, User, ArrowLeft, Share2, Tag, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  const seoDescription = article
    ? (article.excerpt || stripHtml(article.content || '').slice(0, 155))
    : 'Artikel berita dan informasi resmi Kementerian Haji dan Umrah Kabupaten Magetan.';

  useSEO({
    title: article ? article.title : (loading ? 'Memuat Berita' : 'Berita Tidak Ditemukan'),
    description: seoDescription,
    image: article?.image,
    type: 'article',
    url: article ? `/berita/${article.slug}` : undefined,
    noIndex: !loading && !article,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);

    newsAPI.getBySlug(slug)
      .then((res) => {
        setArticle(res.data);
      })
      .catch((err) => {
        console.error(err);
        setArticle(null);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Tautan artikel berhasil disalin!');
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <LoadingSpinner text="Memuat artikel berita..." />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-3xl text-center">
        <EmptyState
          icon={BookOpen}
          title="Berita Tidak Ditemukan"
          description="Artikel yang Anda cari mungkin telah dihapus atau tautan tidak valid."
          action={
            <Link to="/berita" className="btn-primary mt-4">
              ← Kembali ke Berita
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-24">
      <PageHeader
        title={article.title}
        subtitle={`Diterbitkan pada ${formatDate(article.published_at || article.created_at)}`}
        breadcrumbs={['Beranda', 'Berita', article.category]}
      />

      <div className="container mx-auto px-4 mt-10 max-w-4xl">
        <div className="mb-6">
          <Link
            to="/berita"
            className="inline-flex items-center gap-2 text-xs font-semibold text-text transition-colors hover:text-primary-ink"
          >
            <ArrowLeft size={16} /> Kembali ke Semua Berita
          </Link>
        </div>

        <article className="rounded-2xl border border-border bg-white p-6 shadow-card md:p-10">
          {/* Metadata */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6 text-xs text-text">
            <div className="flex flex-wrap items-center gap-4">
              <span className={`badge ${categoryClass[article.category] || 'badge-gold'}`}>
                {article.category}
              </span>
              <div className="flex items-center gap-1.5">
                <Calendar size={14} />
                <span>{formatDate(article.published_at || article.created_at)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User size={14} />
                <span>{article.author_name || 'Petugas Kementerian Haji dan Umrah'}</span>
              </div>
            </div>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-text transition-colors hover:border-primary hover:bg-theme-light hover:text-primary-ink"
            >
              <Share2 size={13} /> Bagikan
            </button>
          </div>

          {/* Featured Image */}
          {article.image && (
            <div className="mb-8 flex items-center justify-center overflow-hidden rounded-2xl bg-theme-light">
              <img
                src={article.image}
                alt={article.title}
                className="w-full max-h-[460px] object-contain"
              />
            </div>
          )}

          {/* Excerpt if available */}
          {article.excerpt && (
            <div className="mb-8 rounded-xl border-l-4 border-primary bg-theme-light p-4 text-sm font-medium italic leading-relaxed text-dark whitespace-pre-line">
              {article.excerpt}
            </div>
          )}

          {/* Article Body */}
          <div
            className="prose-plhut text-sm leading-relaxed text-dark md:text-base"
            dangerouslySetInnerHTML={{ __html: formatNewsContent(article.content) }}
          />

          {/* Footer of article */}
          <div className="mt-12 flex items-center justify-between border-t border-border pt-6 text-xs text-text">
            <div className="flex items-center gap-1.5">
              <Tag size={14} /> Kategori: <strong>{article.category}</strong>
            </div>
            <span>Kementerian Haji dan Umrah Kabupaten Magetan</span>
          </div>
        </article>
      </div>
    </div>
  );
}
