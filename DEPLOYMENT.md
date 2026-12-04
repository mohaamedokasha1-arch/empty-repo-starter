# RaddAI — Deployment Guide (Cloudflare)

Step-by-step instructions to deploy on **Cloudflare Workers** and connect the webhook in
**Meta for Developers** (Facebook Messenger + Instagram DMs).

This app is deployed with the official **OpenNext for Cloudflare** adapter
(`@opennextjs/cloudflare`), which runs the full Next.js App Router on Cloudflare's
`workerd` runtime. The build has been verified to produce `.open-next/worker.js` and to
serve all routes (including the unified `/api/webhook`) on the Workers runtime.

---

## 0) What you need

- A **Cloudflare** account (free tier works) — https://dash.cloudflare.com
- A **Supabase** account (free tier) — https://supabase.com
- A **Google** account for the Gemini API key (free tier) — https://aistudio.google.com/apikey
- A **Meta developer** account — https://developers.facebook.com
- A Facebook **Page** and an **Instagram Business account linked to that Page**
  (Instagram app → Settings → Account type → switch to professional/business, then
  Page Settings → Linked Accounts → Instagram → Connect).

---

## 1) Supabase (database + auth)

1. Create a new project at https://supabase.com.
2. **SQL Editor → New query**, paste the entire contents of
   [`supabase/schema.sql`](./supabase/schema.sql), and **Run**.
   This creates the `channels` and `messages` tables with indexes + RLS policies.
3. **Project Settings → API** → copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` *(secret — never commit)*
4. (Optional, easier testing) **Authentication → Providers → Email** → turn **Confirm email**
   off so new accounts get a session immediately. Leave it on in production — the app
   handles the confirmation link via `/auth/callback`.

## 2) Google Gemini (AI)

1. https://aistudio.google.com/apikey → **Create API key** (free) → `GEMINI_API_KEY`.
   The app uses the free `gemini-2.5-flash` model.

## 3) Meta for Developers (Pages + Instagram)

1. https://developers.facebook.com/ → **Create App** → type **Business**.
2. Add the **Messenger** and **Webhooks** products (and **Instagram** if listed separately).
3. **Get IDs & token** (use [Graph API Explorer](https://developers.facebook.com/tools/explorer/)):
   - `GET /me/accounts` → your **Page ID** + a Page Access Token.
   - The Page also returns `instagram_business_account.id` → your **Instagram Business Account ID**.
   - Exchange for a long-lived token (see Meta docs "Long-lived access tokens").
4. **Pick a Verify Token** — any random string, e.g. `raddai-verify-2025`. This exact
   value becomes `META_VERIFY_TOKEN`.

---

### 3b) One-click Page connect (OAuth) — "ربط الصفحة بضغطة واحدة"

بدل ما كل صاحب بيزنس يجيب Page ID وتوكن بإيده، التطبيق فيه زرار **«ربط صفحة فيسبوك»**
بيستخدم Facebook Login for Business. بعد الموافقة بيحفظ لوحده: Page ID، الـ
Instagram Business Account ID المرتبط بالصفحة، وتوكن صفحة طويل الأمد — وكمان
بيشترك التطبيق في الصفحة (`subscribed_apps`) عشان الـ webhook يوصل.

**١) في Meta App Dashboard → App settings → Basic:**
- **App ID** → `META_APP_ID`
- **App secret** (Show) → `META_APP_SECRET`
- **Privacy Policy URL:** `https://<worker>.<subdomain>.workers.dev/privacy`
- **Data Deletion Instructions URL:** `https://<worker>.<subdomain>.workers.dev/data-deletion`
- **App domains:** `<subdomain>.workers.dev`

**٢) في Meta App Dashboard → Facebook Login for Business → Settings:**
- **Valid OAuth Redirect URIs:** `https://<worker>.<subdomain>.workers.dev/api/meta/oauth/callback`
- **Client OAuth Login / Web OAuth Login:** On
- **Enforce HTTPS:** On

**٣) الصلاحيات المطلوبة (Permissions and features):**
`pages_show_list`, `pages_read_engagement`, `pages_manage_metadata`,
`pages_messaging`, `business_management`, `instagram_basic`,
`instagram_manage_messages`.

> في وضع Development التطبيق بيشتغل لصفحات الأدمن/المطوّرين/التسترات بس.
> الصلاحيات المتقدمة (`pages_messaging`, `instagram_manage_messages`,
> `pages_manage_metadata`) بتحتاج App Review + Business Verification قبل Live.

**٤) على Cloudflare:** ضيف `META_APP_ID` كـ Variable، و`META_APP_SECRET` كـ Secret
(وبتستخدم كمان للتحقق من توقيع الـ webhook `X-Hub-Signature-256`).

---

## 4) Deploy on Cloudflare

There are two ways. **Option A (Git-based) is recommended** because the dashboard sets
environment variables once and makes them available at both build and runtime.

### Option A — Cloudflare Workers Builds (connect your Git repo) ✅ recommended

1. Push this repository to GitHub.
2. Cloudflare dashboard → **Workers & Pages → Create → Workers → Connect to Git**
   (import `mohaamedokasha1-arch/empty-repo-starter` or your fork).
