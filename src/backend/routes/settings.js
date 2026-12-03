import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { writeFile } from 'fs/promises';
import { getDatabase } from '../models/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { logActivity } from '../middleware/activityLogger.js';
import { upload } from '../middleware/upload.js';
import { removeUploadedFile } from '../utils/files.js';
import { removeImageBackground } from '../utils/backgroundRemoval.js';
import { uploadsDir } from '../config/paths.js';

const router = express.Router();

// Foto profil yang boleh diunggah melalui endpoint ini.
const PROFILE_PHOTO_KEYS = ['profile_office_photo', 'site_welcome_photo'];
const UPLOADABLE_PHOTO_KEYS = new Set(PROFILE_PHOTO_KEYS);

// Termasuk foto hasil potong otomatis. Semua kunci ini tidak boleh diubah
// lewat formulir teks PUT /api/settings agar tidak saling menimpa.
const PROTECTED_PHOTO_KEYS = new Set([...PROFILE_PHOTO_KEYS, 'site_welcome_photo_cutout']);

const CUTOUT_KEY = 'site_welcome_photo_cutout';

async function saveSetting(db, key, value) {
  await db.run(
    `INSERT INTO site_settings (setting_key, setting_value, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP`,
    [key, value]
  );
}

// GET /api/settings (public — returns all key-value pairs as object)
router.get('/', async (req, res) => {
  try {
    const db = await getDatabase();
    const rows = await db.all(`SELECT setting_key, setting_value FROM site_settings`);
    const settings = {};
    for (const row of rows) {
      settings[row.setting_key] = row.setting_value;
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

// PUT /api/settings (admin only — accepts { key: value } object)
router.put('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const db = await getDatabase();
    const updates = req.body;
    if (typeof updates !== 'object' || Array.isArray(updates)) {
      return res.status(400).json({ error: 'Body harus berupa objek key-value.' });
    }
    for (const [key, value] of Object.entries(updates)) {
      // Foto hanya boleh berubah lewat endpoint upload/hapus foto. Dengan
      // begitu, formulir teks yang sudah usang (mis. dibuka di tab lain) tidak
      // dapat mengembalikan foto lama dan membuat Beranda & Profil berbeda.
      if (PROTECTED_PHOTO_KEYS.has(key)) continue;
      await saveSetting(db, key, value);
    }
    await logActivity(req.user.id, req.user.name, `Memperbarui pengaturan situs`, 'settings', null, null);
    res.json({ message: 'Pengaturan berhasil disimpan.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

// POST /api/settings/photo (admin only — upload foto kantor / foto pimpinan)
router.post('/photo', authenticateToken, requireAdmin, upload.single('photo'), async (req, res) => {
  const key = req.body.key;

  if (!UPLOADABLE_PHOTO_KEYS.has(key)) {
    if (req.file) await removeUploadedFile(req.file.filename);
    return res.status(400).json({ error: 'Jenis foto tidak valid.' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Berkas foto wajib dipilih.' });
  }

  let cutoutFilename = null;

  try {
    const db = await getDatabase();
    const existing = await db.get(`SELECT setting_value FROM site_settings WHERE setting_key = ?`, [key]);
    const publicPath = `/uploads/${req.file.filename}`;

    let cutoutPath = '';
    let backgroundRemoved = false;
    let warning = '';

    // Hanya foto kepala kantor yang diproses otomatis. Admin tetap dapat
    // mematikan opsi ini lewat parameter remove_bg=0.
    const shouldRemoveBackground = key === 'site_welcome_photo' && req.body.remove_bg !== '0';
    if (shouldRemoveBackground) {
      try {
        const result = await removeImageBackground(req.file.path);
        if (result.ok) {
          cutoutFilename = `${Date.now()}-${crypto.randomBytes(16).toString('hex')}-cutout.png`;
          await writeFile(path.join(uploadsDir, cutoutFilename), result.buffer);
          cutoutPath = `/uploads/${cutoutFilename}`;
          backgroundRemoved = true;
        } else if (result.reason === 'sudah-transparan') {
          // Foto sudah berupa PNG transparan; pakai langsung sebagai versi beranda.
          cutoutPath = publicPath;
          backgroundRemoved = true;
        } else {
          warning = 'Latar foto tidak dapat dipisahkan otomatis. Foto asli dipakai; unggah PNG transparan untuk hasil terbaik.';
        }
      } catch (err) {
        console.error('Gagal menghapus background foto:', err.message);
        warning = 'Penghapusan latar otomatis gagal. Foto asli tetap disimpan.';
      }
    }

    await saveSetting(db, key, publicPath);

    let previousCutout = '';
    if (key === 'site_welcome_photo') {
      const existingCutout = await db.get(
        `SELECT setting_value FROM site_settings WHERE setting_key = ?`,
        [CUTOUT_KEY]
      );
      previousCutout = existingCutout?.setting_value || '';
      await saveSetting(db, CUTOUT_KEY, cutoutPath);
    }

    // Hapus berkas lama agar tidak menumpuk di folder uploads.
    if (existing?.setting_value) await removeUploadedFile(existing.setting_value);
    if (previousCutout) await removeUploadedFile(previousCutout);

    await logActivity(req.user.id, req.user.name, `Memperbarui foto profil: ${key}`, 'settings', null, key);
    res.status(201).json({
      message: backgroundRemoved
        ? 'Foto berhasil diunggah dan latar berhasil dihapus.'
        : 'Foto berhasil diunggah.',
      key,
      url: publicPath,
      cutoutUrl: cutoutPath,
      backgroundRemoved,
      warning,
    });
  } catch (err) {
    if (req.file) await removeUploadedFile(req.file.filename);
    if (cutoutFilename) await removeUploadedFile(`/uploads/${cutoutFilename}`);
    console.error(err);
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

// DELETE /api/settings/photo/:key (admin only — hapus foto profil)
router.delete('/photo/:key', authenticateToken, requireAdmin, async (req, res) => {
  const key = req.params.key;
  if (!UPLOADABLE_PHOTO_KEYS.has(key)) {
    return res.status(400).json({ error: 'Jenis foto tidak valid.' });
  }

  try {
    const db = await getDatabase();
    const existing = await db.get(`SELECT setting_value FROM site_settings WHERE setting_key = ?`, [key]);

    await saveSetting(db, key, '');

    let previousCutout = '';
    if (key === 'site_welcome_photo') {
      const existingCutout = await db.get(
        `SELECT setting_value FROM site_settings WHERE setting_key = ?`,
        [CUTOUT_KEY]
      );
      previousCutout = existingCutout?.setting_value || '';
      await saveSetting(db, CUTOUT_KEY, '');
    }

    if (existing?.setting_value) await removeUploadedFile(existing.setting_value);
    if (previousCutout) await removeUploadedFile(previousCutout);

    await logActivity(req.user.id, req.user.name, `Menghapus foto profil: ${key}`, 'settings', null, key);
    res.json({ message: 'Foto berhasil dihapus.', key });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

export default router;
