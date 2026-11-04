import { useState, useEffect } from 'react';

// Membuat URL pratinjau lokal untuk file yang baru dipilih.
// URL di-revoke otomatis saat file berubah atau komponen dilepas.
export function useFilePreview(file) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return preview;
}

export default useFilePreview;
