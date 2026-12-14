export function readAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith('image/')) return reject(new Error('Choose an image file.'));
    if (file.size > 2 * 1024 * 1024) return reject(new Error('Choose an image smaller than 2 MB.'));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that image. Try another file.'));
    reader.readAsDataURL(file);
  });
}
