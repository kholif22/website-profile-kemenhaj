import sharp from 'sharp';
import path from 'path';
import { promises as fs } from 'fs';

// Rasio yang dipakai banner beranda: 16:5. Semua unggahan dinormalisasi ke
// ukuran ini agar foto dengan orientasi/rasio berbeda tetap tampil konsisten.
export const HERO_SLIDE_WIDTH = 1920;
export const HERO_SLIDE_HEIGHT = 600;
export const HERO_SLIDE_RATIO_LABEL = '16:5';

const TARGET_RATIO = HERO_SLIDE_WIDTH / HERO_SLIDE_HEIGHT;

/**
 * Normalisasi foto slider: auto-orientasi EXIF, lalu crop ke rasio 16:5.
 * Foto lanskap memakai strategi attention agar area paling banyak detail tetap
 * terlihat. Foto potret/nearly-square memakai crop tengah supaya wajah/subjek
 * utama tidak terpotong ke bagian bawah.
 * Hasil disimpan sebagai WebP agar kualitas tetap baik dengan ukuran file kecil.
 */
export async function processHeroSlideUpload(file) {
  if (!file?.path || !file?.filename) {
    throw new Error('Berkas foto slide tidak ditemukan.');
  }

  const sourcePath = file.path;
  const { name } = path.parse(file.filename);
  const outputFilename = `${name}-banner.webp`;
  const outputPath = path.join(path.dirname(sourcePath), outputFilename);

  try {
    const metadata = await sharp(sourcePath, { failOn: 'none' }).metadata();
    if (!metadata.width || !metadata.height) {
      throw new Error('Ukuran foto slide tidak dapat dibaca.');
    }

    const oriented = metadata.autoOrient || { width: metadata.width, height: metadata.height };
    const sourceRatio = oriented.width / oriented.height;
    const position = sourceRatio < 1.25 ? 'centre' : sharp.strategy.attention;

    await sharp(sourcePath, { failOn: 'none' })
      .rotate()
      .resize({
        width: HERO_SLIDE_WIDTH,
        height: HERO_SLIDE_HEIGHT,
        fit: 'cover',
        position,
        withoutEnlargement: false,
      })
      .webp({ quality: 86, effort: 4 })
      .toFile(outputPath);

    // Foto asli baru dihapus setelah hasil crop berhasil dibuat.
    await fs.unlink(sourcePath).catch(() => {});

    return {
      filename: outputFilename,
      image: `/uploads/${outputFilename}`,
      width: HERO_SLIDE_WIDTH,
      height: HERO_SLIDE_HEIGHT,
      originalWidth: oriented.width,
      originalHeight: oriented.height,
      cropped: Math.abs(sourceRatio - TARGET_RATIO) > 0.02,
    };
  } catch (err) {
    await fs.unlink(outputPath).catch(() => {});
    throw err;
  }
}