3. In the build settings:
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
4. Under **Settings → Variables / Secrets**, add:

   | Name | Type | Value |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | **Variable (plaintext)** | your Supabase URL — needed at build (client inlining) *and* runtime |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Variable (plaintext)** | your anon key — same, public by design |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Secret (encrypted)** | your service-role key — server/webhook only |
   | `GEMINI_API_KEY` | **Secret (encrypted)** | your Gemini key — runtime only |
   | `META_VERIFY_TOKEN` | **Secret (encrypted)** | your verify string — runtime only |
   | `META_APP_ID` | **Variable (plaintext)** | App ID — needed by the one-click connect |
   | `META_APP_SECRET` | **Secret (encrypted)** | App secret — OAuth code exchange + webhook signature check |

   > The two `NEXT_PUBLIC_*` values are inlined into the browser bundle at **build** time,
   > so they must be present when the build runs. Plaintext "Variables" in Workers Builds are
   > available at both build and runtime, which is exactly what they need. The other three are
   > runtime-only, so "Secrets" is the safe choice.
5. **Save and Deploy.** Your app goes live at `https://raddai.<your-subdomain>.workers.dev`
   (the exact URL is shown on the Worker page).

### Option B — Deploy from your local machine (Wrangler CLI)

```bash
npm install
npx wrangler login                 # opens browser to authorize Cloudflare

# 1) Build-time values (inlined into the client bundle). Create .env.production:
#    NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
#    NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
#    (.env* files are git-ignored)

# 2) Runtime secrets on the Worker (server-side only):
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put META_VERIFY_TOKEN
#    The two NEXT_PUBLIC_* values must ALSO exist at runtime for server code, so set them here too:
npx wrangler secret put NEXT_PUBLIC_SUPABASE_URL
npx wrangler secret put NEXT_PUBLIC_SUPABASE_ANON_KEY

# 3) Build + deploy in one shot:
npm run cf:deploy                  # = opennextjs-cloudflare build && opennextjs-cloudflare deploy
```

Your webhook URL is then `https://<worker-name>.<your-subdomain>.workers.dev/api/webhook`.

### Local preview of the Cloudflare build (optional)

```bash
npm run cf:build       # produces .open-next/worker.js
npx wrangler dev --ip 0.0.0.0 --port 3000   # runs it on the real workerd runtime
```
Runtime secrets for `wrangler dev` can be put in a local `.dev.vars` file
(`NAME=value`, one per line — git-ignored).

---

## 5) Connect the webhook in Meta (do this for BOTH platforms)

After deploying, your webhook URL is:
**`https://<worker>.<subdomain>.workers.dev/api/webhook`**

### Messenger
1. App Dashboard → **Messenger → Settings** → generate/subscribe a **Page Access Token**
   (permissions: `pages_messaging`, `pages_show_list`, `pages_read_engagement`).
2. **Webhooks → Messenger → Edit subscription**:
   - **Callback URL:** your `.../api/webhook`
   - **Verify token:** the same value as `META_VERIFY_TOKEN`
   - **Verify and Save** (Meta calls `GET /api/webhook`; our handler checks
     `hub.mode` / `hub.verify_token` and returns `hub.challenge`).
   - Subscribe to the field: **`messages`**.

### Instagram
1. App Dashboard → **Instagram → Webhooks** (or **Webhooks → Instagram**).
2. Same **Callback URL** + **Verify token** → Verify and Save.
3. Subscribe to the field: **`messages`**.
4. Ensure your Instagram **Business/Creator account is connected to the Page** and the
   app subscription covers it.

> 💡 One `/api/webhook` endpoint serves both platforms — it detects
> `body.object === "page"` (Messenger) vs `body.object === "instagram"` (DMs) and routes.

---

## 6) Go live 🚀

1. Open your Workers URL → **Create an account** → log in.
2. **إعدادات القنوات:** paste the **Facebook Page ID** and/or **Instagram Business Account ID**,
   paste the **Page Access Token**, flip the **بوت فيسبوك / بوت إنستجرام** toggles ON, save.
3. **قاعدة معرفة البيزنس:** add products, prices, address, working hours, shipping, FAQs
   (+ optional tone notes like "ودود وشبابي"), save.
4. **شات تجريبي:** chat with the agent to test replies before going live.
5. Message your Page/IG — the agent replies in Egyptian Arabic after a natural "typing…" pause.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Meta says "Verification failed" | The **Verify token** in Meta ≠ `META_VERIFY_TOKEN` secret. They must match exactly (case-sensitive). Re-set the secret and redeploy. |
| `NEXT_PUBLIC_SUPABASE_URL is undefined` at runtime | You set it only for the build. On Workers it must also be a **runtime** Variable/Secret (see step 4). |
| Build fails: "Cannot find module '@opennextjs/cloudflare'" | Make sure dev dependencies are installed (`npm install` — not `--production`) and the build command is `npx opennextjs-cloudflare build`. |
| Bot doesn't reply on Messenger | Page ID matches exactly; **بوت فيسبوك** toggle ON; token has `pages_messaging`; subscribed to `messages`. |
| Bot doesn't reply on Instagram | IG account is **Business/Creator** and linked to the Page; IG Account ID matches; **بوت إنستجرام** ON; token includes `instagram_manage_messages`. |
| Webhook times out / Meta retries | Already handled: the handler returns `200` immediately and finishes the slow work (typing indicator + 3–4s pause + Gemini + Graph send) in the background via `after()` → Cloudflare `ctx.waitUntil()` (30s window). Duplicate redeliveries are also deduped by Meta `mid`. |
| Duplicated replies | Shouldn't happen — the webhook dedupes by Meta `mid`. If you changed the schema after deploying, re-run `supabase/schema.sql`. |

## Free-tier notes

- **Cloudflare Workers free:** 100,000 requests/day. The webhook's 3–4s pause is I/O wait
  (not CPU), so it's cheap. Fine for MVP traffic.
- **Gemini free tier:** limited requests/min & /day on `gemini-2.5-flash` — check current quotas.
- **Supabase free:** 500 MB — plenty for chat logs; prune old rows eventually.