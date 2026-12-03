import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { heroSlidesAPI } from '../../services/api';
import { useFilePreview } from '../../hooks/useFilePreview';
import { LoadingSpinner, FormGroup, Modal, ConfirmModal } from '../../components/ui/index';
import { ImageIcon, ImagePlus, Plus, Edit3, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  alt_text: '',
  sort_order: '',
  status: 'active',
};

// Menampilkan pesan dari API bila tersedia; jika tidak, sertakan status HTTP
// atau petunjuk koneksi supaya kegagalan tidak tertutup pesan generik.
function getErrorMessage(err, fallback) {
  const data = err?.response?.data;
  if (data?.errors?.[0]?.msg) return data.errors[0].msg;
  if (typeof data?.error === 'string' && data.error) return data.error;
  if (err?.response?.status) return `${fallback} (HTTP ${err.response.status}).`;
  return 'Tidak dapat terhubung ke server. Pastikan backend sedang berjalan, lalu muat ulang halaman.';
}

export default function HeroSlidePage() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const imagePreview = useFilePreview(imageFile);

  useEffect(() => {
    document.title = 'Slider Beranda - Kementerian Haji dan Umrah';
    fetchSlides();
  }, []);

  const fetchSlides = () => {
    setLoading(true);
    heroSlidesAPI.getAll({ status: 'all' })
      .then((res) => setSlides(res.data || []))
      .catch((err) => {
        console.error(err);
        toast.error(getErrorMessage(err, 'Gagal mengambil data foto slider'));
      })
      .finally(() => setLoading(false));
  };

  const openAddForm = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setImageFile(null);
    setFormOpen(true);
  };

  const openEditForm = (slide) => {
    setEditing(slide);
    setForm({
      alt_text: slide.alt_text || '',
      sort_order: String(slide.sort_order ?? 0),
      status: slide.status || 'active',
    });
    setImageFile(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing && !imageFile) {
      toast.error('Pilih foto slide yang ingin diunggah.');
      return;
    }

    setSaving(true);
    const data = new FormData();
    data.append('alt_text', form.alt_text || '');
    if (form.sort_order !== '') data.append('sort_order', String(form.sort_order));
    data.append('status', form.status || 'active');
    if (imageFile) data.append('image', imageFile);

    try {
      if (editing) {
        await heroSlidesAPI.update(editing.id, data);
        toast.success('Foto slider berhasil diperbarui.');
      } else {
        await heroSlidesAPI.create(data);
        toast.success('Foto slider berhasil ditambahkan.');
      }
      closeForm();
      fetchSlides();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menyimpan foto slider'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await heroSlidesAPI.delete(deleteId);
      toast.success('Foto slider berhasil dihapus.');
      setDeleteId(null);
      fetchSlides();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menghapus foto slider'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-dark">Foto Slider Beranda</h1>
          <p className="text-xs text-text">
            Kelola foto latar yang tampil bergantian pada bagian hero halaman beranda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/" target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs py-2.5 px-4 inline-flex items-center justify-center gap-1.5">
            Lihat Beranda <ExternalLink size={14} />
          </Link>
          <button type="button" onClick={openAddForm} className="btn-primary text-xs py-2.5 px-4 inline-flex items-center justify-center gap-1.5">
            <Plus size={15} /> Tambah Foto Slide
          </button>
        </div>
      </div>

      <div className="card p-6 md:p-8">
        <div className="flex items-center gap-2 pb-4 border-b border-border">
          <ImageIcon size={18} className="text-primary-dark" />
          <div>
            <h2 className="font-bold text-sm text-dark">Daftar Slide</h2>
            <p className="text-[11px] text-text">
              Slide aktif tampil otomatis setiap ±6 detik. Semua foto dipotong otomatis ke rasio 16:5 (1920×600 px).
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Memuat foto slider..." size="sm" />
        ) : slides.length === 0 ? (
          <div className="py-12 text-center text-text">
            <ImagePlus size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium text-text">Belum ada foto slider</p>
            <p className="text-xs mt-1 mb-4">
              Tanpa foto, beranda memakai latar pola dekoratif bawaan.
            </p>
            <button type="button" onClick={openAddForm} className="btn-primary text-xs py-2.5 px-5 inline-flex items-center gap-1.5">
              <Plus size={15} /> Tambah Foto Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
            {slides.map((slide) => (
              <div key={slide.id} className="rounded-xl border border-border overflow-hidden bg-white flex flex-col">
                <div className="relative aspect-[16/5] bg-theme-light">
                  <img
                    src={slide.image}
                    alt={slide.alt_text || 'Foto slider beranda'}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className={`absolute top-2 left-2 badge text-[10px] ${slide.status === 'active' ? 'badge-success' : 'badge-gray'}`}>
                    {slide.status === 'active' ? (
                      <><Eye size={11} className="mr-1" /> Aktif</>
                    ) : (
                      <><EyeOff size={11} className="mr-1" /> Nonaktif</>
                    )}
                  </span>
                  <span className="absolute top-2 right-2 px-2 py-1 rounded-lg text-[10px] font-bold text-white" style={{ background: 'rgba(0,0,0,0.65)' }}>
                    Urutan {slide.sort_order ?? 0}
                  </span>
                </div>

                <div className="p-3 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-text truncate" title={slide.alt_text || ''}>
                    {slide.alt_text || 'Tanpa teks alternatif'}
                  </p>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(slide)}
                      className="p-1.5 rounded-lg hover:bg-theme-light text-text transition-colors"
                      title="Edit" aria-label="Edit foto slide"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(slide.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                      title="Hapus" aria-label="Hapus foto slide"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit Foto Slide' : 'Tambah Foto Slide'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="w-full aspect-[16/5] overflow-hidden rounded-xl border border-border bg-theme-light">
            {(imagePreview || editing?.image) ? (
              <img
                src={imagePreview || editing.image}
                alt="Pratinjau foto slide"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-center text-text-light">
                <div className="px-4">
                  <ImagePlus size={36} className="mx-auto mb-2 opacity-50" />
                  <p className="text-xs">Pratinjau foto slide 16:5</p>
                </div>
              </div>
            )}
          </div>

          <FormGroup
            label={editing ? 'Ganti Foto Slide' : 'Foto Slide'}
            required={!editing}
            hint="JPG, PNG, WEBP, atau GIF. Maksimal 5 MB. Foto otomatis dipotong ke 16:5 (1920×600 px); area terpenting dipertahankan."
          >
            <input
              type="file"
              accept="image/*"
              className="input-field text-xs"
              onChange={(e) => setImageFile(e.target.files[0] || null)}
            />
          </FormGroup>

          <FormGroup label="Teks Alternatif Foto" hint="Deskripsi singkat foto untuk pembaca layar dan mesin pencari.">
            <input
              type="text"
              maxLength={200}
              className="input-field text-xs"
              placeholder="Contoh: Gedung Kementerian Haji dan Umrah Kabupaten Magetan"
              value={form.alt_text}
              onChange={(e) => setForm({ ...form, alt_text: e.target.value })}
            />
          </FormGroup>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup
              label="Urutan Tampil"
              hint={editing ? 'Angka kecil tampil lebih dulu.' : 'Kosongkan agar otomatis diletakkan di urutan terakhir.'}
            >
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              />
            </FormGroup>

            <FormGroup label="Status">
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="active">Aktif (tampil di beranda)</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </FormGroup>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={closeForm} className="btn-secondary text-xs py-2 px-4">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-primary text-xs py-2 px-5">
              {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Foto'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteId}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
        title="Hapus Foto Slide?"
        message="Foto akan dihapus permanen dari slider beranda beserta berkasnya. Tindakan ini tidak dapat dibatalkan."
        confirmText={deleting ? 'Menghapus...' : 'Ya, Hapus'}
      />
    </div>
  );
}
