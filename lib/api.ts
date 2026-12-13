import 'server-only';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import type { ZodError } from 'zod';
import { getAdminSession } from './auth';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const error = (message: string, status = 400, extra?: Record<string, unknown>) => json({ error: message, ...extra }, status);
/** 422 with `fields`: { fieldName: firstMessage }, keyed by the innermost field (customer.phone → phone). */
export function zodError(e: ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of e.issues) {
    const key = String([...issue.path].reverse().find((p) => typeof p === 'string') ?? 'form');
    fields[key] ??= issue.message;
  }
  const first = Object.values(fields)[0];
  return error(fields.items ?? (Object.keys(fields).length === 1 ? first : 'Please check the highlighted fields.'), 422, { fields });
}

/** Returns a 401 response if the caller is not an admin, otherwise null. */
export async function denyUnlessAdmin() {
  return (await getAdminSession()) ? null : error('Not authorised', 401);
}

/** Admin changes show up on the storefront right away. */
export const refreshStorefront = () => revalidatePath('/', 'layout');
