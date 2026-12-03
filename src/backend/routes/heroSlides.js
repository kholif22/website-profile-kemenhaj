import express from 'express';
import { body, validationResult } from 'express-validator';
import { getDatabase } from '../models/database.js';
import { authenticateToken, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { logActivity } from '../middleware/activityLogger.js';
import { removeUploadedFile } from '../utils/files.js';
import {
  processHeroSlideUpload,
  HERO_SLIDE_WIDTH,
  HERO_SLIDE_HEIGHT,
  HERO_SLIDE_RATIO_LABEL,
} from '../utils/heroSlideImage.js';

const router = express.Router();

const validations = [
  body('alt_text').optional({ checkFalsy: true }).trim().isLength({ max: 200 })
    .withMessage('Teks alternatif maksimal 200 karakter.'),
  body('sort_order').optional({ checkFalsy: true }).isInt({ min: 0 })
    .withMessage('Urutan harus berupa angka bulat minimal 0.'),
  body('status').optional().isIn(['active', 'inactive'])
    .withMessage('Status tidak valid.'),
];

// GET /api/hero-slides — publik hanya menerima slide aktif. Admin dapat memakai
// ?status=all untuk melihat seluruh data (termasuk yang nonaktif).
router.get('/', optionalAuth, async (req, res) => {
  try {
    const db = await getDatabase();
    const { status } = req.query;
    let query = `SELECT * FROM hero_slides`;
    const params = [];

    if (req.user) {
      if (status && ['active', 'inactive'].includes(status)) {
        query += ` WHERE status = ?`;
        params.push(status);
      } else if (status !== 'all') {
        query += ` WHERE status = 'active'`;
      }
    } else {
      query += ` WHERE status = 'active'`;
    }

    query += ` ORDER BY sort_order ASC, id ASC`;
    const data = await db.all(query, params);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

// POST /api/hero-slides (admin only)
router.post('/', authenticateToken, requireAdmin, upload.single('image'), validations, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) await removeUploadedFile(req.file.filename);
    return res.status(400).json({ errors: errors.array() });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Berkas foto slide wajib dipilih.' });
  }

  let processed = null;

  try {
    const db = await getDatabase();
    const { alt_text, status = 'active' } = req.body;
    processed = await processHeroSlideUpload(req.file);
    const image = processed.image;

    // Bila urutan dikosongkan, letakkan slide baru di posisi terakhir.
    let order;
    if (req.body.sort_order === undefined || req.body.sort_order === '') {
      const row = await db.get(`SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM hero_slides`);
      order = row?.next ?? 0;
    } else {
      order = parseInt(req.body.sort_order, 10) || 0;
    }

    const result = await db.run(
      `INSERT INTO hero_slides (image, alt_text, sort_order, status) VALUES (?, ?, ?, ?)`,
      [image, alt_text || '', order, status]
    );

    await logActivity(req.user.id, req.user.name, `Menambahkan foto slider beranda`, 'hero_slide', result.lastID, image);
    res.status(201).json({
      id: result.lastID,
      image,
      width: processed.width,
      height: processed.height,
      ratio: HERO_SLIDE_RATIO_LABEL,
      message: `Foto slide berhasil ditambahkan dan dipotong otomatis ke ${HERO_SLIDE_WIDTH}×${HERO_SLIDE_HEIGHT} px.`,
    });
  } catch (err) {
    if (processed?.filename) await removeUploadedFile(processed.filename);
    else if (req.file) await removeUploadedFile(req.file.filename);
    console.error(err);
    res.status(500).json({ error: 'Gagal memproses foto slide. Pastikan file gambar tidak rusak.' });
  }
});

// PUT /api/hero-slides/:id (admin only) — foto baru bersifat opsional.
router.put('/:id', authenticateToken, requireAdmin, upload.single('image'), validations, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) await removeUploadedFile(req.file.filename);
    return res.status(400).json({ errors: errors.array() });
  }

  let processed = null;

  try {
    const db = await getDatabase();
    const existing = await db.get(`SELECT * FROM hero_slides WHERE id = ?`, [req.params.id]);
    if (!existing) {
      if (req.file) await removeUploadedFile(req.file.filename);
      return res.status(404).json({ error: 'Foto slide tidak ditemukan.' });
    }

    const { alt_text, status } = req.body;
    if (req.file) processed = await processHeroSlideUpload(req.file);

    const image = processed ? processed.image : existing.image;
    const order = req.body.sort_order === undefined || req.body.sort_order === ''
      ? existing.sort_order
      : parseInt(req.body.sort_order, 10) || 0;
    const finalStatus = status || existing.status;
    const finalAlt = alt_text === undefined ? existing.alt_text : (alt_text || '');

    await db.run(
      `UPDATE hero_slides SET image=?, alt_text=?, sort_order=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [image, finalAlt, order, finalStatus, req.params.id]
    );

    // Hapus berkas lama hanya setelah data baru tersimpan.
    if (processed && existing.image) await removeUploadedFile(existing.image);

    await logActivity(req.user.id, req.user.name, `Memperbarui foto slider beranda`, 'hero_slide', req.params.id, image);
    res.json({
      message: processed
        ? `Foto slide berhasil diperbarui dan dipotong otomatis ke ${HERO_SLIDE_WIDTH}×${HERO_SLIDE_HEIGHT} px.`
        : 'Foto slide berhasil diperbarui.',
      image,
      width: processed?.width,
      height: processed?.height,
      ratio: HERO_SLIDE_RATIO_LABEL,
    });
  } catch (err) {
    if (processed?.filename) await removeUploadedFile(processed.filename);
    else if (req.file) await removeUploadedFile(req.file.filename);
    console.error(err);
    res.status(500).json({ error: 'Gagal memproses foto slide. Pastikan file gambar tidak rusak.' });
  }
});

// DELETE /api/hero-slides/:id (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const db = await getDatabase();
    const item = await db.get(`SELECT image FROM hero_slides WHERE id = ?`, [req.params.id]);
    if (!item) return res.status(404).json({ error: 'Foto slide tidak ditemukan.' });

    await db.run(`DELETE FROM hero_slides WHERE id = ?`, [req.params.id]);
    if (item.image) await removeUploadedFile(item.image);

    await logActivity(req.user.id, req.user.name, `Menghapus foto slider beranda`, 'hero_slide', req.params.id, item.image);
    res.json({ message: 'Foto slide berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

export default router;
