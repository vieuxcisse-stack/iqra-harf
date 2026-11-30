# Deploying

The site is static (`npm run build` → `dist/`), so any static host works. Recommended: **Cloudflare Pages** (free, fast in West Africa and Europe, simple custom domains).

1. In Cloudflare Pages, create a project from the GitHub repository `iqra-harf`.
2. Build command `npm run build`, output directory `dist`, Node 22.
3. Add the custom domain `iqraharf.wise2know.com`. At the DNS provider for wise2know.com, add a `CNAME` record `iqraharf` → `<project>.pages.dev` (Cloudflare shows the exact target).
4. `public/_redirects` already sends every path to `index.html`, so deep links work.

Netlify and Vercel work the same way.

## Later: sign-in to sync progress

Progress is stored locally (`src/lib/progress.ts`). Syncing will need an auth and database provider; the plan is Supabase (email magic link, one `progress` row per user, merged by best score). This needs a Supabase project and its URL and anon key from the owner.
