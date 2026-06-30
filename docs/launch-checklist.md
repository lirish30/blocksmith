# Blocksmith Launch Checklist

> **Short operational runbook.** The full task list lives in
> [`implementation-roadmap.md` → Phase G](./implementation-roadmap.md#phase-g--launch-verification--deploy).
> This file is the standalone pre-launch ritual — the steps you walk on launch
> day, in order, with a human at the keyboard.

Estimated launch prep: 2–4 focused days after production accounts are ready.

Legend: 🧑 You = account, payment, or legal decision. 🤖 Agent = code/config work
an agent can do. 🤝 Together = agent prepares it, you complete the external step.

---

## 0. Current blockers

- [ ] 🤖 30 min — Run the production build and fix any failures.
      `pnpm lint && pnpm typecheck && pnpm test && pnpm build` — all four must
      exit successfully. _(Roadmap G1)_
- [ ] 🧑 2–4 hr — Replace starter Privacy and Terms with counsel-reviewed copy.
      `/privacy` and `/terms` must contain final legal text for paid customers.
      _(Roadmap F1)_

## 1. Accounts & prerequisites

- [ ] 🧑 45 min — Create production accounts for Vercel, Supabase (or another
      PostgreSQL host), Upstash (or another Redis host), Cloudflare R2 or S3,
      Clerk, Stripe, Sentry, and an email sender. Each dashboard accessible with
      billing enabled. _(Roadmap E1–E6)_
- [ ] 🧑 20 min — Choose the launch domain and confirm you can edit its DNS
      records.

## 2. Secrets & configuration

- [ ] 🤝 60 min — Create live environment variables in the hosting platform.
      Compare `.env.example` with every `process.env` usage; set live Clerk,
      Stripe, database, Redis, storage, AI, Sentry, and `NEXT_PUBLIC_APP_URL`
      values. Never paste live secrets into chat or commit them.
      _(Roadmap E1–E6)_
- [ ] 🤖 45 min — Confirm Prisma migrations apply cleanly to production
      PostgreSQL and document the backup schedule. _(Roadmap E1)_

## 3. Production services

- [ ] 🤝 45 min — Configure Clerk for the production domain and Google OAuth
      callback. Signup, login, verify, reset, and Google sign-in must work on
      the live domain. _(Roadmap E2)_
- [ ] 🤝 60 min — Switch Stripe to live mode, create products/prices, and
      configure webhooks. A real low-value purchase must create a subscription
      and a refund must succeed. _(Roadmap E5)_

## 4. Deploy the app

- [ ] 🤝 60–90 min — Deploy `apps/web` to Vercel and `apps/worker` to the
      selected worker host. The live URL must load and the worker must process a
      sample job. _(Roadmap G3)_
- [ ] 🤝 30 min — Connect the custom domain and confirm HTTPS (no browser
      security warnings). _(Roadmap G3)_

## 5. Pre-launch verification

- [ ] 🤖 90 min — Run the no-dead-ends flow. Walk
      [`screens-and-navigation.md` §7](./screens-and-navigation.md#7-no-dead-ends-checklist-acceptance)
      and report every failing route or button. Signup, billing, new project,
      preview, QA, export, account, team, docs, blog, privacy, and terms must
      all resolve. _(Roadmap C9, G4)_
- [ ] 🧑 45 min — Test as a real customer on desktop and phone. Sign up, pay,
      create a project, generate a theme, share the preview, approve, export,
      download, install on a clean WordPress site, and refund the payment.
      _(Roadmap G5)_

## 6. After launch

- [ ] 🤖 30 min — Confirm Sentry, logs, job dashboard, and cost dashboard. A
      test error must appear in Sentry and generation costs must be visible.
      _(Roadmap G6)_
- [ ] 🧑 30 min weekly — Review failed jobs, Stripe disputes, support emails,
      and AI costs. Establish a weekly operational routine before customer
      volume grows.
