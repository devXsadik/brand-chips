import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { denyUnlessAdmin, error, json } from '@/lib/api';
import {
  MAX_UPLOAD_BYTES,
  UPLOAD_DIR,
  UPLOAD_TYPES,
  cloudinaryConfigured,
  readOnlyDisk,
  uploadToCloudinary,
} from '@/lib/uploads';

// Magic bytes, so a renamed file cannot pretend to be an image.
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  const ascii = (s: number, e: number) => String.fromCharCode(...b.slice(s, e));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(4, 8) === 'ftyp' && ascii(8, 12).startsWith('avi')) return 'image/avif';
  return null;
}

export async function POST(req: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return error('No file received');
  if (file.size > MAX_UPLOAD_BYTES) return error('Images must be 1 MB or smaller (300 KB recommended).', 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type || !UPLOAD_TYPES[type]) return error('Use a PNG, WebP, JPEG or AVIF image.', 415);
  const id = randomBytes(12).toString('hex');

  if (cloudinaryConfigured()) {
    try {
      const url = await uploadToCloudinary(bytes, type, id);
      return json({ path: url, size: file.size }, 201);
    } catch (e) {
      console.error(e);
      return error('Image upload failed. Please try again.', 502);
    }
  }
  if (readOnlyDisk()) {
    return error('Image uploads need Cloudinary on this server (set the CLOUDINARY_* variables).', 503);
  }

  const name = `${id}.${UPLOAD_TYPES[type]}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return json({ path: `/uploads/${name}`, size: file.size }, 201);
}
