import 'server-only';
import bcrypt from 'bcryptjs';
import { getServerSession, type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { z } from 'zod';
import { prisma } from './prisma';

// Simple in-memory brute-force guard: 5 failed attempts per email per 15 minutes.
const attempts = new Map<string, { count: number; until: number }>();
const WINDOW_MS = 15 * 60 * 1000;

const credentials = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) });

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 60 * 60 * 8 },
  pages: { signIn: '/admin/login' },
  providers: [
    CredentialsProvider({
      name: 'Admin',
      credentials: { email: { label: 'Email', type: 'email' }, password: { label: 'Password', type: 'password' } },
      async authorize(raw) {
        const parsed = credentials.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const now = Date.now();
        const a = attempts.get(email);
        if (a && a.until > now && a.count >= 5) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        const ok = !!user && user.role === 'ADMIN' && (await bcrypt.compare(password, user.passwordHash));
        if (!ok) {
          const cur = a && a.until > now ? a : { count: 0, until: now + WINDOW_MS };
          attempts.set(email, { count: cur.count + 1, until: cur.until });
          return null;
        }
        attempts.delete(email);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      session.user = { id: token.sub ?? '', email: token.email ?? '', name: token.name, role: token.role ?? 'CUSTOMER' };
      return session;
    },
  },
};

export async function getAdminSession() {
  const session = await getServerSession(authOptions);
  return session?.user.role === 'ADMIN' ? session : null;
}
