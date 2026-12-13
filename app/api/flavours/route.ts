import { getFlavours } from '@/lib/flavours.server';
import { json } from '@/lib/api';

export const revalidate = 60;

/** Public: active flavours in carousel order. */
export async function GET() {
  return json({ flavours: await getFlavours() });
}
