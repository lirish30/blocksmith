# Blocksmith Launch Checklist

Blocksmith is a Next.js, Clerk, Stripe, PostgreSQL, Redis, S3-compatible storage,
and worker-based web app for selling and generating exportable WordPress themes.
Estimated launch prep: 2-4 focused days after production accounts are ready.

Legend: 🧑 You = account, payment, or legal decision. 🤖 Agent = code/config work
an agent can do. 🤝 Together = agent prepares it, you complete the external step.

## 0. Current Blockers

- [ ] 🤖 30 min - Run the production build and fix any failures.

  > Prompt: "Run pnpm lint, pnpm typecheck, pnpm test, and pnpm build. Fix only failures that block production launch."
  > You'll know it worked when all four commands exit successfully.

- [ ] 🧑 2-4 hr - Replace starter Privacy and Terms pages with counsel-reviewed copy.
      You'll know it worked when `/privacy` and `/terms` contain final legal text for paid customers.

## 1. Accounts And Prerequisites

- [ ] 🧑 45 min - Create production accounts for Vercel, Supabase or another PostgreSQL host, Upstash or another Redis host, Cloudflare R2 or S3, Clerk, Stripe, Sentry, and an email sender.
      You'll know it worked when each provider dashboard is accessible with billing enabled.

- [ ] 🧑 20 min - Choose the launch domain.
      DNS means the address book that points your domain name at your app server.
      You'll know it worked when you own the domain and can edit its DNS records.

## 2. Secrets And Configuration

- [ ] 🤝 60 min - Create live environment variables in the hosting platform.
      Environment variables are settings stored outside code, used for secrets like API keys.

  > Prompt: "Compare `.env.example` with every `process.env` usage and produce the exact production env var checklist without exposing secret values."
  > You'll know it worked when the host has live Clerk, Stripe, database, Redis, storage, AI, Sentry, and app URL values configured.

- [ ] 🧑 20 min - Never paste live secrets into chat or commit them.
      You'll know it worked when secrets exist only in provider dashboards and hosting environment settings.

## 3. Production Services

- [ ] 🤝 45 min - Configure Clerk for the production domain and Google OAuth callback.
      You'll know it worked when signup, login, verify, reset, and Google sign-in work on the live domain.

- [ ] 🤝 60 min - Switch Stripe to live mode, create products/prices, and configure webhooks.
      A webhook is a way for Stripe to notify Blocksmith when checkout or billing changes.
      You'll know it worked when a real low-value purchase creates a subscription and a refund succeeds.

- [ ] 🤖 45 min - Confirm database migrations and backups.
  > Prompt: "Verify Prisma migrations apply cleanly to production PostgreSQL and document the backup schedule."
  > You'll know it worked when migrations run once and backups are visible in the database provider.

## 4. Deploy The App

- [ ] 🤝 60-90 min - Deploy `apps/web` to Vercel and `apps/worker` to the selected worker host.

  > Prompt: "Prepare Vercel and worker deploy settings for this monorepo, including build commands, output paths, and required env vars."
  > You'll know it worked when the live URL loads and the worker processes a sample job.

- [ ] 🤝 30 min - Connect the custom domain and confirm HTTPS.
      HTTPS is the secure lock shown by browsers.
      You'll know it worked when the production domain loads without browser security warnings.

## 5. Pre-Launch Verification

- [ ] 🤖 90 min - Run the no-dead-ends flow.

  > Prompt: "Walk the Blocksmith Phase 5 no-dead-ends checklist in docs/screens-and-navigation.md and report every failing route or button."
  > You'll know it worked when signup, billing, new project, preview, QA, export, account, team, docs, blog, privacy, and terms all resolve.

- [ ] 🧑 45 min - Test as a real customer.
      Sign up, pay, create a project, generate a theme, share `/p/demo-interior`, approve, export, download, and refund the payment.
      You'll know it worked when the journey succeeds on desktop and phone.

## 6. After Launch

- [ ] 🤖 30 min - Confirm Sentry, logs, job dashboard, and cost dashboard.

  > Prompt: "Verify production errors, API logs, generation job status, and generation cost reporting are visible from provider dashboards."
  > You'll know it worked when a test error appears in Sentry and generation costs are visible.

- [ ] 🧑 30 min weekly - Review failed jobs, Stripe disputes, support emails, and AI costs.
      You'll know it worked when there is a weekly operational routine before customer volume grows.
