# رد ذكي — RaddAI ⚡

> AI customer-service agent for **Facebook Messenger** & **Instagram DMs** that replies to customers in natural **Egyptian Arabic** — like a real, friendly employee, never like a bot.

A production-ready MVP built on 100% free-tier-friendly infrastructure:

| Layer | Tech |
|---|---|
| Framework | Next.js (App Router) + TypeScript + Tailwind CSS — Arabic RTL dashboard with dark/light mode |
| Auth & Database | Supabase (PostgreSQL + Supabase Auth + RLS) |
| AI | Google Gemini `gemini-2.5-flash` via `@google/genai` |
| Messaging | Meta Graph API `v21.0` + one unified webhook for Messenger & Instagram |
| Hosting | Cloudflare Workers via the OpenNext adapter (`@opennextjs/cloudflare`) |

## Features

- **Arabic RTL dashboard** (login/register via Supabase Auth, dark/light mode).
- **One-click Page connect (OAuth)** — زر «ربط صفحة فيسبوك» بيستخدم Facebook Login for Business: صاحب البيزنس بيوافق على فيسبوك والتطبيق بيحفظ Page ID + Instagram Business Account ID + توكن صفحة طويل الأمد لوحده، ويشترك في الصفحة (`subscribed_apps`) عشان الرسايل توصل.
- **Channels configuration (manual fallback)** — لو الـ OAuth مش متظبط، لسه فيه حقول يدوية: Facebook Page ID، Instagram Business Account ID، توكن واحد مشترك، ومفاتيح تشغيل منفصلة للفيسبوك والإنستجرام.
- **Privacy Policy + Data Deletion pages** (`/privacy`, `/data-deletion`) بالعربي والإنجليزي — شرط أساسي لميتا.
- **Business Knowledge Base** — products/services, prices, address, working hours, shipping, FAQs + optional tone-of-voice notes ("ودود وشبابي" / "رسمي ومحترم").
- **Test Agent chat box** — chat with the AI inside the dashboard using your saved knowledge base before going live.
- **Recent Conversations log** — latest customer messages & AI replies tagged with the Facebook/Instagram icon.
- **Unified Meta webhook** (`/api/webhook`) — verification + event handling for `object === "page"` and `object === "instagram"`, echo/duplicate filtering, per-platform bot toggle, last-6-messages memory, `typing_on` + a human-like 3–4s pause, and replies sent back through `graph.facebook.com/v21.0/me/messages`.
- **Hardcoded Egyptian Arabic persona** (`lib/prompts.ts`) — the agent never admits to being an AI and never invents prices/details it doesn't know.

## Project structure

```
.
├── app
│   ├── api
│   │   ├── meta/oauth/start/route.ts     # بيودّي لصفحة موافقة فيسبوك
│   │   ├── meta/oauth/callback/route.ts  # code → توكن → حفظ الصفحة + اشتراك
│   │   ├── test-chat/route.ts      # Test Agent chat API (auth + RLS)
│   │   └── webhook/route.ts        # Unified Meta webhook (GET verify + POST)
│   ├── auth/callback/route.ts      # Supabase email-confirmation callback
│   ├── dashboard
│   │   ├── actions.ts              # Server Actions (save channels / knowledge)
│   │   └── page.tsx                # Dashboard (server-rendered)
│   ├── dashboard/connect/page.tsx   # اختيار الصفحة لما يكون فيه أكتر من واحدة
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── privacy/page.tsx            # سياسة الخصوصية (AR + EN)
│   ├── data-deletion/page.tsx      # حذف البيانات (AR + EN)
│   ├── globals.css
│   ├── layout.tsx                  # RTL + theme bootstrap
│   └── page.tsx                    # Landing page
├── components                      # Dashboard UI (forms, test chat, log, icons…)
├── lib
│   ├── gemini.ts                   # Gemini AI service (gemini-2.5-flash)
│   ├── meta.ts                     # Meta Graph API client (send + typing_on)
│   ├── meta-oauth.ts               # Facebook Login (OAuth): توكن، صفحات، اشتراك
│   ├── meta-connect.ts             # حفظ الصفحة في channels + كوكيز الربط
│   ├── prompts.ts                  # Hardcoded Egyptian Arabic system prompt
│   ├── supabase/                   # browser / server / service-role / middleware clients
│   └── utils.ts
├── middleware.ts                   # Session refresh + route protection
├── open-next.config.ts             # OpenNext for Cloudflare config
├── wrangler.jsonc                  # Cloudflare Worker config
├── supabase/schema.sql             # Full SQL schema (tables + RLS + indexes)
├── DEPLOYMENT.md                   # Cloudflare + Meta webhook setup guide
└── .env.local.example              # All required environment variables
```

## Quick start (local)

```bash
npm install
cp .env.local.example .env.local   # fill in all 5 variables
# create the DB tables: paste supabase/schema.sql into the Supabase SQL editor
npm run dev
```

Then follow **[DEPLOYMENT.md](./DEPLOYMENT.md)** to deploy on **Cloudflare Workers** and connect the webhook URL in Meta for Developers (Messenger + Instagram).

## How the webhook works

The route returns `200` to Meta **immediately**, then finishes the slow work in the
background via Next.js `after()` — which OpenNext maps to Cloudflare `ctx.waitUntil()`.
This keeps the Worker alive (≤30s) to complete the reply while Meta never sees a timeout,
so it won't redeliver the event (the old cause of duplicate replies).

```
Customer message
   └─▶ Meta ──POST /api/webhook──▶ RaddAI
         0. respond 200 instantly, then run steps 1–8 in the background (waitUntil)
         1. ignore echoes / duplicates (by `mid`) / non-message events
         2. find channel by recipient ID (Page ID or IG Account ID)
         3. stop if that platform's bot toggle is OFF
         4. load last 6 messages (memory) for sender + platform
         5. send typing_on, wait 3–4s (human-like)
         6. Gemini (system prompt + knowledge base + tone + history)
         7. save customer msg + AI reply to Supabase
         8. reply via POST graph.facebook.com/v21.0/me/messages
```

## Security notes

- `SUPABASE_SERVICE_ROLE_KEY` is **server-only** (webhook) and never sent to the browser.
- All dashboard data access goes through Supabase RLS (`auth.uid() = user_id`).
- The Page Access Token is stored in the `channels` table and is only readable by its owner (RLS) or the webhook (service role).
- The webhook verifies Meta's `hub.verify_token` against `META_VERIFY_TOKEN` on GET.