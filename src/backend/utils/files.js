import { unlink } from 'fs/promises';
import { setTimeout as delay } from 'timers/promises';
import path from 'path';
import { uploadsDir } from '../config/paths.js';

// Menghapus berkas upload lama berdasarkan path publik yang tersimpan di DB
// (mis. "/uploads/123-abc.jpg"). path.basename mencegah path traversal.
export async function removeUploadedFile(publicPath) {
  if (!publicPath || typeof publicPath !== 'string') return;
  if (/^https?:\/\//i.test(publicPath)) return;

  const filename = path.basename(publicPath);
  if (!filename || filename === '.' || filename === '..') return;

  // Windows kadang masih mengunci file sesaat setelah diproses sharp/antivirus.
  // Coba ulang sebentar agar berkas tidak tertinggal.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await unlink(path.join(uploadsDir, filename));
      return;
    } catch (err) {
      if (err.code === 'ENOENT') return;
      const retryable = err.code === 'EBUSY' || err.code === 'EPERM';
      if (retryable && attempt < 4) {
        await delay(120 * (attempt + 1));
        continue;
      }
      console.error('Gagal menghapus berkas upload:', err.message);
      return;
    }
  }
}
