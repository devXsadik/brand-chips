import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: { id: string; email: string; name?: string | null; role: 'ADMIN' | 'CUSTOMER' };
  }
  interface User {
    role: 'ADMIN' | 'CUSTOMER';
  }
}
declare module 'next-auth/jwt' {
  interface JWT {
    role?: 'ADMIN' | 'CUSTOMER';
  }
}
