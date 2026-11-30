# Deploying

The site is static (`npm run build` → `dist/`). It is hosted on **Cloudflare Pages**.

## Cloudflare Pages

1. Create a Pages project from the GitHub repository `iqra-harf` (project name `iqra-harf`, so the site is `iqra-harf.pages.dev`).
2. Build command `npm run build`, output directory `dist`. Under environment variables, set `NODE_VERSION` to `22`.
3. Add the custom domain `iqraharf.wise2know.com` in the project's *Custom domains* tab.
4. At Namecheap (DNS for wise2know.com), add a `CNAME` record: host `iqraharf`, value `iqra-harf.pages.dev`.
5. `public/_redirects` sends every path to `index.html`, so deep links work.

Every push to `main` deploys, and every pull request gets a preview link.

## Sign-in to back up progress (optional)

Without these steps the site works fully, and progress stays on each device.

1. Create a free project at supabase.com. A region in Europe is closest to West Africa and France.
2. In *SQL Editor*, run `supabase/migrations/001_progress.sql`. It creates the `progress` table, and its row-level security lets each learner see only their own row.
3. In *Authentication → URL Configuration*, set *Site URL* to `https://iqraharf.wise2know.com` and add `https://iqraharf.wise2know.com/**` and `https://*.iqra-harf.pages.dev/**` to *Redirect URLs*.
4. In *Authentication → Providers*, keep *Email* enabled. Sign-in uses magic links, so learners never need a password. For real traffic, set up your own SMTP sender (for example Resend), because Supabase's built-in sender is rate-limited.
5. In Cloudflare Pages → *Settings → Environment variables*, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase *Project Settings → API*). The anon key is meant to be public, because row-level security protects the data. Then redeploy.

The Progress page then shows an email field. On sign-in, the device copy and the cloud copy are merged, so nothing is lost, and later changes upload automatically. Learners can sign out or delete their online backup.
