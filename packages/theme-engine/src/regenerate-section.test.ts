import { describe, expect, it } from "vitest";
import { buildTheme, regenerateSectionAlternatives } from "./index";
import type { DesignDirection, ProjectSpec, SitemapPlan } from "@blocksmith/ai";

const spec: ProjectSpec = {
  businessType: "interior design",
  audience: "homeowners and boutique hotels",
  goal: "book consultation calls",
  budget: "$15,000",
  pages: ["Home", "Services"],
  brand: {
    tone: "premium",
    style: "editorial",
    colors: ["warm neutral"],
    typography: ["serif headings"]
  },
  plugins: ["Gravity Forms"],
  risks: [],
  rawBrief: "Premium editorial interior design theme."
};

const sitemap: SitemapPlan = {
  themeSlug: "meridian-interiors",
  textDomain: "meridian-interiors",
  pages: [
    {
      name: "Home",
      slug: "/",
      templateType: "front-page",
      description: "Primary homepage",
      patternSections: ["hero", "services-grid", "cta"],
      priority: "primary"
    }
  ],
  requiredTemplates: ["front-page"]
};

const direction: DesignDirection = {
  label: "Editorial Calm",
  description: "Warm editorial layout.",
  styleWords: ["premium", "editorial"],
  tokens: {
    palette: {
      primary: "#1f2933",
      secondary: "#6b7280",
      accent: "#b88a44",
      background: "#faf7f2",
      surface: "#ffffff",
      text: "#111827",
      textMuted: "#6b7280",
      border: "#e5e7eb"
    },
    typography: {
      headingFont: "Cormorant Garamond",
      bodyFont: "Inter",
      headingWeight: "600",
      bodyWeight: "400",
      baseSize: "16px",
      scaleRatio: "1.25",
      lineHeightBase: "1.6",
      letterSpacingHeading: "0em"
    },
    spacing: {
      unit: "8px",
      containerMaxWidth: "1180px",
      contentWidth: "760px",
      sectionPaddingY: "72px",
      blockGap: "28px"
    },
    borders: {
      radius: "8px",
      radiusLg: "14px",
      width: "1px",
      color: "#e5e7eb"
    }
  },
  patternChoices: {
    hero: "hero-editorial",
    servicesGrid: "grid-3col",
    testimonials: "band-quote",
    cta: "cta-centered",
    projectGrid: "masonry"
  }
};

describe("regenerateSectionAlternatives", () => {
  it("creates three valid section alternatives while leaving unrelated files unchanged", () => {
    const manifest = buildTheme(spec, sitemap, direction, 1);

    const result = regenerateSectionAlternatives(manifest, "hero", 2);

    expect(result.alternatives).toHaveLength(3);
    expect(result.manifest.themeVersion).toBe("1.0.2");
    expect(
      result.manifest.files.find((f) => f.path === "patterns/hero.php")?.content
    ).toContain("Alternative 1");
    expect(result.alternatives.map((a) => a.sectionSlug)).toEqual([
      "hero",
      "hero",
      "hero"
    ]);
    expect(result.alternatives.map((a) => a.path)).toEqual([
      "patterns/hero.php",
      "patterns/hero.php",
      "patterns/hero.php"
    ]);
    expect(result.alternatives.map((a) => a.previewLabel)).toEqual([
      "Hero alternative 1",
      "Hero alternative 2",
      "Hero alternative 3"
    ]);

    const originalThemeJson = manifest.files.find(
      (f) => f.path === "theme.json"
    );
    const updatedThemeJson = result.manifest.files.find(
      (f) => f.path === "theme.json"
    );
    expect(updatedThemeJson).toEqual(originalThemeJson);
  });
});
