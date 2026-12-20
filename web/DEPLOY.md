# Going live on Cloudflare — step by step

First time? No problem. This is two parts:

- **Part 1 — Put the site online** (~10 min). Do this first; your site goes live.
- **Part 2 — Edit your listings** — no setup needed; it works the moment the
  site is online.

You'll need two free accounts: **GitHub** (you already have one — `elsewhereliving`) and **Cloudflare** (sign up at cloudflare.com if you haven't).

---

## Part 1 — Put the site online

### 1. Push the code to GitHub
The project lives in this repo. From a terminal in the project folder:

```bash
git add .
git commit -m "Astro site ready for Cloudflare"
git push
```

(If you'd rather, ask me and I'll do this commit for you.)

### 2. Create the Cloudflare Pages project
1. Go to **dash.cloudflare.com** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorize Cloudflare to see your GitHub, and pick the **elsewhereliving/elsewhereliving** repo.
3. On the build settings screen, enter **exactly**:
   - **Framework preset:** `Astro`
   - **Root directory (advanced):** `web`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.

Cloudflare builds the site (a few minutes the first time — it's optimizing ~1,000 photos). When it's done you'll get a live URL like `elsewhere-living.pages.dev`. **That's your site online.** 🎉

### 3. Point your domain at it
1. In the Pages project → **Custom domains** → **Set up a custom domain** → enter `elsewhere.living`.
2. Cloudflare walks you through it. (If your domain's DNS is already on Cloudflare, it's basically one click. If not, it tells you exactly what to change.)
3. Add `www.elsewhere.living` too if you want; Cloudflare can redirect it.

---

## Part 2 — Edit your listings (The Listings Studio)

There's **nothing to set up** here — no login app, no environment variables.
Editing happens in **The Listings Studio** at `/admin`, which saves listings
straight into your repo folder on your computer; you then push with **GitHub
Desktop** and Cloudflare republishes.

How it works, in short:

1. Open **elsewhere.living/admin** (or `http://localhost:4321/admin` when running
   the site locally) **in Chrome or Edge** — saving needs a browser that can
   write to a folder.
2. Account menu → **Connect repo folder** → pick your `elsewhereliving` folder
   (the one GitHub Desktop uses). Once per session.
3. Add/edit/feature listings, click **Save** — files land in your folder.
4. In **GitHub Desktop**, review the changes, **Commit to main**, **Push**.
   Cloudflare rebuilds and the site is live a couple of minutes later.

The full day-to-day walkthrough is in **HOW-TO-EDIT-LISTINGS.md**.

> No public login gate yet. Anyone who opens `/admin` can browse the editor, but
> they can't save anything without picking *your* repo folder on *their* machine,
> so nothing can be changed or published from someone else's computer. If you
> want `/admin` hidden from the public entirely, add a free **Cloudflare Access**
> rule on the `/admin` path (ask me and I'll set it up).

---

## Part 3 — Keep prices current (optional, ~3 min)

Prices are entered in their **real currency** (THB, EUR, USD…) and shown in **USD**, converted at the day's exchange rate. The rate is refreshed **every time the site builds** — and the site builds every time you push a change. So prices are already current whenever you publish.

To also refresh prices on **quiet days when nobody edits**, set up a once-a-day automatic rebuild:

1. Cloudflare Pages → your project → **Settings → Builds & deployments → Deploy hooks** → **Add deploy hook** (name it `daily`, branch `main`) → **copy the URL**.
2. GitHub → your repo → **Settings → Secrets and variables → Actions → New repository secret**:
   - **Name:** `CF_DEPLOY_HOOK`
   - **Secret:** paste the URL.

That's it. A scheduled job (`.github/workflows/daily-fx-rebuild.yml`) pings it daily and the site rebuilds with fresh rates. Skip this and prices still update on every edit — just not on idle days.

> Note: free exchange-rate data updates about once a day, so this is as "live" as rates realistically get without a paid feed.

---

## Part 4 — Development launch sign-ups (~5 min, once)

The "Be the first to know" form on `/development/` saves each sign-up as a row in a Google Sheet you own: name, email, phone, where they're from, budget range and which chapter. Until this is set up, the form shows "that didn't go through" and nothing is saved.

1. **Make the Sheet.** At sheets.google.com create a blank sheet, for example "Development launch sign-ups". Leave it empty, because the headers are added automatically with the first sign-up.
2. **Add the script.** In the Sheet → **Extensions → Apps Script**. Delete what's in the editor, paste in the whole of `web/google-apps-script/launch-signup.gs`, and click **Save**.
3. **Deploy it.** **Deploy → New deployment** → gear icon → **Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone

   Click **Deploy**, allow the permissions it asks for (it only touches this Sheet), and **copy the Web app URL** (it ends in `/exec`).
4. **Give the URL to Cloudflare.** Cloudflare Pages → your project → **Settings → Variables and Secrets** → **Add** (Production):
   - **Name:** `LAUNCH_SIGNUP_SHEET_URL`
   - **Value:** paste the `/exec` URL, and choose **Encrypt**.
5. **Redeploy** (Deployments → latest → **Retry deployment**, or just push any change). Then submit the form once yourself and check that the row appears.

> The `/exec` URL is kept on Cloudflare and never sent to visitors' browsers. If you ever edit the script, use **Deploy → Manage deployments → Edit → New version**, which keeps the same URL.

---

## Part 5 — Investor shortlist leads (~5 min, once)

The "Email me this shortlist" form on `/invest/` saves each lead as a row in its own Google Sheet: name, email, WhatsApp, country of residence, budget, purpose, strategy, filters, the shortlist they saw (with links) and the Instagram/TikTok/YouTube source from the link. The script then emails the shortlist to the visitor straight away, from the Google account that deployed it, with replies going to contact@elsewhere.living. Until this is set up, the form says "that didn't go through" and offers WhatsApp instead, so no lead is lost.

1. **Make the Sheet.** At sheets.google.com create a blank sheet, for example "Investor shortlist leads". Leave it empty: the headers are added with the first lead.
2. **Add the script.** In the Sheet → **Extensions → Apps Script**. Delete what's in the editor, paste in the whole of `web/google-apps-script/invest-lead.gs`, and click **Save**. Then choose `sendTestEmail` in the toolbar, click **Run** and allow the permissions: a sample shortlist arrives in your own inbox.
3. **Deploy it.** **Deploy → New deployment** → gear icon → **Web app** → **Execute as:** Me, **Who has access:** Anyone → **Deploy**, and **copy the Web app URL** (ends in `/exec`).
4. **Give the URL to Cloudflare.** Cloudflare Pages → your project → **Settings → Variables and Secrets** → **Add** (Production): **Name** `INVEST_LEAD_SHEET_URL`, **Value** the `/exec` URL, **Encrypt**.
5. **Redeploy**, then send yourself a shortlist from `/invest/` and check the row and the email both arrive.

**Updating a script that is already live:** paste the new code, **Save**, run `sendTestEmail` once to allow email, then **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**. That keeps the same URL; a *New deployment* would create a different one.

The Sheet's last column, "Shortlist emailed", says Yes, or why not. Google limits how many emails a script can send per day (about 100 on a free Gmail account). Past that the lead is still saved and the visitor is told you'll email them.

> Tip: in the Sheet, **Tools → Notification settings → Notify me… → Any changes are made → Email – right away** sends you an email for every new lead.

---

## Part 6 — Listing photos on Cloudflare R2

The optimized listing photos (`/_img/...`, about 18,700 files / 1.2 GB) are stored in the
Cloudflare R2 bucket **`elsewhereliving-media`** and served from
**`https://media.elsewhere.living`**. This keeps the Cloudflare Pages deployment small
(about 600 files instead of about 19,000, well under Pages' 20,000-file limit).

At the end of every build, `scripts/upload-r2.mjs`:

1. lists what is already in the bucket and uploads only new or changed files from `dist/_img/`
   (it never deletes anything from R2);
2. removes `dist/_img/` from the deployment once every upload has succeeded;
3. fails the build if any upload fails, so pages never go live with broken image links.

If the settings below are missing, the upload is skipped and the photos ship with the site as before.

**Settings** — Cloudflare Pages → `elsewhereliving` → **Settings** → **Variables and Secrets**,
in both **Production** and **Preview**:

| Name | Value |
| --- | --- |
| `R2_ACCOUNT_ID` | your Cloudflare account ID |
| `R2_BUCKET` | `elsewhereliving-media` |
| `PUBLIC_MEDIA_BASE` | `https://media.elsewhere.living` |
| `R2_ACCESS_KEY_ID` | from an R2 API token limited to this bucket (Object Read & Write) — **Encrypt** |
| `R2_SECRET_ACCESS_KEY` | from the same R2 API token — **Encrypt** |

`PUBLIC_MEDIA_BASE` tells the site to load photos from `https://media.elsewhere.living/_img/...`.
Locally, leave all five unset: photos are generated into `web/public/_img/` and served from `/_img/`.

---

## Good to know


- **You publish when you push.** Saving in `/admin` writes files to your repo folder; review them in GitHub Desktop and push, then Cloudflare rebuilds + republishes within a couple of minutes.
- **The contact form** opens the visitor's email/WhatsApp — there's nothing to configure and no spam inbox to manage.
- **Builds re-optimize photos** each time (the `_img` folder isn't stored in git, it's rebuilt). That's why the first deploy takes a few minutes.
- **Repo size:** the photos make the repo large (~700MB). The first `git push` may take a while on a slow connection — that's normal, and only the first time.

## 3D explorer

Attach `3d.elsewhere.living` as a custom domain on the same Cloudflare Pages project before enabling the production links. The root opens the destination guide. Pages Functions serve the short destination paths from the existing map pages. The main site keeps the listing pages and all original URLs. For local development open `/island/explore/` or a short path such as `/bali`.
