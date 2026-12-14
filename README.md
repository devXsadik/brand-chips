# CRUNCHO

Animated snack brand site: Next.js 14, GSAP, Tailwind, Prisma/MongoDB (Atlas), NextAuth admin, SSLCommerz payments.

## First-time setup

```sh
npm install
npm run setup:env      # creates .env with a random NEXTAUTH_SECRET and ADMIN_PASSWORD
# put your MongoDB Atlas connection string in .env as DATABASE_URL (with a database name, e.g. /cruncho)
npm run db:deploy      # prisma db push: creates the collections' indexes
npm run db:seed        # 7 flavours + the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev            # http://localhost:3000, admin at /admin
```

Without a database the storefront still runs on the built-in data in `data/flavours.ts`;
the admin panel, orders and checkout need the database.

## Payments (SSLCommerz sandbox)

1. Register a sandbox store at https://developer.sslcommerz.com/registration/
2. Put the store ID and password in `.env` as `SSLCZ_STORE_ID` and `SSLCZ_STORE_PASSWD`.
3. Restart `npm run dev`.

Flow: `/checkout` → `POST /api/orders` (prices recalculated from the database) → `POST /api/payment/init`
→ SSLCommerz → `/api/payment/success|fail|cancel`. Every payment is re-validated with the SSLCommerz
validation API before an order becomes PAID and stock is taken. The IPN (`/api/payment/ipn`) needs a
public URL, so it only fires once the site is deployed; locally the success redirect does the validation.

## Deploy to Vercel

You need three free accounts: **Vercel**, **MongoDB Atlas** (a free M0 cluster) and **Cloudinary** for admin image uploads.

1. Put the project in a Git repository and push it to GitHub (or GitLab/Bitbucket).
2. In Vercel: **Add New → Project**, import the repository. Framework is detected as Next.js.
   The build uses `npm run vercel-build`, which runs `prisma db push` before `next build`,
   so the indexes are created/updated on every deploy.
   In Atlas → **Network Access**, allow `0.0.0.0/0`: Vercel has no fixed IP addresses.
3. Add these **Environment Variables** (Production, and Preview if you use previews):

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Your Atlas connection string, with the database name: `mongodb+srv://USER:PASS@cluster0.xxxx.mongodb.net/cruncho?retryWrites=true&w=majority` |
   | `NEXTAUTH_SECRET` | A long random string (copy the one `npm run setup:env` put in your local `.env`, or make a new one) |
   | `NEXTAUTH_URL` | `https://your-domain` |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-domain` (used for SEO URLs and SSLCommerz callbacks) |
   | `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | From the Cloudinary dashboard |
   | `SSLCZ_STORE_ID` / `SSLCZ_STORE_PASSWD` | SSLCommerz store credentials |
   | `SSLCZ_IS_LIVE` | `false` for sandbox, `true` once SSLCommerz approves your live store |

4. Deploy. Then create the products and the admin account once, from your own machine, against the
   production database:

   ```sh
   DATABASE_URL="<production url>" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="<a strong password>" npm run db:seed
   ```

5. In the SSLCommerz merchant panel, set the IPN URL to `https://your-domain/api/payment/ipn`.

### After deploying, check

- `https://your-domain/robots.txt` and `/sitemap.xml` show your domain, not localhost.
- Paste a flavour URL into https://www.opengraph.xyz to see the share card.
- https://search.google.com/test/rich-results on a flavour page shows a valid **Product**.
- Upload an image in the admin: its URL should start with `https://res.cloudinary.com/`.

### Production notes

- The admin login rate limit (5 tries / 15 min) is kept in memory, so on Vercel each server instance
  counts separately. That still slows down guessing; for a stricter limit, move it to Redis (e.g. Upstash).
- Stock is checked when an order is placed and taken when payment is confirmed, so two people paying for the
  last bag at the same moment can both succeed.

## Useful scripts

| Script | What it does |
| --- | --- |
| `npm run db:migrate` | Sync indexes after editing `prisma/schema.prisma` (`prisma db push`) |
| `npm run db:studio` | Browse the database |
| `npm run typecheck` / `npm run lint` | Checks |

## Notes

- Admin image uploads go to Cloudinary when the `CLOUDINARY_*` variables are set, otherwise to `./uploads`
  on local disk (development only: Vercel cannot store files).
- Stats numbers and nutrition values on the site are sample data.
