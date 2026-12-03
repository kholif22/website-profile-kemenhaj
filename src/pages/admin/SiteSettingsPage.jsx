import React, { useState, useEffect } from 'react';
import { settingsAPI } from '../../services/api';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { LoadingSpinner, FormGroup, Modal } from '../../components/ui/index';
import { Settings, Save, Building, Phone, MessageSquare, Share2, UserRound, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SiteSettingsPage() {
  const { settings: globalSettings, setSettings: updateGlobalSettings } = useSiteSettings();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [leaderPhotoFile, setLeaderPhotoFile] = useState(null);
  const [leaderPhotoPreview, setLeaderPhotoPreview] = useState(null);
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  const [confirmDeletePhoto, setConfirmDeletePhoto] = useState(false);

  useEffect(() => {
    document.title = 'Pengaturan Website - Kementerian Haji dan Umrah';
    fetchSettings();
  }, []);

  useEffect(() => {
    if (!leaderPhotoFile) {
      setLeaderPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(leaderPhotoFile);
    setLeaderPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [leaderPhotoFile]);

  const fetchSettings = () => {
    setLoading(true);
    settingsAPI.getAll()
      .then((res) => {
        setFormData(res.data);
      })
      .catch((err) => {
        console.error(err);
        toast.error('Gagal mengambil pengaturan website.');
      })
      .finally(() => setLoading(false));
  };

  const handleChange = (key, val) => {
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const nextData = { ...formData };
      let photoWarning = '';
      if (leaderPhotoFile) {
        const res = await settingsAPI.uploadPhoto('site_welcome_photo', leaderPhotoFile, {
          removeBg: autoRemoveBg,
        });
        nextData.site_welcome_photo = res.data.url;
        nextData.site_welcome_photo_cutout = res.data.cutoutUrl || '';
        photoWarning = res.data.warning || '';
        setLeaderPhotoFile(null);
      }
      await settingsAPI.update(nextData);
      setFormData(nextData);
      updateGlobalSettings((prev) => ({ ...prev, ...nextData }));
      if (photoWarning) {
        toast(photoWarning, { icon: '⚠️', duration: 6000 });
      }
      toast.success('Pengaturan website berhasil disimpan dan diperbarui.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLeaderPhoto = async () => {
    setDeletingPhoto(true);
    try {
      await settingsAPI.deletePhoto('site_welcome_photo');
      setFormData((prev) => ({ ...prev, site_welcome_photo: '', site_welcome_photo_cutout: '' }));
      updateGlobalSettings((prev) => ({ ...prev, site_welcome_photo: '', site_welcome_photo_cutout: '' }));
      setLeaderPhotoFile(null);
      setConfirmDeletePhoto(false);
      toast.success('Foto kepala kantor berhasil dihapus.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menghapus foto.');
    } finally {
      setDeletingPhoto(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Memuat konfigurasi website..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-dark">Pengaturan Umum Website</h1>
          <p className="text-xs text-text">Konfigurasi identitas kantor, kontak resmi, dan teks beranda</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identitas Instansi */}
        <div className="card p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <Building size={18} className="text-primary-dark" />
            <h2 className="font-bold text-sm text-dark">Identitas & Nomenklatur Instansi</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup label="Nama Lengkap Instansi">
              <input
                type="text"
                className="input-field"
                value={formData.site_name || ''}
                onChange={(e) => handleChange('site_name', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="Nama Singkat / Brand">
              <input
                type="text"
                className="input-field"
                value={formData.site_short_name || ''}
                onChange={(e) => handleChange('site_short_name', e.target.value)}
              />
            </FormGroup>
          </div>

          <FormGroup label="Deskripsi Profil Instansi Singkat">
            <textarea
              rows={2}
              className="input-field text-xs"
              value={formData.site_description || ''}
              onChange={(e) => handleChange('site_description', e.target.value)}
            />
          </FormGroup>
        </div>

        {/* Sambutan Pimpinan */}
        <div className="card p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-primary-dark" />
              <h2 className="font-bold text-sm text-dark">Sambutan Kepala Kantor</h2>
            </div>
            <span className="text-[11px] text-text bg-theme-light px-2.5 py-1 rounded-full border border-border">
              Tersinkron dengan Profil Instansi & Beranda
            </span>
          </div>

          {/* Area Foto Pimpinan */}
          <div className="p-4 rounded-2xl bg-theme-light border border-border/80">
            <label className="block text-xs font-bold text-dark mb-2">
              Foto Resmi Kepala Kantor
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div
                className="w-28 h-36 rounded-xl border-2 border-border overflow-hidden shadow-sm flex items-center justify-center flex-shrink-0 relative"
                style={{
                  backgroundColor: '#ffffff',
                  backgroundImage:
                    'conic-gradient(#f3f0e6 25%, transparent 0 50%, #f3f0e6 0 75%, transparent 0)',
                  backgroundSize: '16px 16px',
                }}
              >
                {(leaderPhotoPreview || formData.site_welcome_photo_cutout || formData.site_welcome_photo) ? (
                  <img
                    src={leaderPhotoPreview || formData.site_welcome_photo_cutout || formData.site_welcome_photo}
                    alt="Foto Kepala Kantor"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-2">
                    <UserRound size={36} className="text-text-light mx-auto mb-1" />
                    <span className="text-[10px] text-text-light block">Belum ada foto</span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <p className="text-xs text-text leading-relaxed">
                  Unggah foto resmi Kepala Kantor dalam format JPG, PNG, WEBP, atau GIF (maks. 5 MB).
                  Latar foto akan <strong>dihapus otomatis di server</strong> sehingga tampil menyatu
                  dengan halaman beranda. Foto asli tetap disimpan untuk halaman Profil.
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  <label className="btn-secondary text-xs py-2 px-3.5 cursor-pointer inline-flex items-center gap-1.5">
                    <Upload size={14} /> {formData.site_welcome_photo ? 'Ganti Foto' : 'Pilih Foto'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setLeaderPhotoFile(e.target.files[0] || null)}
                    />
                  </label>

                  {leaderPhotoFile && (
                    <button
                      type="button"
                      onClick={() => setLeaderPhotoFile(null)}
                      className="text-xs text-text hover:text-dark py-1 px-2"
                    >
                      Batal pilihan
                    </button>
                  )}

                  {formData.site_welcome_photo && !leaderPhotoFile && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeletePhoto(true)}
                      className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 py-1.5 px-2.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={13} /> Hapus Foto
                    </button>
                  )}
                </div>

                <label className="inline-flex items-center justify-center sm:justify-start gap-2 text-xs text-text cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={autoRemoveBg}
                    onChange={(e) => setAutoRemoveBg(e.target.checked)}
                    className="h-4 w-4 rounded border-border accent-[var(--color-gold-dark)]"
                  />
                  Hapus background otomatis saat foto diunggah
                </label>

                {leaderPhotoFile && (
                  <p className="text-[11px] text-amber-600 font-medium">
                    Foto baru dipilih: {leaderPhotoFile.name} (klik 'Simpan Semua Pengaturan' untuk menerapkan)
                  </p>
                )}

                {!leaderPhotoFile && formData.site_welcome_photo && !formData.site_welcome_photo_cutout && (
                  <p className="text-[11px] text-text">
                    Foto ini belum memiliki versi transparan. Unggah ulang dengan opsi hapus background
                    untuk mendapatkan hasil terbaik di beranda.
                  </p>
                )}
                {!leaderPhotoFile && formData.site_welcome_photo_cutout && (
                  <p className="text-[11px] text-emerald-600 font-medium">
                    Versi transparan sudah tersedia dan dipakai di beranda.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup label="Nama Pejabat Pimpinan" hint="Gunakan placeholder bila data pejabat belum terverifikasi">
              <input
                type="text"
                className="input-field"
                value={formData.site_welcome_name || ''}
                onChange={(e) => handleChange('site_welcome_name', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="Jabatan Resmi">
              <input
                type="text"
                className="input-field"
                value={formData.site_welcome_title || ''}
                onChange={(e) => handleChange('site_welcome_title', e.target.value)}
              />
            </FormGroup>
          </div>

          <FormGroup label="Pesan Sambutan">
            <textarea
              rows={4}
              className="input-field text-xs leading-relaxed"
              value={formData.site_welcome_text || ''}
              onChange={(e) => handleChange('site_welcome_text', e.target.value)}
            />
          </FormGroup>
        </div>

        {/* Kontak & Jam Operasional */}
        <div className="card p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <Phone size={18} className="text-primary-dark" />
            <h2 className="font-bold text-sm text-dark">Kontak & Jam Kerja Pelayanan</h2>
          </div>

          <FormGroup label="Alamat Kantor Resmi">
            <input
              type="text"
              className="input-field"
              value={formData.site_address || ''}
              onChange={(e) => handleChange('site_address', e.target.value)}
            />
          </FormGroup>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormGroup label="Telepon / WhatsApp">
              <input
                type="text"
                className="input-field"
                value={formData.site_phone || ''}
                onChange={(e) => handleChange('site_phone', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="Email Resmi">
              <input
                type="email"
                className="input-field"
                value={formData.site_email || ''}
                onChange={(e) => handleChange('site_email', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="Jam Pelayanan">
              <input
                type="text"
                className="input-field"
                value={formData.site_hours || ''}
                onChange={(e) => handleChange('site_hours', e.target.value)}
              />
            </FormGroup>
          </div>
        </div>

        {/* Media Sosial & Footer */}
        <div className="card p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <Share2 size={18} className="text-primary-dark" />
            <h2 className="font-bold text-sm text-dark">Tautan Media Sosial & Teks Footer</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup label="URL Facebook">
              <input
                type="url"
                className="input-field text-xs"
                placeholder="https://facebook.com/..."
                value={formData.site_facebook || ''}
                onChange={(e) => handleChange('site_facebook', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="URL Instagram">
              <input
                type="url"
                className="input-field text-xs"
                placeholder="https://instagram.com/..."
                value={formData.site_instagram || ''}
                onChange={(e) => handleChange('site_instagram', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="URL YouTube">
              <input
                type="url"
                className="input-field text-xs"
                placeholder="https://youtube.com/..."
                value={formData.site_youtube || ''}
                onChange={(e) => handleChange('site_youtube', e.target.value)}
              />
            </FormGroup>

            <FormGroup label="URL Twitter / X">
              <input
                type="url"
                className="input-field text-xs"
                placeholder="https://twitter.com/..."
                value={formData.site_twitter || ''}
                onChange={(e) => handleChange('site_twitter', e.target.value)}
              />
            </FormGroup>
          </div>

          <FormGroup label="Teks Hak Cipta Footer">
            <input
              type="text"
              className="input-field text-xs"
              value={formData.site_footer_text || ''}
              onChange={(e) => handleChange('site_footer_text', e.target.value)}
            />
          </FormGroup>
        </div>

        {/* Tombol Simpan */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary py-3 px-8 text-xs font-bold flex items-center gap-2"
          >
            <Save size={16} /> {saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
          </button>
        </div>
      </form>

      {/* Modal Konfirmasi Hapus Foto Kepala Kantor */}
      <Modal
        isOpen={confirmDeletePhoto}
        onClose={() => setConfirmDeletePhoto(false)}
        title="Hapus Foto Kepala Kantor?"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-text leading-relaxed">
            Apakah Anda yakin ingin menghapus foto Kepala Kantor? Foto akan dihapus dari <strong>Sambutan Beranda</strong> dan <strong>Profil Instansi</strong>.
          </p>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => setConfirmDeletePhoto(false)}
              className="btn-secondary text-xs py-2 px-3"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deletingPhoto}
              onClick={handleDeleteLeaderPhoto}
              className="btn-danger text-xs py-2 px-4"
            >
              {deletingPhoto ? 'Menghapus...' : 'Ya, Hapus Foto'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
