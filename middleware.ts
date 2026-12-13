import { withAuth } from 'next-auth/middleware';

// Admin pages require a signed-in ADMIN (redirects to the login page).
// Admin API routes are not matched here: each handler checks the session and answers 401 itself.
export default withAuth({
  pages: { signIn: '/admin/login' },
  callbacks: { authorized: ({ token }) => token?.role === 'ADMIN' },
});

export const config = {
  matcher: ['/admin', '/admin/((?!login).*)'],
};
