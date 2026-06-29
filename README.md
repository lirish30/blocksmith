# Blocksmith - AI WordPress Theme Studio

> **Chat your way from brief, Figma, assets, and plugin needs to a clean, production-ready WordPress theme.**

Blocksmith is a chat-first AI WordPress theme studio for freelancers and small agencies. It turns a client brief, Figma file, brand assets, and plugin requirements into a clean, exportable, **native WordPress theme** — with a live in-browser preview, a generated design system, multi-agent QA, and client-ready handoff docs.

## 🚀 Features

- **Brief Intake**: Paste client briefs, upload Figma files, and specify requirements
- **AI Design Generation**: Generate 3 distinct design directions with AI
- **Live Preview**: Instant WordPress Playground preview of generated themes
- **Chat-based Editing**: Refine themes by chatting with the AI
- **Multi-Agent QA**: Automated checks for accessibility, performance, SEO, security, and WordPress standards
- **Professional Export**: Generate theme ZIP, companion plugin, install guides, and QA reports
- **GitHub Integration**: Push themes directly to GitHub repositories
- **Client Preview**: Share expiring preview links with clients

## 🏗️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Node.js, TypeScript
- **Database**: PostgreSQL (with Prisma ORM)
- **Authentication**: Clerk
- **Payments**: Stripe
- **AI**: Anthropic Claude
- **File Storage**: S3-compatible (AWS S3, Cloudflare R2, etc.)
- **Job Queue**: Redis-based workers
- **Preview**: WordPress Playground

## 📋 Prerequisites

- Node.js 20+
- pnpm
- PostgreSQL
- Redis
- AWS S3 or compatible storage

## 🔧 Installation

1. Clone the repository:

```bash
git clone https://github.com/lirish30/blocksmith.git
cd blocksmith
```

2. Install dependencies:

```bash
pnpm install
```

3. Copy the environment file and configure your settings:

```bash
cp .env.example .env
```

4. Update the `.env` file with your actual configuration values

5. Run database migrations:

```bash
pnpm --filter @blocksmith/db db:migrate
```

6. Start the development server:

```bash
pnpm dev
```

## 🏗️ Monorepo Structure

```
apps/
├── web/          # Next.js frontend application
└── worker/       # Background job processors

packages/
├── ai/           # AI agents and prompts
├── components/   # Curated component library
├── db/           # Database client and schema
├── env/          # Environment configuration
├── github/       # GitHub API integration
├── jobs/         # Job definitions
├── qa/           # Quality assurance tools
├── theme-engine/ # WordPress theme generator
├── types/        # Shared TypeScript types
└── ui/           # Design system components
```

## 🚀 Development

- Run the development server: `pnpm dev`
- Build the application: `pnpm build`
- Run type checking: `pnpm typecheck`
- Run linting: `pnpm lint`
- Run tests: `pnpm test`

## 🌟 Key Concepts

- **Figma-first Design**: All UI work pulls from live Figma designs
- **Design System**: Strict adherence to design tokens and components
- **Production Focus**: Generated themes are production-ready WordPress themes, not page builder exports
- **Client Handoff**: Professional deliverables including install guides and QA reports
- **No Vendor Lock-in**: Export clean, native WordPress themes

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ for WordPress professionals who want to deliver custom themes 5× faster without surrendering ownership to a page builder.

**Export the theme. Own the code. Keep the client.**
