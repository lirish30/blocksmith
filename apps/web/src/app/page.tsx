"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Figma,
  Menu,
  MessageCircle,
  Paperclip,
  Sparkles,
  Eye,
  Download,
  Palette,
  ShieldCheck,
  Globe,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@blocksmith/ui";

const niches = [
  "Interior design firm",
  "Law firm website",
  "Restaurant & dining",
  "Portfolio agency",
  "Med spa & wellness"
];

const steps = [
  [
    "01",
    "Brief or Import",
    "Paste a client brief, upload Figma, drop in assets or screenshots."
  ],
  [
    "02",
    "AI Plans the Theme",
    "Blocksmith proposes sitemap, architecture, design direction, CPTs, and plugin stack."
  ],
  [
    "03",
    "Generate & Preview",
    "Theme generates in seconds with real WordPress running in-browser."
  ],
  [
    "04",
    "Refine by Chat",
    "Chat to update any section, style, page, or component. Visual selection too."
  ],
  [
    "05",
    "QA & Score",
    "Review Theme Health Score across design, accessibility, performance, SEO."
  ],
  [
    "06",
    "Export & Handoff",
    "Download theme zip, GitHub repo, client editor guide, and QA report."
  ]
] as const;

const features = [
  {
    icon: MessageCircle,
    title: "Chat-First Workflow",
    description:
      "Describe your project in plain language. Blocksmith plans the architecture, proposes directions, and generates a full block theme — no code required."
  },
  {
    icon: Eye,
    title: "Live Browser Preview",
    description:
      "Real WordPress running via Playground. Click pages, inspect elements, and approve sections directly in the browser without leaving the app."
  },
  {
    icon: Palette,
    title: "AI Theme Generator",
    description:
      "Blocksmith assembles parameterized block patterns, theme.json tokens, FSE templates, and editor styles from your brand and brief."
  },
  {
    icon: ShieldCheck,
    title: "Theme Health Score",
    description:
      "Automatic QA across design quality, WP standards, accessibility, performance, and SEO — with one-click fixes for flagged issues."
  },
  {
    icon: Download,
    title: "Export & Handoff",
    description:
      "Download a clean theme zip, GitHub repo, companion plugin, install guide, client editor guide, and QA report — all in one click."
  },
  {
    icon: Globe,
    title: "Client Preview Links",
    description:
      "Share a signed, expiring Playground preview link with your client. They see the theme live — no login, no install, no friction."
  }
] as const;

type PricingPlan = {
  name: string;
  price: string;
  period: string;
  tagline: string;
  cta: string;
  ctaVariant: "ghost" | "primary";
  highlighted?: boolean;
  features: readonly string[];
};

const plans: PricingPlan[] = [
  {
    name: "Free",
    price: "$0",
    period: "",
    tagline: "Explore without limits",
    cta: "Start free",
    ctaVariant: "ghost",
    features: [
      "1 project",
      "Limited generations",
      "Browser preview",
      "Community templates"
    ]
  },
  {
    name: "Solo",
    price: "$39",
    period: "/mo",
    tagline: "For independent professionals",
    cta: "Start Solo",
    ctaVariant: "ghost",
    features: [
      "5 active projects",
      "20 generations/mo",
      "Theme zip export",
      "Basic QA report",
      "WP Playground preview"
    ]
  },
  {
    name: "Pro",
    price: "$79",
    period: "/mo",
    tagline: "For agencies & power users",
    cta: "Start Pro",
    ctaVariant: "primary",
    highlighted: true,
    features: [
      "20 active projects",
      "100 generations/mo",
      "Figma import",
      "GitHub export",
      "Advanced QA",
      "Client preview links",
      "Version history"
    ]
  },
  {
    name: "Agency",
    price: "$199",
    period: "/mo",
    tagline: "For studios & teams",
    cta: "Start Agency",
    ctaVariant: "ghost",
    features: [
      "Unlimited projects",
      "Unlimited generations",
      "Team seats",
      "Private component library",
      "White-label previews",
      "Priority support"
    ]
  }
];

