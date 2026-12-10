// Shrink a photo in the browser before upload (max 1600 px, JPEG quality 0.7),
// so admins can pick a photo of any size. GIFs and small PNGs (which may have
// transparency) are sent unchanged. The server compresses again when saving.
export const compressImageFile = async (
  file,
  { maxPx = 1600, quality = 0.7 } = {}
) => {
  try {
    // antd may hand over a wrapper object; the real File is in originFileObj.
    const source = file?.originFileObj ?? file;
    if (!(source instanceof Blob)) return file;
    if (!file?.type?.startsWith('image/') || file.type === 'image/gif') {
      return file;
    }
    if (file.type === 'image/png' && file.size < 1024 * 1024) return file;

    const bitmap = await createImageBitmap(source);
    const scale = Math.min(1, maxPx / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    );
    if (!blob || blob.size >= file.size) return file;
    const name = `${(file.name || 'photo').replace(/\.[^.]+$/, '')}.jpg`;
    return new File([blob], name, { type: 'image/jpeg' });
  } catch (error) {
    return file;
  }
};
