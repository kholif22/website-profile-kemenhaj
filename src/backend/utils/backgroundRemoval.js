import sharp from 'sharp';

// ============================================================
// Penghapus latar foto pimpinan (algoritma lokal, tanpa layanan AI)
// ============================================================
// Pendekatan:
// 1. Ambil sampel warna dari keempat sudut foto (area yang hampir pasti latar).
// 2. Kelompokkan warna sampel agar latar bergradasi tetap terbaca.
// 3. Flood-fill dari seluruh tepi foto untuk menandai piksel latar yang
//    warnanya cocok dengan sampel sudut.
// 4. Haluskan tepi alpha (anti-aliasing) lalu simpan sebagai PNG transparan.
//
// Algoritma ini paling tepat untuk foto resmi dengan latar polos/studio.
// Jika latar terlalu ramai, fungsi mengembalikan { ok: false } sehingga
// pemanggil dapat memakai foto asli tanpa merusak hasil.

const MAX_WIDTH = 1200;
const MAX_HEIGHT = 1600;
const COLOR_TOLERANCE = 52; // jarak Euclidean RGB maksimum terhadap warna latar
const LOCAL_TOLERANCE = 12; // toleransi untuk mengikuti gradasi latar
const MAX_CLUSTERS = 6;

const toSquared = (value) => value * value;

const colorDistanceSquared = (r1, g1, b1, r2, g2, b2) =>
  toSquared(r1 - r2) + toSquared(g1 - g2) + toSquared(b1 - b2);

// Kuantisasi 5 bit per kanal agar warna yang berdekatan masuk ke kelompok sama.
const quantizeKey = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

function collectCornerClusters(data, width, height, channels) {
  const patchWidth = Math.max(10, Math.round(width * 0.1));
  const patchHeight = Math.max(10, Math.round(height * 0.1));
  const corners = [
    [0, 0, patchWidth, patchHeight],
    [width - patchWidth, 0, width, patchHeight],
    [0, height - patchHeight, patchWidth, height],
    [width - patchWidth, height - patchHeight, width, height],
  ];

  const buckets = new Map();
  for (const [xStart, yStart, xEnd, yEnd] of corners) {
    for (let y = yStart; y < yEnd; y += 2) {
      for (let x = xStart; x < xEnd; x += 2) {
        const index = (y * width + x) * channels;
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];
        const key = quantizeKey(r, g, b);
        const bucket = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0 };
        bucket.count += 1;
        bucket.r += r;
        bucket.g += g;
        bucket.b += b;
        buckets.set(key, bucket);
      }
    }
  }

  const totalSamples = [...buckets.values()].reduce((sum, bucket) => sum + bucket.count, 0);
  const minimumCount = Math.max(10, totalSamples * 0.012);

  return [...buckets.values()]
    .filter((bucket) => bucket.count >= minimumCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, MAX_CLUSTERS)
    .map((bucket) => ({
      r: bucket.r / bucket.count,
      g: bucket.g / bucket.count,
      b: bucket.b / bucket.count,
    }));
}

function nearestClusterDistanceSquared(clusters, r, g, b) {
  let nearest = Infinity;
  for (const cluster of clusters) {
    const distance = colorDistanceSquared(r, g, b, cluster.r, cluster.g, cluster.b);
    if (distance < nearest) nearest = distance;
  }
  return nearest;
}

// Ambil alpha semula bila gambar sudah transparan (PNG hasil potong manual).
function transparencyRatio(data, pixelCount, channels) {
  if (channels < 4) return 0;
  let transparentPixels = 0;
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    if (data[pixel * channels + 3] < 250) transparentPixels += 1;
  }
  return transparentPixels / pixelCount;
}

// Buang komponen foreground kecil (logo, teks, bintik pola) yang terpisah
// dari subjek utama. Tanpa langkah ini, foto yang berasal dari poster/desain
// akan menyisakan elemen dekoratif di sekitar orang.
function filterSmallComponents(backgroundMask, width, height) {
  const pixelCount = width * height;
  const labels = new Int32Array(pixelCount).fill(-1);
  const sizes = [];
  const stack = [];
  let nextLabel = 0;

  for (let start = 0; start < pixelCount; start += 1) {
    if (backgroundMask[start] || labels[start] !== -1) continue;

    const label = nextLabel;
    nextLabel += 1;
    let size = 0;
    labels[start] = label;
    stack.push(start);

    while (stack.length > 0) {
      const pixel = stack.pop();
      size += 1;
      const x = pixel % width;
      const y = (pixel - x) / width;

      if (x > 0 && !backgroundMask[pixel - 1] && labels[pixel - 1] === -1) {
        labels[pixel - 1] = label;
        stack.push(pixel - 1);
      }
      if (x < width - 1 && !backgroundMask[pixel + 1] && labels[pixel + 1] === -1) {
        labels[pixel + 1] = label;
        stack.push(pixel + 1);
      }
      if (y > 0 && !backgroundMask[pixel - width] && labels[pixel - width] === -1) {
        labels[pixel - width] = label;
        stack.push(pixel - width);
      }
      if (y < height - 1 && !backgroundMask[pixel + width] && labels[pixel + width] === -1) {
        labels[pixel + width] = label;
        stack.push(pixel + width);
      }
    }

    sizes[label] = size;
  }

  let largest = 0;
  for (let label = 0; label < sizes.length; label += 1) {
    if (sizes[label] > largest) largest = sizes[label];
  }
  if (largest === 0) return;

  const minimumSize = Math.max(400, largest * 0.06);
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const label = labels[pixel];
    if (label !== -1 && sizes[label] < minimumSize) {
      backgroundMask[pixel] = 1;
    }
  }
}

