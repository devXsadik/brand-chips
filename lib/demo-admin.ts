/** Fixed local/demo admin account — shown on /admin/login and upserted by `npm run db:seed`. */
export const DEMO_ADMIN = {
  email: 'demo@cruncho.test',
  password: 'cruncho-demo',
} as const;
