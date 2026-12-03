import express from 'express';
import { body, validationResult } from 'express-validator';
import { getDatabase } from '../models/database.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { logActivity } from '../middleware/activityLogger.js';
import { removeUploadedFile } from '../utils/files.js';

const router = express.Router();

// GET /api/announcements (public - active only)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const db = await getDatabase();
    const { all, home } = req.query;
    if (all === 'true' && !req.user) return res.status(403).json({ error: 'Akses ditolak.' });
    let query = `SELECT * FROM announcements`;
    const params = [];
    if (all !== 'true') {
      query += ` WHERE status = 'active'
        AND (start_date IS NULL OR start_date <= date('now'))
        AND (end_date IS NULL OR end_date >= date('now'))`;
      if (home === 'true') query += ` AND show_on_home = 1`;
    }
    query += ` ORDER BY priority DESC, created_at DESC`;
    const data = await db.all(query, params);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

// POST /api/announcements (admin)
router.post('/', authenticateToken, upload.single('image'),
  [body('title').trim().notEmpty(), body('content').trim().notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) await removeUploadedFile(req.file.filename);
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const db = await getDatabase();
      const { title, content, priority = 1, start_date, end_date, status = 'active', show_on_home = 1 } = req.body;
      const image = req.file ? `/uploads/${req.file.filename}` : null;
      const result = await db.run(
        `INSERT INTO announcements (title, content, priority, start_date, end_date, status, show_on_home, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          title,
          content,
          Number(priority) || 1,
          start_date || null,
          end_date || null,
          status,
          Number(show_on_home) ? 1 : 0,
          image,
        ]
      );
      await logActivity(req.user.id, req.user.name, `Menambahkan pengumuman: ${title}`, 'announcement', result.lastID, title);
      res.status(201).json({ id: result.lastID, message: 'Pengumuman berhasil disimpan.' });
    } catch (err) {
      if (req.file) await removeUploadedFile(req.file.filename);
      console.error(err);
      res.status(500).json({ error: 'Kesalahan server.' });
    }
  }
);

// PUT /api/announcements/:id (admin)
router.put('/:id', authenticateToken, upload.single('image'),
  [body('title').trim().notEmpty(), body('content').trim().notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) await removeUploadedFile(req.file.filename);
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const db = await getDatabase();
      const existing = await db.get(`SELECT * FROM announcements WHERE id = ?`, [req.params.id]);
      if (!existing) {
        if (req.file) await removeUploadedFile(req.file.filename);
        return res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
      }

      const { title, content, priority, start_date, end_date, status, show_on_home, remove_image } = req.body;
      const shouldRemoveImage = remove_image === '1' || remove_image === 1;
      const image = req.file
        ? `/uploads/${req.file.filename}`
        : shouldRemoveImage
          ? null
          : existing.image;

      await db.run(
        `UPDATE announcements SET title=?, content=?, priority=?, start_date=?, end_date=?, status=?, show_on_home=?, image=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
        [
          title,
          content,
          Number(priority) || 1,
          start_date || null,
          end_date || null,
          status,
          Number(show_on_home) ? 1 : 0,
          image,
          req.params.id,
        ]
      );

      if (existing.image && existing.image !== image) await removeUploadedFile(existing.image);
      await logActivity(req.user.id, req.user.name, `Mengubah pengumuman: ${title}`, 'announcement', req.params.id, title);
      res.json({ message: 'Pengumuman berhasil diperbarui.' });
    } catch (err) {
      if (req.file) await removeUploadedFile(req.file.filename);
      console.error(err);
      res.status(500).json({ error: 'Kesalahan server.' });
    }
  }
);

// DELETE /api/announcements/:id (admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const item = await db.get(`SELECT title, image FROM announcements WHERE id = ?`, [req.params.id]);
    if (!item) return res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
    await db.run(`DELETE FROM announcements WHERE id = ?`, [req.params.id]);
    if (item.image) await removeUploadedFile(item.image);
    await logActivity(req.user.id, req.user.name, `Menghapus pengumuman: ${item.title}`, 'announcement', req.params.id, item.title);
    res.json({ message: 'Pengumuman berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kesalahan server.' });
  }
});

export default router;