export default function MarketingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [brief, setBrief] = useState("");

  const signupHref = brief.trim()
    ? `/signup?brief=${encodeURIComponent(brief.trim())}`
    : "/signup";

  return (
    <main className="min-h-screen overflow-hidden bg-bs-bg text-bs-text-primary">
      {/* Radial hero glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[980px] w-[1180px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_18%,rgba(90,154,224,0.18)_0%,rgba(90,154,224,0.06)_34%,transparent_68%)] blur-2xl" />

      {/* Nav */}
      <nav className="relative z-10 mx-auto max-w-[1200px] px-6 text-sm">
        <div className="flex h-14 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-md font-semibold"
          >
            <span className="flex size-7 items-center justify-center rounded-bs bg-bs-accent-gradient text-[12px] text-white">
              ✦
            </span>
            <span>Blocksmith</span>
          </Link>
          <div className="hidden items-center gap-1 text-md text-white/40 md:flex">
            <a className="px-4 py-1.5" href="#features">
              Features
            </a>
            <Link className="px-4 py-1.5" href="/pricing">
              Pricing
            </Link>
            <Link className="px-4 py-1.5" href="/docs">
              Docs
            </Link>
            <Link className="px-4 py-1.5" href="/blog">
              Blog
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-md text-bs-accent-light md:block"
            >
              Log in
            </Link>
            <Button
              asChild
              variant="primary"
              size="sm"
              className="hidden md:inline-flex"
            >
              <Link href="/signup">Start free</Link>
            </Button>
            <button
              className="flex size-8 items-center justify-center rounded-bs border border-white/10 text-white/50 md:hidden"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle menu"
              type="button"
            >
              {mobileNavOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
        {/* Mobile nav drawer */}
        {mobileNavOpen && (
          <div className="border-t border-white/08 bg-bs-bg pb-4 pt-2 md:hidden">
            <div className="flex flex-col gap-1 text-md text-white/50">
              <a
                className="px-2 py-2.5"
                href="#features"
                onClick={() => setMobileNavOpen(false)}
              >
                Features
              </a>
              <Link
                className="px-2 py-2.5"
                href="/pricing"
                onClick={() => setMobileNavOpen(false)}
              >
                Pricing
              </Link>
              <Link
                className="px-2 py-2.5"
                href="/docs"
                onClick={() => setMobileNavOpen(false)}
              >
                Docs
              </Link>
              <Link
                className="px-2 py-2.5"
                href="/blog"
                onClick={() => setMobileNavOpen(false)}
              >
                Blog
              </Link>
            </div>
            <div className="mt-3 flex flex-col gap-2 px-2">
              <Link href="/login" className="text-md text-bs-accent-light">
                Log in
              </Link>
              <Button
                asChild
                variant="primary"
                size="sm"
                className="w-full justify-center"
              >
                <Link href="/signup">Start free</Link>
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto flex max-w-[1200px] flex-col items-center px-5 pb-14 pt-[76px] text-center">
        <p className="inline-flex h-7 items-center rounded-bs-full border border-white/08 bg-white/[0.035] px-4 text-[11px] font-light text-white/55">
          AI WordPress Theme Studio
        </p>
        <h1 className="mt-7 max-w-[740px] text-[clamp(46px,4.45vw,64px)] font-light leading-[0.98] tracking-[0] text-white/85">
          Chat your way to a{" "}
          <span className="bg-[linear-gradient(135deg,#5a9ae0_0%,#9ec8f8_44%,#def0ff_100%)] bg-clip-text text-transparent">
            production-ready
          </span>{" "}
          WordPress theme.
        </h1>
        <p className="mt-6 max-w-[500px] text-sm font-light leading-[22px] text-white/38">
          Blocksmith turns a client brief, Figma file, and brand assets into a
          clean, exportable WordPress block theme — with live preview, QA, and
          handoff docs.
        </p>

        {/* Chat input */}
        <form
          className="mt-9 w-full max-w-[640px] rounded-[14px] border border-white/10 bg-white/[0.035] p-3 shadow-[0_24px_80px_rgba(0,0,0,0.42)]"
          action={signupHref}
        >
          <div className="flex min-h-14 items-center justify-between rounded-[10px] bg-black/15 px-5 text-left text-[13px] font-light text-white/35">
            <input
              aria-label="Describe your WordPress theme project"
              className="w-full bg-transparent text-[13px] font-light text-white/85 placeholder:text-white/35 focus:outline-none"
              name="brief"
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Describe your WordPress theme project..."
              type="text"
              value={brief}
            />
            <Button asChild variant="primary" size="icon" type="submit">
              <Link href={signupHref}>
                <ArrowUpRight size={15} />
              </Link>
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-2 pb-1 text-[12px] text-white/45">
            <Link
              className="inline-flex items-center gap-2 hover:text-bs-accent-light"
              href="/signup?intent=attach"
            >
              <Paperclip size={14} /> Attach brief
            </Link>
            <Link
              className="inline-flex items-center gap-2 hover:text-bs-accent-light"
              href="/signup?intent=figma"
            >
              <Figma size={14} /> Import Figma
            </Link>
            <Link
              className="ml-auto inline-flex items-center gap-2 hover:text-bs-accent-light"
              href="#how-it-works"
            >
              Any niche <ChevronDown size={14} />
            </Link>
          </div>
        </form>

        {/* Niche pills */}
        <div className="mt-5 flex max-w-[620px] flex-wrap justify-center gap-3">
          {niches.map((niche) => (
            <Link
              key={niche}
              href={`/signup?brief=${encodeURIComponent(niche)}`}
              className="rounded-full border border-white/10 bg-white/[0.035] px-4 py-1.5 text-[11px] font-light text-white/50 hover:border-bs-accent-tint-border hover:text-bs-accent-light"
            >
              {niche}
            </Link>
          ))}
        </div>

        {/* Early access badge */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-8 text-[12px] font-light text-white/35">
          <span>
            Now in early access — join the waitlist for priority access.
          </span>
        </div>
      </section>

      {/* Builder mockup */}
      <section className="relative z-10 mx-auto max-w-[1150px] px-0 pb-24">
        <BuilderMockup />
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1140px] px-5 pb-28">
        <div className="text-center">
          <p className="font-mono text-sm uppercase tracking-[0.08em] text-bs-accent-light">
            How it works
          </p>
          <h2 className="mt-5 text-4xl font-light text-bs-text-primary">
            From brief to browser preview{" "}
            <span className="text-white/45">
              <span className="[text-decoration:underline] [text-decoration-color:rgba(90,154,224,0.5)] [text-underline-offset:4px]">
                in minutes
              </span>
              {", not days."}
            </span>
          </h2>
        </div>
        <div className="mt-16 grid gap-px rounded-[14px] border border-white/08 bg-white/08 md:grid-cols-3">
          {steps.map(([number, title, copy]) => (
            <div
              key={number}
              className="bg-bs-bg p-8 first:rounded-tl-[14px] last:rounded-br-[14px] md:[&:nth-child(1)]:rounded-tl-[14px] md:[&:nth-child(3)]:rounded-tr-[14px] md:[&:nth-child(4)]:rounded-bl-[14px] md:[&:nth-child(6)]:rounded-br-[14px]"
            >
              <p className="font-mono text-2xl text-white/10">{number}</p>
              <h3 className="mt-5 text-md font-medium text-white/80">
                {title}
              </h3>
              <p className="mt-3 text-md font-light leading-6 text-white/40">
                {copy}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-[1140px] px-5 pb-28">
        <div className="text-center">
          <p className="font-mono text-sm uppercase tracking-[0.08em] text-bs-accent-light">
            Features
          </p>
          <h2 className="mt-5 text-4xl font-light text-bs-text-primary">
            Not another AI website builder. <br />
            <span className="text-white/45">
              A{" "}
              <span className="bg-[linear-gradient(135deg,#5a9ae0_0%,#9ec8f8_44%,#def0ff_100%)] bg-clip-text text-transparent">
                theme production studio
              </span>
              .
            </span>
          </h2>
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-[14px] border border-white/08 bg-white/[0.025] p-6"
            >
              <span className="flex size-8 items-center justify-center rounded-bs border border-bs-border bg-bs-surface-3 text-bs-accent">
                <Icon size={15} />
              </span>
              <h3 className="mt-5 text-md font-medium text-white/85">
                {title}
              </h3>
              <p className="mt-3 text-sm font-light leading-6 text-white/45">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-[1140px] px-5 pb-28">
        <div className="text-center">
          <p className="font-mono text-sm uppercase tracking-[0.08em] text-bs-accent-light">
            Pricing
          </p>
          <h2 className="mt-5 text-4xl font-light text-bs-text-primary">
            Priced for{" "}
            <span className="bg-[linear-gradient(135deg,#5a9ae0_0%,#9ec8f8_44%,#def0ff_100%)] bg-clip-text text-transparent">
              professionals
            </span>
            , <span className="text-white/45">not hobbyists.</span>
          </h2>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-[14px] border p-6 ${
                plan.highlighted
                  ? "border-bs-accent/30 bg-[rgba(90,154,224,0.07)]"
                  : "border-white/08 bg-white/[0.025]"
              }`}
            >
              <p className="text-md font-medium text-white/70">{plan.name}</p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-[36px] font-light text-white/90">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-sm text-white/40">{plan.period}</span>
                )}
              </div>
              <p className="mt-1 text-sm font-light text-white/40">
                {plan.tagline}
              </p>
              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 text-sm font-light text-white/65"
                  >
                    <Check size={13} className="shrink-0 text-bs-accent" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant={plan.ctaVariant}
                size="sm"
                className="mt-8 w-full justify-center"
              >
                <Link href={`/signup?plan=${plan.name.toLowerCase()}`}>
                  {plan.cta}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto mb-20 max-w-[1140px] overflow-hidden rounded-[20px] px-5">
        <div className="relative flex flex-col items-center overflow-hidden rounded-[20px] border border-bs-accent/20 bg-[radial-gradient(ellipse_at_50%_0%,rgba(90,154,224,0.28)_0%,rgba(90,154,224,0.06)_55%,transparent_100%)] px-8 py-20 text-center">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.5)_0%,transparent_70%)]" />
          <p className="relative font-mono text-sm uppercase tracking-[0.08em] text-bs-accent-light">
            Get started
          </p>
          <h2 className="relative mt-6 max-w-[640px] text-[clamp(32px,4vw,48px)] font-light leading-[1.1] tracking-[-0.01em] text-white/90">
            Build a custom WordPress theme{" "}
            <span className="bg-[linear-gradient(135deg,#5a9ae0_0%,#9ec8f8_44%,#def0ff_100%)] bg-clip-text text-transparent">
              in under 10 minutes
            </span>
            .
          </h2>
          <p className="relative mt-5 text-md font-light text-white/45">
            Export the theme. Own the code. Keep the client.
          </p>
          <Button
            asChild
            variant="primary"
            size="md"
            className="relative mt-8 px-6"
          >
            <Link href="/signup">
              Start building for free <ArrowUpRight size={14} />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/08 py-12">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-start justify-between gap-8 px-5">
          <div>
            <p className="text-md font-semibold">Blocksmith</p>
            <p className="mt-2 max-w-[220px] text-sm font-light text-white/40">
              AI WordPress theme studio for freelancers and agencies.
            </p>
          </div>
          <div className="flex flex-wrap gap-12 text-sm font-light text-white/45">
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-white/25">
                Product
              </p>
              <div className="space-y-2.5">
                <Link href="#features" className="block hover:text-white/70">
                  Features
                </Link>
                <Link href="/pricing" className="block hover:text-white/70">
                  Pricing
                </Link>
                <Link href="/docs" className="block hover:text-white/70">
                  Docs
                </Link>
                <Link href="/blog" className="block hover:text-white/70">
                  Blog
                </Link>
              </div>
            </div>
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-white/25">
                Company
              </p>
              <div className="space-y-2.5">
                <Link href="/about" className="block hover:text-white/70">
                  About
                </Link>
                <Link href="/privacy" className="block hover:text-white/70">
                  Privacy
                </Link>
                <Link href="/terms" className="block hover:text-white/70">
                  Terms
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1140px] border-t border-white/06 px-5 pt-6">
          <p className="text-sm font-light text-white/25">
            © 2026 Blocksmith. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

function BuilderMockup() {
  return (
    <div className="overflow-hidden rounded-[18px] border border-white/10 bg-[#061014] shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
      {/* Top chrome bar */}
      <div className="flex h-10 items-center justify-between border-b border-white/08 px-4">
        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-white/25">← Home</span>
          <span className="text-white/10">/</span>
          <span className="flex items-center gap-1.5 font-medium text-white/70">
            <span className="flex size-4 items-center justify-center rounded bg-[linear-gradient(135deg,#3d72d4,#5090e8)] text-[8px] text-white">
              ✦
            </span>
            Blocksmith
          </span>
          <span className="text-white/10">/</span>
          <span className="text-white/45">Interior Design Firm</span>
        </div>
        <div className="flex items-center gap-0.5">
          {[
            "Brief",
            "Pages",
            "Styles",
            "Components",
            "Plugins",
            "Data",
            "QA",
            "Export"
          ].map((tab) => (
            <span
              key={tab}
              className={`rounded px-2 py-1 text-[10px] ${
                tab === "Pages"
                  ? "border border-bs-accent-tint-border bg-bs-accent-tint-fill text-bs-accent-light"
                  : "text-white/30"
              }`}
            >
              {tab}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="text-white/30">Share preview</span>
          <span className="rounded bg-bs-accent px-2.5 py-1 font-medium text-white">
            Export
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="grid h-[500px] grid-cols-[260px_1fr_180px]">
        {/* Left chat sidebar */}
        <aside className="flex flex-col border-r border-white/08">
          <div className="flex gap-3 border-b border-white/06 px-3 py-2 text-[10px]">
            {["Build", "Edit", "Explain", "QA", "Export"].map((m, i) => (
              <span
                key={m}
                className={i === 0 ? "text-bs-accent-light" : "text-white/30"}
              >
                {m}
              </span>
            ))}
          </div>
          <div className="flex-1 space-y-3 overflow-hidden p-3">
            <MockMessage ai>
              I've generated your Premium Architecture Studio theme. 6 pages, 14
              block patterns, theme.json configured. Health Score: 94/100.
            </MockMessage>
            <MockMessage>
              Make the portfolio grid more high-end. Reduce the beige.
            </MockMessage>
            <MockMessage ai>
              Updating portfolio — switching to dark editorial card treatment
              with charcoal overlays on images...
            </MockMessage>
            <div className="grid gap-1.5 font-mono text-[9px] text-bs-accent">
              <span className="rounded border border-bs-accent/25 bg-bs-accent/10 px-2 py-1">
                patterns/project-grid.php
              </span>
              <span className="rounded border border-bs-accent/25 bg-bs-accent/10 px-2 py-1">
                assets/css/theme.css
              </span>
              <span className="rounded border border-bs-accent/25 bg-bs-accent/10 px-2 py-1">
                theme.json
              </span>
            </div>
          </div>
          <div className="border-t border-white/08 p-3">
            <div className="rounded-[10px] border border-white/08 bg-black/20 px-3 py-2.5 text-[10px] text-white/25">
              Refine the theme...
            </div>
            <div className="mt-2 flex gap-3 text-[9px] text-bs-accent/60">
              <span>Make it more premium</span>
              <span>Show diff</span>
              <span>3 alternatives</span>
            </div>
          </div>
        </aside>

        {/* Preview canvas */}
        <div className="bg-[#071216] p-4">
          <div className="mb-3 flex items-center justify-between text-[10px] text-white/30">
            <span className="font-mono">interior-design-preview.local</span>
            <div className="flex gap-4">
              <span className="text-bs-accent-light">Preview</span>
              <span>Inspect</span>
              <span>Structure</span>
            </div>
          </div>
          {/* WordPress preview */}
          <div className="overflow-hidden rounded-sm bg-[#f4eee5] text-[#1a1612]">
            <div
              className="relative h-[200px] bg-cover bg-center px-6 py-5 text-white"
              style={{
                background:
                  "linear-gradient(90deg,rgba(20,16,12,0.88),rgba(20,16,12,0.30)),url('/images/hero-interior.jpg') center/cover"
              }}
            >
              <div className="flex justify-between text-[9px] tracking-[0.16em] text-[#c8b89a]">
                <span>MERIDIAN STUDIO</span>
                <span>Work &nbsp; Services &nbsp; About &nbsp; Industries</span>
              </div>
              <h3 className="mt-20 max-w-[200px] text-[20px] font-light leading-tight">
                Spaces that define how business feels.
              </h3>
              <button className="mt-4 bg-[#f4eee5] px-3 py-1.5 text-[9px] font-medium text-[#1a1612]">
                View work
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-baseline justify-between text-sm">
                <span>Selected Projects</span>
                <span className="text-[10px] opacity-40">All →</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  ["Nexum Financial HQ", "/images/nexum-financial.jpg"],
                  ["The Aldrich Hotel", "/images/aldrich-hotel.jpg"],
                  ["Vantage Law Group", "/images/vantage-law.jpg"]
                ].map(([title, img]) => (
                  <div key={title}>
                    <div
                      className="h-16 rounded-sm bg-cover bg-center"
                      style={{ backgroundImage: `url('${img}')` }}
                    />
                    <p className="mt-1.5 text-[9px]">{title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right files panel */}
        <aside className="border-l border-white/08 p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/25">
            Theme Files
          </p>
          <div className="mt-3 grid gap-1.5 font-mono text-[9px]">
            {[
              ["templates/", false],
              ["front-page.html", true],
              ["patterns/", false],
              ["hero.php", true],
              ["project-grid.php", true],
              ["theme.json", true],
              ["functions.php", true]
            ].map(([file, isFile]) => (
              <span
                key={String(file)}
                className={isFile ? "text-bs-accent" : "text-bs-accent-light"}
              >
                {String(file)}
              </span>
            ))}
          </div>
          <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.08em] text-white/25">
            Health Score
          </p>
          <p className="mt-3 font-mono text-3xl text-bs-accent">94</p>
          {[
            ["Design", "92"],
            ["WP", "95"],
            ["A11y", "88"],
            ["Perf", "84"]
          ].map(([label, value]) => (
            <div
              key={label}
              className="mt-3 flex items-center justify-between text-[10px]"
            >
              <span className="text-white/25">{label}</span>
              <span className="font-mono text-bs-accent-light">{value}</span>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}

function MockMessage({
  children,
  ai
}: {
  children: React.ReactNode;
  ai?: boolean;
}) {
  return (
    <div className={`flex gap-2 ${ai ? "" : "ml-6"}`}>
      {ai ? (
        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#3d72d4,#5090e8)]">
          <Sparkles size={10} />
        </span>
      ) : (
        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-white/10">
          <MessageCircle size={9} />
        </span>
      )}
      <p className="text-[10px] font-light leading-[16px] text-white/60">
        {children}
      </p>
    </div>
  );
}
