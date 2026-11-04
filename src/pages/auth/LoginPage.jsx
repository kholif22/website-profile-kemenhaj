import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  Lock,
  Mail,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Circle, WaveLines } from '../../components/ui/Decor';

const benefits = [
  'Kelola berita, pengumuman, dan agenda kegiatan.',
  'Perbarui profil instansi serta data layanan.',
  'Pantau dan tindak lanjuti pengaduan masyarakat.',
];

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = `Login Administrator - ${settings.site_short_name || 'Kementerian Haji dan Umrah'}`;
    if (isAuthenticated) {
      navigate('/admin');
    }
  }, [isAuthenticated, navigate, settings.site_short_name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Login berhasil! Selamat datang.');
      navigate('/admin');
    } catch (err) {
      let msg;
      if (!err.response) {
        msg = 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan (npm start) lalu coba lagi.';
      } else if (err.response.status === 401) {
        msg = err.response.data?.error || 'Email/username atau kata sandi salah.';
      } else if (err.response.status === 429) {
        msg = err.response.data?.error || 'Terlalu banyak percobaan login. Coba lagi setelah 15 menit.';
      } else if (err.response.status >= 500) {
        msg = err.response.data?.error || `Server bermasalah (HTTP ${err.response.status}). Coba lagi.`;
      } else {
        msg = err.response.data?.error
          || err.response.data?.errors?.[0]?.msg
          || `Login gagal (HTTP ${err.response.status}).`;
      }
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Panel brand */}
      <div className="relative hidden overflow-hidden bg-theme-light p-10 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <WaveLines className="pointer-events-none absolute inset-0 h-full w-full" />
        <Circle className="right-[8%] top-[12%]" size={26} variant="outline" />
        <Circle className="right-[3%] top-[34%]" size={78} variant="faint" />
        <Circle className="bottom-[16%] right-[14%]" size={40} variant="soft" />
        <Circle className="left-[6%] top-[6%]" size={16} />

        <div className="relative z-10">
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
              <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-text-light">
                Kabupaten Magetan
              </span>
            </span>
          </Link>

          <div className="mt-16 max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-ink">
              <Sparkles size={12} aria-hidden="true" />
              Sistem Otentikasi Terpadu
            </span>

            <h1 className="mt-6 text-3xl font-bold leading-tight text-dark xl:text-4xl">
              Portal Administrator
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-text">
              {settings.site_name
                || 'Kementerian Haji dan Umrah Kabupaten Magetan'}
            </p>

            <ul className="mt-10 space-y-4">
              {benefits.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-text">
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 flex-shrink-0 text-primary-dark"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative z-10 mt-16 text-xs text-text-light">
          &copy; {new Date().getFullYear()} {settings.site_short_name || 'Kementerian Haji dan Umrah'}. Seluruh hak
          cipta dilindungi.
        </p>
      </div>

      {/* Panel formulir */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8 lg:min-h-0 lg:px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <Link to="/" className="mb-6 inline-flex items-center gap-3 lg:hidden">
              <img
                src="/logo-kemenhaj.png"
                alt="Logo Kementerian Haji dan Umrah Republik Indonesia"
                className="h-11 w-11 object-contain"
              />
              <span className="text-left">
                <span className="block text-sm font-bold leading-tight text-dark">
                  {settings.site_short_name || 'Kementerian Haji dan Umrah'}
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-text-light">
                  Kabupaten Magetan
                </span>
              </span>
            </Link>

            <h2 className="text-2xl font-bold text-dark">Masuk ke Dashboard</h2>
            <p className="mt-2 text-sm leading-relaxed text-text">
              Gunakan akun petugas yang telah terdaftar untuk mengelola konten website.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 flex-shrink-0 text-red-500" aria-hidden="true" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-dark">
                Email Petugas / Admin
              </label>
              <div className="group relative">
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="username"
                  className="input-field pl-11"
                  placeholder="nama@plhut-magetan.go.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="absolute left-3.5 top-3.5 text-text-light transition-colors group-focus-within:text-primary-dark"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-dark">
                Kata Sandi
              </label>
              <div className="group relative">
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="input-field pl-11"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Lock
                  size={16}
                  aria-hidden="true"
                  className="absolute left-3.5 top-3.5 text-text-light transition-colors group-focus-within:text-primary-dark"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 disabled:opacity-60">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" aria-hidden="true" />
                  <span>Memverifikasi Akses...</span>
                </>
              ) : (
                <>
                  <KeyRound size={15} aria-hidden="true" />
                  <span>Masuk ke Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 border-t border-border pt-6 text-center">
            <Link
              to="/"
              className="group inline-flex items-center gap-1.5 text-xs text-text transition-colors hover:text-primary-ink"
            >
              <ArrowLeft
                size={14}
                aria-hidden="true"
                className="transition-transform group-hover:-translate-x-1"
              />
              <span>Kembali ke Website Publik</span>
            </Link>
          </div>

          <div className="mt-6 rounded-xl border border-border bg-theme-light p-4 text-center text-[11px] leading-relaxed text-text">
            <div className="mb-1 flex items-center justify-center gap-1.5 font-semibold text-dark">
              <ShieldCheck size={13} className="text-primary-dark" aria-hidden="true" />
              <span>Akses Khusus Terproteksi</span>
            </div>
            Hanya personel dan staf resmi yang berwenang. Segala aktivitas dicatat secara otomatis untuk
            pengamanan data.
          </div>
        </div>
      </div>
    </div>
  );
}
