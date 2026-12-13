import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { CONTENT_TYPES, SAFE_NAME, UPLOAD_DIR } from '@/lib/uploads';

/** Serves admin-uploaded images (files added after build are not served from /public). */
export async function GET(_: Request, { params }: { params: { file: string } }) {
  if (!SAFE_NAME.test(params.file)) return new Response('Not found', { status: 404 });
  try {
    const data = await readFile(path.join(UPLOAD_DIR, params.file));
    return new Response(data, {
      headers: {
        'Content-Type': CONTENT_TYPES[params.file.split('.').pop()!],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
