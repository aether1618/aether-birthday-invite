/**
 * Client-side HTML5 Canvas image resize/compression (max 800px dimension)
 * so host-uploaded photos fit reliably inside Cloud Firestore's 1MB document limit.
 * Transparent formats (PNG / WebP, e.g., remove.bg cutouts) are strictly
 * exported as image/png without filling a background so transparency stays 100% intact.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 680,
  quality = 0.74,
): Promise<{ ok: boolean; dataUrl?: string; error?: string }> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Please select an image file (JPG, PNG, or WebP).' };
  }

  const lowerName = file.name.toLowerCase();
  const preserveTransparency =
    file.type === 'image/png' ||
    file.type === 'image/webp' ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => {
      resolve({ ok: false, error: 'Could not read the selected image.' });
    };
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        resolve({ ok: false, error: 'The image format is corrupted or unsupported.' });
      };
      img.onload = () => {
        const renderAtMaxDim = (cap: number): string => {
          let { width, height } = img;
          if (width > cap || height > cap) {
            if (width >= height) {
              height = Math.round((height * cap) / width);
              width = cap;
            } else {
              width = Math.round((width * cap) / height);
              height = cap;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Canvas 2D context unavailable');
          }

          if (preserveTransparency) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL('image/png');
          }

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        try {
          let resultDataUrl = renderAtMaxDim(maxDimension);

          // Keep PNG data URLs compact enough for Firestore's 1MB document cap (never converting to JPEG)
          if (preserveTransparency && resultDataUrl.length > 340_000) {
            resultDataUrl = renderAtMaxDim(Math.min(maxDimension, 520));
          }
          if (preserveTransparency && resultDataUrl.length > 340_000) {
            resultDataUrl = renderAtMaxDim(400);
          }
          if (preserveTransparency && resultDataUrl.length > 420_000) {
            resultDataUrl = renderAtMaxDim(320);
          }

          resolve({ ok: true, dataUrl: resultDataUrl });
        } catch {
          resolve({ ok: false, error: 'Could not process the image.' });
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const MAX_AUDIO_BYTES = 2 * 1024 * 1024; // 2MB

export async function readAudioFileAsDataUrl(
  file: File,
): Promise<{ ok: boolean; dataUrl?: string; error?: string }> {
  if (!file.type.startsWith('audio/') && !file.name.toLowerCase().endsWith('.mp3')) {
    return { ok: false, error: 'Please select an MP3 or audio file.' };
  }

  if (file.size > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      error: 'Audio file size must not exceed 2 MB.',
    };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => {
      resolve({ ok: false, error: 'Could not read the audio file.' });
    };
    reader.onload = () => {
      resolve({ ok: true, dataUrl: String(reader.result) });
    };
    reader.readAsDataURL(file);
  });
}
