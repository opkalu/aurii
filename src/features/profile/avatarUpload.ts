const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 2 * 1024 * 1024;
const TARGET_SIZE = 256;

/** Validates file MIME/size and resizes the avatar square to <= 256x256 WebP/PNG before upload. */
export async function prepareAvatarUpload(file: File): Promise<{ blob: Blob; ext: string; contentType: string }> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Choose a PNG, JPEG, WebP, or AVIF image.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image is too large to process (max 8 MB).');
  }

  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = Math.floor((bitmap.width - side) / 2);
    const sy = Math.floor((bitmap.height - side) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_SIZE;
    canvas.height = TARGET_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Your browser could not process this image.');
    }

    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, TARGET_SIZE, TARGET_SIZE);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => {
        resolve(result);
      }, 'image/webp', 0.86);
    });

    const finalBlob =
      blob ??
      (await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => {
          resolve(result);
        }, 'image/png');
      }));

    if (!finalBlob) {
      throw new Error('Could not encode avatar image.');
    }
    if (finalBlob.size > MAX_OUTPUT_BYTES) {
      throw new Error('Resized image still exceeds the 2 MB upload limit.');
    }

    const contentType = finalBlob.type || 'image/webp';
    const ext = contentType === 'image/png' ? 'png' : 'webp';
    return { blob: finalBlob, ext, contentType };
  } finally {
    bitmap.close();
  }
}
