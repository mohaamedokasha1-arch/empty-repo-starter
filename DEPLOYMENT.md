# RaddAI — Deployment & Meta Setup Guide

Step-by-step instructions to deploy on **Vercel** and connect the webhook in **Meta for Developers** (Facebook Messenger + Instagram DMs).

---

## 0) What you need

- A **Supabase** account (free tier) — https://supabase.com
- A **Google** account for the Gemini API key (free tier works) — https://aistudio.google.com/apikey
- A **Meta developer** account — https://developers.facebook.com
- A **Vercel** account (free Hobby tier) — https://vercel.com
- A Facebook **Page** and an **Instagram Business account linked to that Page**
  (Instagram app → Settings → Account type → Switch to professional/business account, then
  Page Settings → Linked Accounts → Instagram → Connect).

---

## 1) Supabase (database + auth)

1. Create a new project at https://supabase.com.
2. Go to **SQL Editor → New query**, paste the entire contents of
   [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   This creates the `channels` and `messages` tables with indexes + RLS policies.
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` *(keep it secret!)*
4. (Optional, for easier testing) **Authentication → Providers → Email** →
   turn **Confirm email** off, so new accounts get a session immediately.
   (Leave it on in production — the app handles the confirmation link via `/auth/callback`.)

## 2) Google Gemini (AI)

1. Open https://aistudio.google.com/apikey.
2. Click **Create API key** (free) → copy it → `GEMINI_API_KEY`.
   The app uses the free `gemini-2.5-flash` model.

## 3) Meta for Developers (Pages + Instagram)

1. Go to https://developers.facebook.com/agents → **Create App** → type **Business**.
2. Add the **Messenger** product and the **Webhooks** product (and **Instagram** if shown separately).
3. **Get your IDs & token** (use [Graph API Explorer](https://developers.facebook.com/tools/explorer/)):
   - `GET /me/accounts` → returns your **Page ID** and a Page Access Token.
   - The Page object also returns `instagram_business_account.id` → your **Instagram Business Account ID**.
   - For a long-lived token, exchange it via `GET /oauth/access_token` with
     `fb_exchange_token` (see Meta docs "Long-lived access tokens"), then store it in the dashboard.
4. **Choose a Verify Token** — any random string you like, e.g. `raddai-verify-2025`.
   This exact value goes into `META_VERIFY_TOKEN`.

## 4) Deploy on Vercel

1. Push this repository to GitHub.
2. On https://vercel.com → **Add New… → Project** → import the repo.
   (Framework preset: Next.js — no build changes needed.)
3. Under **Environment Variables**, add all five:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `META_VERIFY_TOKEN`
4. Click **Deploy** and wait for the build. Your app lives at
   `https://<your-app>.vercel.app`.
5. The webhook URL is therefore: **`https://<your-app>.vercel.app/api/webhook`**

## 5) Connect the webhook in Meta (do this for BOTH platforms)

After Vercel deploys:

### Messenger
1. App Dashboard → **Messenger → Settings**.
2. Generate/subscribe a **Page Access Token** for your Page
   (permissions: `pages_messaging`, `pages_show_list`, `pages_read_engagement`).
3. Go to **Webhooks → Messenger → Edit subscription**:
   - **Callback URL:** `https://<your-app>.vercel.app/api/webhook`
   - **Verify token:** the same value as `META_VERIFY_TOKEN`
   - Click **Verify and Save** (Meta calls `GET /api/webhook` — our handler checks
     `hub.mode` / `hub.verify_token` and returns `hub.challenge`).
   - Subscribe to the field: **`messages`**.

### Instagram
1. App Dashboard → **Instagram → Webhooks** (or **Webhooks → Instagram**).
2. Same **Callback URL** and **Verify token**, verify & save.
3. Subscribe to the field: **`messages`**.
4. Make sure your Instagram **Business/Creator account is connected to the Page**,
   and the app subscription covers that account
   (App Dashboard → App roles / Instagram → add your IG account if prompted).

> 💡 The same `/api/webhook` endpoint serves both platforms — it detects
> `body.object === "page"` (Messenger) vs `body.object === "instagram"` (DMs)
> and routes accordingly.

## 6) Go live 🚀

1. Open your Vercel URL → **Create an account** → log in.
2. **إعدادات القنوات:** paste the **Facebook Page ID** and/or **Instagram Business
   Account ID**, paste the **Page Access Token**, flip the **بوت فيسبوك / بوت إنستجرام**
   toggles ON, and save.
3. **قاعدة معرفة البيزنس:** write your products, prices, address, working hours,
   shipping and FAQs (+ optional tone notes like "ودود وشبابي"), and save.
4. **شات تجريبي:** chat with the agent to test replies before going live.
5. Send a real message to your Page/IG — the agent replies in Egyptian Arabic
   after a natural "typing…" pause. Watch it in **أحدث المحادثات**.

## Local development

```bash
npm install
cp .env.local.example .env.local   # fill in the 5 variables
npm run dev                        # http://localhost:3000
```

To receive real Meta webhooks locally, expose port 3000 with a tunnel
(e.g. `ngrok http 3000` or `cloudflared tunnel --url http://localhost:3000`)
and use `https://<tunnel-url>/api/webhook` as the Callback URL in Meta.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Meta says "Verification failed" | The **Verify token** in Meta ≠ `META_VERIFY_TOKEN` in Vercel env. They must match exactly (case-sensitive), then redeploy/respin. |
| Bot doesn't reply on Messenger | Check the Page ID matches exactly; the **بوت فيسبوك** toggle is ON; the token has `pages_messaging`; you subscribed to the `messages` field. |
| Bot doesn't reply on Instagram | IG account must be **Business/Creator** and linked to the Page; the IG Account ID matches; **بوت إنستجرام** is ON; token includes `instagram_manage_messages`. |
| Replies never arrive in Vercel logs | The webhook URL wasn't saved/subscribed after verification, or the app is in Development Mode and the sender isn't a tester/admin of the app. |
| Duplicate replies | Shouldn't happen — the webhook dedupes by Meta `mid`. If you changed the schema after deploying, re-run `supabase/schema.sql`. |

## Free-tier limits (good to know)

- **Gemini free tier:** ~10–20 requests/min & ~250/day on `gemini-2.5-flash` (check current quotas) — fine for MVP traffic.
- **Vercel Hobby:** generous for an MVP; the webhook route sets `maxDuration = 60` for the typing pause + AI call.
- **Supabase free:** 500 MB database — more than enough for chat logs; consider pruning old rows eventually.