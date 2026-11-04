import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { LoadingSpinner, Badge } from '../../components/ui/index';
import { formatDate, formatDateTime, complaintStatusLabel, complaintStatusClass, agendaStatusLabel, agendaStatusClass } from '../../utils/helpers';
import {
  Newspaper, Megaphone, CalendarDays, MessageSquare,
  Activity, ArrowUpRight, PlusCircle, CheckCircle, Clock, AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const STATUS_COLORS = {
  baru: '#3b82f6',
  diproses: '#eab308',
  menunggu_informasi: '#f97316',
  selesai: '#22c55e',
  ditolak: '#ef4444'
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard Administrator - Kementerian Haji dan Umrah';
    fetchStats();
  }, []);

  const fetchStats = () => {
    setLoading(true);
    statsAPI.get()
      .then((res) => setStats(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  if (loading) {
    return <LoadingSpinner text="Memuat data statistik aktual..." />;
  }

  const statCards = [
    { title: 'Berita Publikasi', value: stats?.newsCount ?? 0, icon: Newspaper, link: '/admin/berita', color: '#CCA300' },
    { title: 'Pengumuman Aktif', value: stats?.announcementCount ?? 0, icon: Megaphone, link: '/admin/pengumuman', color: '#8A6A00' },
    { title: 'Agenda Mendatang', value: stats?.agendaCount ?? 0, icon: CalendarDays, link: '/admin/agenda', color: '#D4A800' },
    { title: 'Pengaduan Masuk', value: stats?.complaintTotal ?? 0, icon: MessageSquare, link: '/admin/pengaduan', color: '#3b82f6' },
    { title: 'Pengaduan Belum Tuntas', value: stats?.complaintPending ?? 0, icon: Clock, link: '/admin/pengaduan', color: '#ef4444' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner & Action Buttons */}
      <div className="relative overflow-hidden rounded-2xl border border-border-secondary bg-theme-light p-6 md:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-primary/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full border-2 border-primary/20"
        />

        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-ink">
              Selamat Datang
            </span>
            <h1 className="mt-1 text-xl font-bold text-dark md:text-2xl">{user?.name}</h1>
            <p className="mt-1 text-xs leading-relaxed text-text">
              Ringkasan data aktual sistem Kementerian Haji dan Umrah Kabupaten Magetan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/admin/berita" className="btn-primary flex items-center gap-1.5 px-3.5 py-2 text-xs">
              <PlusCircle size={15} aria-hidden="true" /> Tulis Berita
            </Link>
            <Link to="/admin/agenda" className="btn-secondary flex items-center gap-1.5 px-3.5 py-2 text-xs">
              <PlusCircle size={15} aria-hidden="true" /> Tambah Agenda
            </Link>
            <Link to="/admin/pengumuman" className="btn-secondary flex items-center gap-1.5 px-3.5 py-2 text-xs">
              <PlusCircle size={15} aria-hidden="true" /> Pengumuman
            </Link>
          </div>
        </div>
      </div>

      {/* Actual Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link key={idx} to={card.link} className="card group flex flex-col justify-between p-5 transition-transform hover:-translate-y-1">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${card.color}22`, color: card.color }}>
                  <Icon size={20} />
                </div>
                <ArrowUpRight size={16} className="text-text-light transition-colors group-hover:text-primary-ink" />
              </div>
              <div>
                <span className="block text-xs text-text">{card.title}</span>
                <span className="text-2xl font-bold text-dark">{card.value}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* News Publication Chart */}
        <div className="card p-6 lg:col-span-7">
          <h2 className="mb-1 text-base font-bold text-dark">Publikasi Berita (6 Bulan Terakhir)</h2>
          <p className="mb-6 text-xs text-text">Jumlah artikel berita yang diterbitkan per bulan</p>
          <div className="h-64 w-full">
            {stats?.monthlyNews && stats.monthlyNews.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyNews}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#CCA300" radius={[6, 6, 0, 0]} name="Berita" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-text-light">
                Belum ada data publikasi bulanan.
              </div>
            )}
          </div>
        </div>

        {/* Complaints by Status Chart */}
        <div className="card p-6 lg:col-span-5">
          <h2 className="mb-1 text-base font-bold text-dark">Status Pengaduan Masyarakat</h2>
          <p className="mb-6 text-xs text-text">Distribusi status tindak lanjut pengaduan</p>
          <div className="h-64 w-full flex items-center justify-center">
            {stats?.complaintByStatus && stats.complaintByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.complaintByStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={(entry) => `${complaintStatusLabel[entry.status] || entry.status}: ${entry.count}`}
                  >
                    {stats.complaintByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || '#9ca3af'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, complaintStatusLabel[name] || name]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-text-light">
                Belum ada pengaduan tercatat.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recents Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pengaduan Terbaru */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-dark">
              <MessageSquare size={16} className="text-primary-dark" aria-hidden="true" /> Pengaduan Terbaru Masuk
            </h3>
            <Link to="/admin/pengaduan" className="text-xs font-semibold text-primary-ink hover:underline">
              Semua →
            </Link>
          </div>

          {stats?.recentComplaints && stats.recentComplaints.length > 0 ? (
            <div className="space-y-3">
              {stats.recentComplaints.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-border bg-theme-light p-3 text-xs">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-mono font-semibold text-dark">{c.reference_number}</span>
                      <span className={`badge ${complaintStatusClass[c.status]} text-[10px]`}>
                        {complaintStatusLabel[c.status]}
                      </span>
                    </div>
                    <p className="max-w-xs truncate text-text">{c.subject}</p>
                    <span className="text-[10px] text-text-light">{c.reporter_name} • {formatDate(c.created_at)}</span>
                  </div>
                  <Link to="/admin/pengaduan" className="btn-primary px-2.5 py-1 text-[10px]">
                    Tindak Lanjut
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-xs text-text-light">Belum ada pengaduan masuk.</p>
          )}
        </div>

        {/* Agenda Terdekat & Aktivitas */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-dark">
              <CalendarDays size={16} className="text-primary-dark" aria-hidden="true" /> Agenda Manasik Terdekat
            </h3>
            <Link to="/admin/agenda" className="text-xs font-semibold text-primary-ink hover:underline">
              Semua →
            </Link>
          </div>

          {stats?.upcomingAgendas && stats.upcomingAgendas.length > 0 ? (
            <div className="space-y-3">
              {stats.upcomingAgendas.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-border bg-theme-light p-3 text-xs">
                  <div>
                    <strong className="block font-semibold text-dark">{a.title}</strong>
                    <div className="mt-0.5 text-[11px] text-text">
                      📅 {formatDate(a.event_date)} {a.start_time ? `• ⏰ ${a.start_time} WIB` : ''}
                    </div>
                    {a.location && <span className="text-[11px] text-text-light">📍 {a.location}</span>}
                  </div>
                  <span className={`badge ${agendaStatusClass[a.status]} text-[10px]`}>
                    {agendaStatusLabel[a.status]}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-xs text-text-light">Belum ada agenda mendatang.</p>
          )}
        </div>
      </div>

      {/* Activity Logs Strip */}
      <div className="card p-6">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-dark">
          <Activity size={16} className="text-primary-dark" aria-hidden="true" /> Riwayat Aktivitas Petugas Terbaru
        </h3>
        {stats?.recentActivity && stats.recentActivity.length > 0 ? (
          <div className="divide-y divide-border text-xs">
            {stats.recentActivity.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-semibold text-dark">{log.user_name || 'Petugas'}</span>
                  <span className="ml-2 text-text">{log.action}</span>
                </div>
                <span className="text-[11px] text-text-light">{formatDateTime(log.created_at)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-2 text-xs text-text-light">Belum ada riwayat aktivitas tercatat.</p>
        )}
      </div>
    </div>
  );
}
