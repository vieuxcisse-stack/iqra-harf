# Deploying

The site is static (`npm run build` → `dist/`). It is hosted on **Cloudflare Pages**.

## Cloudflare Pages

1. Create a Pages project from the GitHub repository `iqra-harf` (project name `iqra-harf`, so the site is `iqra-harf.pages.dev`).
2. Build command `npm run build`, output directory `dist`. Under environment variables, set `NODE_VERSION` to `22`.
3. Add the custom domain `iqraharf.wise2know.com` in the project's *Custom domains* tab.
4. At Namecheap (DNS for wise2know.com), add a `CNAME` record: host `iqraharf`, value `iqra-harf.pages.dev`.
5. `public/_redirects` sends every path to `index.html`, so deep links work.

Every push to `main` deploys, and every pull request gets a preview link.

## Accounts and cloud sync (optional)

Without these steps the site works fully as a guest-only app, and everything stays on each device. Nobody is ever asked to sign in. With them, learners can create an account (email and password, Google, or an emailed sign-in link) and their data follows them across devices.

What syncs: lesson progress and scores, `/revision` boxes and due dates, the recitation bookmark, reader and appearance settings, the daily reading goal, the display name, and (ready for upcoming features) favourites, verse bookmarks and personal notes. The interface language stays per device.

### 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com) and create a new project (the free plan is enough to start). Pick a region in Europe, the closest to West Africa and France. Keep the database password somewhere safe; the app never needs it.
2. Open *SQL Editor*, paste the whole of `supabase/migrations/001_user_sync.sql` and run it. It creates the `user_data` table with row-level security, so each signed-in learner can only read and change their own rows, and visitors who are not signed in get nothing. Running it twice is harmless.
3. Open *Project Settings → API* and copy the *Project URL* and the *anon public* key. The anon key is meant to be public: row-level security is what protects the data. Never put the `service_role` key in the site.

### 2. Email and password

1. *Authentication → Sign In / Providers → Email*: keep it enabled, with *Confirm email* on.
2. *Authentication → URL Configuration*:
   - *Site URL*: `https://iqraharf.wise2know.com`
   - *Redirect URLs*: add `https://iqraharf.wise2know.com/**`, `https://*.iqra-harf.pages.dev/**` (preview deploys) and `http://localhost:5173/**` (local dev).
3. Before real traffic, set up your own SMTP sender under *Authentication → Emails → SMTP Settings* (for example Resend or Brevo). Supabase's built-in sender only allows a few emails an hour. You can also translate the email templates there; the defaults are in English.

### 3. Continue with Google

1. In [Google Cloud Console](https://console.cloud.google.com), create a project (or reuse one), then *APIs & Services → OAuth consent screen*: app name *Iqra Harf*, support email, the logo if you like, and authorised domain `wise2know.com`. Publish the app when you are ready (in "Testing" only listed test users can sign in).
2. *APIs & Services → Credentials → Create credentials → OAuth client ID*, type *Web application*:
   - *Authorised JavaScript origins*: `https://iqraharf.wise2know.com` (and `http://localhost:5173` for local testing).
   - *Authorised redirect URIs*: `https://<your-project-ref>.supabase.co/auth/v1/callback`. Supabase shows this exact URL on its Google provider page.
3. Copy the *Client ID* and *Client secret* into Supabase under *Authentication → Sign In / Providers → Google*, and enable it.

### 4. Turn it on in Cloudflare Pages

1. Cloudflare dashboard → *Workers & Pages* → the `iqra-harf` project → *Settings → Variables and Secrets*.
2. Add, for both *Production* and *Preview*:
   - `VITE_SUPABASE_URL` = the Project URL (`https://<your-project-ref>.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY` = the anon public key
   Plain text variables are fine; Vite bakes them into the build, so they must exist at build time.
3. *Deployments → Retry deployment* on the latest build (variables only apply to new builds).

The top bar then shows a sign-in avatar. For local testing, copy `.env.example` to `.env.local` and fill in the same two values.

### How the sync behaves

- localStorage stays the source of truth. The app never waits for the network, and works offline exactly as before.
- On sign-in, each kind of data on the device is merged with the cloud copy without losing anything: a lesson completed anywhere stays completed, best scores and attempts keep the highest value, review items keep the furthest box, and settings, the goal and the bookmark keep the most recent change. Favourites, bookmarks and notes merge entry by entry, so a removal on one device is not undone by an older copy.
- After that, changes are merged and uploaded a couple of seconds later. Offline changes wait on the device and go up when the connection returns, or when the app comes back to the foreground.
- Signing out keeps everything on the device. *Delete my online copy* on the profile page removes the learner's rows from Supabase. Deleting the account itself is done from the Supabase dashboard (*Authentication → Users*), because it needs the service key.
