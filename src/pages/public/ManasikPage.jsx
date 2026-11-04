import React, { useState, useEffect } from 'react';
import { agendasAPI } from '../../services/api';
import { useSEO } from '../../hooks/useSEO';
import { PageHeader, SectionHeader, LoadingSpinner, EmptyState, Modal, Badge } from '../../components/ui/index';
import { formatDate, agendaStatusLabel, agendaStatusClass } from '../../utils/helpers';
import { Calendar, Clock, MapPin, BookOpen, Search, Filter, Info } from 'lucide-react';

export default function ManasikPage() {
  useSEO({
    title: 'Informasi & Jadwal Manasik',
    description: 'Jadwal bimbingan manasik haji tingkat kabupaten dan kecamatan di Kabupaten Magetan.',
    url: '/manasik',
  });
  const [agendas, setAgendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAgenda, setSelectedAgenda] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    fetchAgendas();
  }, []);

  const fetchAgendas = (status = statusFilter) => {
    setLoading(true);
    const params = status === 'all' ? {} : { status };
    agendasAPI.getAll(params)
      .then((res) => setAgendas(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    fetchAgendas(status);
  };

  return (
    <div className="pb-20">
      <PageHeader
        title="Informasi & Jadwal Manasik"
        subtitle="Jadwal pembinaan, simulasi, dan tata cara pelaksanaan ibadah haji Kabupaten Magetan"
        breadcrumbs={['Beranda', 'Layanan', 'Informasi Manasik']}
      />

      <div className="container mx-auto px-4 mt-12 max-w-5xl">
        {/* Info Box */}
        <div className="card p-6 md:p-8 mb-10 border-l-4" style={{ borderLeftColor: 'var(--color-gold)' }}>
          <h2 className="text-lg font-bold text-dark mb-2 flex items-center gap-2">
            <BookOpen size={20} className="text-primary-dark" /> Mengenai Manasik Haji
          </h2>
          <p className="text-xs md:text-sm text-text leading-relaxed">
            Bimbingan manasik haji diselenggarakan secara bertahap baik di tingkat Kantor Urusan Agama (KUA) Kecamatan maupun di tingkat Kabupaten oleh Kantor Kementerian Haji dan Umrah Kabupaten Magetan. Calon jemaah diharapkan mengikuti seluruh sesi bimbingan agar memahami rukun, wajib, dan sunnah haji serta kesiapan fisik dan mental.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-border">
          <div className="flex items-center gap-2 text-sm font-semibold text-dark">
            <Filter size={18} className="text-primary-dark" /> Filter Status:
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Semua Agenda' },
              { id: 'upcoming', label: 'Akan Datang' },
              { id: 'ongoing', label: 'Sedang Berlangsung' },
              { id: 'completed', label: 'Selesai' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleFilterChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === tab.id
                    ? 'bg-primary text-dark shadow-[0_2px_8px_rgba(255,207,0,0.35)]'
                    : 'border border-border bg-white text-text hover:bg-theme-light hover:text-primary-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Agendas List */}
        {loading ? (
          <LoadingSpinner text="Memuat jadwal manasik..." />
        ) : agendas.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Tidak ada agenda yang ditemukan"
            description="Belum ada jadwal manasik untuk filter yang dipilih."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {agendas.map((item) => (
              <div key={item.id} className="flex flex-col justify-between rounded-2xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`badge ${agendaStatusClass[item.status]} text-xs`}>
                      {agendaStatusLabel[item.status]}
                    </span>
                    <span className="text-xs font-medium text-text">
                      {formatDate(item.event_date)}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-dark mb-2 leading-snug">
                    {item.title}
                  </h3>

                  <div className="space-y-1.5 mb-4 text-xs text-text">
                    {item.start_time && (
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-primary-dark" />
                        <span>{item.start_time}{item.end_time ? ` - ${item.end_time}` : ''} WIB</span>
                      </div>
                    )}
                    {item.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-primary-dark" />
                        <span>{item.location}</span>
                      </div>
                    )}
                  </div>

                  {item.description && (
                    <p className="text-xs text-text line-clamp-3 mb-4 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between">
                  <button
                    onClick={() => setSelectedAgenda(item)}
                    className="text-xs font-semibold text-primary-ink hover:underline"
                  >
                    Lihat Detail & Petunjuk →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        <Modal
          isOpen={!!selectedAgenda}
          onClose={() => setSelectedAgenda(null)}
          title="Detail Kegiatan Manasik"
        >
          {selectedAgenda && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className={`badge ${agendaStatusClass[selectedAgenda.status]}`}>
                  {agendaStatusLabel[selectedAgenda.status]}
                </span>
                <span className="text-xs text-text">
                  {formatDate(selectedAgenda.event_date)}
                </span>
              </div>

              <h4 className="text-lg font-bold text-dark">{selectedAgenda.title}</h4>

              {selectedAgenda.image && (
                <img
                  src={selectedAgenda.image}
                  alt={selectedAgenda.title}
                  className="w-full h-48 object-cover rounded-xl"
                />
              )}

              <div className="space-y-2 rounded-xl border border-border bg-theme-light p-4 text-xs text-text">
                <div className="flex items-center gap-2">
                  <Clock size={15} className="text-primary-dark" />
                  <strong>Waktu:</strong> {selectedAgenda.start_time || '-'}{selectedAgenda.end_time ? ` - ${selectedAgenda.end_time}` : ''} WIB
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-primary-dark" />
                  <strong>Lokasi:</strong> {selectedAgenda.location || 'Ditentukan kemudian'}
                </div>
              </div>

              <div>
                <h5 className="font-semibold text-xs text-dark uppercase tracking-wider mb-1">
                  Deskripsi Kegiatan:
                </h5>
                <p className="text-xs md:text-sm text-text leading-relaxed whitespace-pre-wrap">
                  {selectedAgenda.description || 'Tidak ada deskripsi rincian.'}
                </p>
              </div>

              <div className="pt-4 border-t border-border text-right">
                <button
                  onClick={() => setSelectedAgenda(null)}
                  className="btn-primary text-xs py-2 px-4"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
}