function foregroundBounds(mask, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (mask[y * width + x]) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) return null;

  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;
  const padX = Math.round(boxWidth * 0.03);
  const padY = Math.round(boxHeight * 0.03);

  const left = Math.max(0, minX - padX);
  const top = Math.max(0, minY - padY);
  const right = Math.min(width, maxX + padX + 1);
  const bottom = Math.min(height, maxY + padY + 1);

  return {
    left,
    top,
    width: right - left,
    height: bottom - top,
  };
}

function featherAlpha(mask, width, height) {
  const alpha = new Uint8ClampedArray(width * height);
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    alpha[pixel] = mask[pixel] ? 0 : 255;
  }

  const blurred = new Uint8ClampedArray(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let sum = 0;
      let count = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          sum += alpha[ny * width + nx];
          count += 1;
        }
      }
      blurred[y * width + x] = sum / count;
    }
  }
  return blurred;
}

/**
 * Hapus latar sebuah foto secara lokal.
 * @param {string|Buffer} input path berkas atau buffer gambar
 * @returns {Promise<{ok: boolean, buffer?: Buffer, reason?: string, removedRatio?: number}>}
 */
export async function removeImageBackground(input) {
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const channels = info.channels;
  const pixelCount = width * height;

  if (channels < 4) {
    return { ok: false, reason: 'format-tidak-didukung' };
  }
  if (transparencyRatio(data, pixelCount, channels) > 0.005) {
    return { ok: false, reason: 'sudah-transparan' };
  }

  const clusters = collectCornerClusters(data, width, height, channels);
  if (clusters.length === 0) {
    return { ok: false, reason: 'latar-tidak-terdeteksi' };
  }

  const toleranceSquared = COLOR_TOLERANCE * COLOR_TOLERANCE;
  const localToleranceSquared = LOCAL_TOLERANCE * LOCAL_TOLERANCE;
  const relaxedToleranceSquared = toSquared(COLOR_TOLERANCE * 1.8);

  // Piksel yang tersambung ke tepi foto dianggap latar.
  const backgroundMask = new Uint8Array(pixelCount);
  const stack = [];

  const trySeed = (x, y) => {
    const pixel = y * width + x;
    if (backgroundMask[pixel]) return;
    const index = pixel * channels;
    const r = data[index];
    const g = data[index + 1];
    const b = data[index + 2];
    if (nearestClusterDistanceSquared(clusters, r, g, b) <= toleranceSquared) {
      backgroundMask[pixel] = 1;
      stack.push(pixel);
    }
  };

  for (let x = 0; x < width; x += 1) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  while (stack.length > 0) {
    const pixel = stack.pop();
    const x = pixel % width;
    const y = (pixel - x) / width;
    const currentIndex = pixel * channels;
    const currentR = data[currentIndex];
    const currentG = data[currentIndex + 1];
    const currentB = data[currentIndex + 2];
    const clusterDistance = nearestClusterDistanceSquared(clusters, currentR, currentG, currentB);

    const visitNeighbor = (nx, ny) => {
      const neighbor = ny * width + nx;
      if (backgroundMask[neighbor]) return;
      const index = neighbor * channels;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];

      const matchesCluster = nearestClusterDistanceSquared(clusters, r, g, b) <= toleranceSquared;
      const matchesGradient = clusterDistance <= relaxedToleranceSquared
        && colorDistanceSquared(r, g, b, currentR, currentG, currentB) <= localToleranceSquared;

      if (matchesCluster || matchesGradient) {
        backgroundMask[neighbor] = 1;
        stack.push(neighbor);
      }
    };

    if (x > 0) visitNeighbor(x - 1, y);
    if (x < width - 1) visitNeighbor(x + 1, y);
    if (y > 0) visitNeighbor(x, y - 1);
    if (y < height - 1) visitNeighbor(x, y + 1);
  }

  filterSmallComponents(backgroundMask, width, height);

  let backgroundPixels = 0;
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    if (backgroundMask[pixel]) backgroundPixels += 1;
  }

  const removedRatio = backgroundPixels / pixelCount;
  // Latar terlalu kecil (kemungkinan foto sudah close-up) atau justru menelan
  // hampir seluruh foto: jangan dipakai, kembalikan ke foto asli.
  if (removedRatio < 0.03) {
    return { ok: false, reason: 'latar-terlalu-kecil' };
  }
  if (removedRatio > 0.92) {
    return { ok: false, reason: 'subjek-tidak-terdeteksi' };
  }

  const alpha = featherAlpha(backgroundMask, width, height);
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    data[pixel * channels + 3] = alpha[pixel];
  }

  const bounds = foregroundBounds(backgroundMask, width, height);
  let output = sharp(data, { raw: { width, height, channels } });
  if (bounds) {
    output = output.extract(bounds);
  }

  const buffer = await output
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  return { ok: true, buffer, removedRatio };
}

export default removeImageBackground;
