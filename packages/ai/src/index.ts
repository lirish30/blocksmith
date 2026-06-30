import { z } from "zod";
import {
  clientTranslatorPrompt,
  designDirectorPrompt,
  revisionAgentPrompt,
  sitemapPlannerPrompt
} from "../prompts";

// ---------------------------------------------------------------------------
// Versioning
// ---------------------------------------------------------------------------

export const promptVersion = "phase-2-v1";

// ---------------------------------------------------------------------------
// Model routing
// ---------------------------------------------------------------------------

export const modelTaskSchema = z.enum([
  "plan",
  "qa",
  "code",
  "copy-edit",
  "vision",
  "embedding"
]);

export type ModelTask = z.infer<typeof modelTaskSchema>;

export const modelRouteSchema = z.object({
  task: modelTaskSchema,
  provider: z.enum(["anthropic", "openai"]),
  model: z.string().min(1),
  reasoning: z.enum(["low", "medium", "high"]),
  costTier: z.enum(["low", "standard", "premium"]),
  structuredOutput: z.boolean()
});

export type ModelRoute = z.infer<typeof modelRouteSchema>;

const modelRoutes = {
  plan: {
    task: "plan",
    provider: "anthropic",
    model: "claude-sonnet-4-6",
    reasoning: "high",
    costTier: "premium",
    structuredOutput: true
  },
  qa: {
    task: "qa",
    provider: "anthropic",
    model: "claude-sonnet-4-6",
    reasoning: "high",
    costTier: "premium",
    structuredOutput: true
  },
  code: {
    task: "code",
    provider: "anthropic",
    model: "claude-sonnet-4-6",
    reasoning: "medium",
    costTier: "standard",
    structuredOutput: true
  },
  "copy-edit": {
    task: "copy-edit",
    provider: "anthropic",
    model: "claude-haiku-4-5-20251001",
    reasoning: "low",
    costTier: "low",
    structuredOutput: true
  },
  vision: {
    task: "vision",
    provider: "anthropic",
    model: "claude-sonnet-4-6",
    reasoning: "medium",
    costTier: "standard",
    structuredOutput: true
  },
  embedding: {
    task: "embedding",
    provider: "openai",
    model: "text-embedding-3-small",
    reasoning: "low",
    costTier: "low",
    structuredOutput: false
  }
} satisfies Record<ModelTask, ModelRoute>;

export function routeModelForTask(task: ModelTask): ModelRoute {
  return modelRouteSchema.parse(modelRoutes[task]);
}

// ---------------------------------------------------------------------------
// Structured-output helpers
// ---------------------------------------------------------------------------

export function repairStructuredOutput<T>(
  output: string,
  schema: z.ZodType<T>
): T {
  const trimmed = output.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(withoutFence);
  } catch {
    // Try to extract the first JSON object from surrounding text
    const match = withoutFence.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON object found in output");
    parsed = JSON.parse(match[0]);
  }

  // Attempt direct parse first
  try {
    return schema.parse(parsed);
  } catch {
    // Fall through to repair attempts
  }

  // Repair: normalize common LLM field-name mismatches
  const repaired = repairSitemapPages(parsed);
  return schema.parse(repaired);
}

/**
 * Best-effort repair for sitemap page objects. LLMs frequently return
 * `title`/`purpose`/`template` instead of `name`/`description`/`templateType`,
 * omit `priority`, and nest sections as objects instead of string arrays.
 */
function repairSitemapPages(input: unknown): unknown {
  if (typeof input !== "object" || input === null) return input;
  const obj = input as Record<string, unknown>;
  const pages = obj["pages"];
  if (!Array.isArray(pages)) return input;

  const repairedPages = pages.map((page): Record<string, unknown> => {
    if (typeof page !== "object" || page === null) return {};
    const p = page as Record<string, unknown>;
    const out: Record<string, unknown> = { ...p };

    // name ← title / pageTitle / label
    if (typeof out["name"] !== "string") {
      const fallback = out["title"] ?? out["pageTitle"] ?? out["label"];
      out["name"] = typeof fallback === "string" ? fallback : "";
    }
    // description ← purpose / summary / desc
    if (typeof out["description"] !== "string") {
      const fallback =
        out["purpose"] ?? out["summary"] ?? out["desc"] ?? out["name"];
      out["description"] = typeof fallback === "string" ? fallback : "";
    }
    // templateType ← template / type (normalize "page-about.php" → "page")
    if (typeof out["templateType"] !== "string") {
      const rawVal = out["template"] ?? out["type"] ?? "page";
      const raw = typeof rawVal === "string" ? rawVal : "page";
      out["templateType"] = raw.startsWith("front-page")
        ? "front-page"
        : raw.startsWith("page")
          ? "page"
          : raw.startsWith("single")
            ? "single"
            : raw.startsWith("archive")
              ? "archive"
              : raw.startsWith("search")
                ? "search"
                : raw.startsWith("404")
                  ? "404"
                  : "page";
    }
    // priority ← infer if missing
    if (
      !["primary", "secondary", "utility"].includes(String(out["priority"]))
    ) {
      const idx = pages.indexOf(page);
      out["priority"] =
        idx === 0 ? "primary" : idx < 3 ? "primary" : "secondary";
    }
    // patternSections ← sections[].name / sections[].type / sections (strings)
    if (
      !Array.isArray(out["patternSections"]) ||
      out["patternSections"].length === 0
    ) {
      const sections = out["sections"];
      if (Array.isArray(sections)) {
        out["patternSections"] = sections
          .map((s) =>
            typeof s === "string"
              ? s
              : typeof s === "object" && s !== null
                ? ((s as Record<string, unknown>)["type"] ??
                  (s as Record<string, unknown>)["name"] ??
                  "")
                : ""
          )
          .filter((s): s is string => typeof s === "string" && s.length > 0);
      } else {
        out["patternSections"] = ["hero", "cta"];
      }
    }

    return out;
  });

  return { ...obj, pages: repairedPages };
}

// ---------------------------------------------------------------------------
// Brief parser schemas (Phase 1)
// ---------------------------------------------------------------------------

export const brandDirectionSchema = z.object({
  tone: z.string().min(1),
  style: z.string().min(1),
  colors: z.array(z.string().min(1)).default([]),
  typography: z.array(z.string().min(1)).default([])
});

export const projectSpecSchema = z.object({
  businessType: z.string().min(1),
  audience: z.string().min(1),
  goal: z.string().min(1),
  budget: z.string().min(1),
  pages: z.array(z.string().min(1)).min(1),
  brand: brandDirectionSchema,
  plugins: z.array(z.string().min(1)),
  risks: z.array(z.string().min(1)),
  rawBrief: z.string().min(1).optional()
});

export type ProjectSpec = z.infer<typeof projectSpecSchema>;

// ---------------------------------------------------------------------------
// Sitemap Planner schemas (Phase 2)
// ---------------------------------------------------------------------------

export const pageTemplateTypeSchema = z.enum([
  "front-page",
  "page",
  "single",
  "archive",
  "search",
  "404",
  "landing"
]);

export type PageTemplateType = z.infer<typeof pageTemplateTypeSchema>;

export const sitemapPageSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  templateType: pageTemplateTypeSchema,
  description: z.string().min(1),
  priority: z.enum(["primary", "secondary", "utility"]),
  patternSections: z.array(z.string().min(1))
});

export type SitemapPage = z.infer<typeof sitemapPageSchema>;

export const sitemapPlanSchema = z.object({
  pages: z.array(sitemapPageSchema).min(1),
  themeSlug: z.string().min(1),
  textDomain: z.string().min(1),
  requiredTemplates: z.array(pageTemplateTypeSchema),
  notes: z.string().optional()
});

export type SitemapPlan = z.infer<typeof sitemapPlanSchema>;

// ---------------------------------------------------------------------------
// Design Director schemas (Phase 2)
// ---------------------------------------------------------------------------

export const colorPaletteSchema = z.object({
  primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  secondary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  surface: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  text: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  textMuted: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  border: z.string().regex(/^#[0-9a-fA-F]{6}$/)
});

export type ColorPalette = z.infer<typeof colorPaletteSchema>;

export const typographyTokensSchema = z.object({
  headingFont: z.string().min(1),
  bodyFont: z.string().min(1),
  headingWeight: z.string().min(1),
  bodyWeight: z.string().min(1),
  baseSize: z.string().min(1),
  scaleRatio: z.string().min(1),
  lineHeightBase: z.string().min(1),
  letterSpacingHeading: z.string().min(1)
});

export type TypographyTokens = z.infer<typeof typographyTokensSchema>;

export const spacingTokensSchema = z.object({
  unit: z.string().min(1),
  containerMaxWidth: z.string().min(1),
  contentWidth: z.string().min(1),
  sectionPaddingY: z.string().min(1),
  blockGap: z.string().min(1)
});

export type SpacingTokens = z.infer<typeof spacingTokensSchema>;

export const borderTokensSchema = z.object({
  radius: z.string().min(1),
  radiusLg: z.string().min(1),
  width: z.string().min(1),
  color: z.string().min(1)
});

export type BorderTokens = z.infer<typeof borderTokensSchema>;

export const designTokensSchema = z.object({
  palette: colorPaletteSchema,
  typography: typographyTokensSchema,
  spacing: spacingTokensSchema,
  borders: borderTokensSchema
});

export type DesignTokens = z.infer<typeof designTokensSchema>;

export const patternChoicesSchema = z.object({
  hero: z.enum([
    "hero-centered",
    "hero-split",
    "hero-editorial",
    "hero-minimal"
  ]),
  servicesGrid: z.enum(["grid-3col", "grid-2col", "list-icons", "cards-hover"]),
  testimonials: z.enum(["band-quote", "carousel", "grid-cards", "strip"]),
  cta: z.enum(["cta-centered", "cta-split", "cta-banner", "cta-minimal"]),
  projectGrid: z.enum(["masonry", "grid-equal", "list-featured", "filmstrip"])
});

export type PatternChoices = z.infer<typeof patternChoicesSchema>;

export const designDirectionSchema = z.object({
  label: z.string().min(1),
  description: z.string().min(1),
  styleWords: z.array(z.string().min(1)).length(3),
  tokens: designTokensSchema,
  patternChoices: patternChoicesSchema
});

export type DesignDirection = z.infer<typeof designDirectionSchema>;

export const threeDirectionsOutputSchema = z.object({
  directions: z.array(designDirectionSchema).length(3)
});

export type ThreeDirectionsOutput = z.infer<typeof threeDirectionsOutputSchema>;

// ---------------------------------------------------------------------------
// Theme file manifest schemas (Phase 2)
// ---------------------------------------------------------------------------

export const themeFileSchema = z.object({
  path: z.string().min(1),
  content: z.string(),
  encoding: z.enum(["utf8", "base64"]).default("utf8")
});

export type ThemeFile = z.infer<typeof themeFileSchema>;

export const themeManifestSchema = z.object({
  themeSlug: z.string().min(1),
  themeName: z.string().min(1),
  themeVersion: z.string().min(1),
  files: z.array(themeFileSchema).min(1),
  generatedAt: z.coerce.date()
});

export type ThemeManifest = z.infer<typeof themeManifestSchema>;

// ---------------------------------------------------------------------------
// WordPress depth schemas (Phase 7)
// ---------------------------------------------------------------------------

export const acfFieldTypeSchema = z.enum([
  "text",
  "textarea",
  "number",
  "image",
  "gallery",
  "taxonomy",
  "relationship",
  "url",
  "email"
]);

export type AcfFieldType = z.infer<typeof acfFieldTypeSchema>;

export const acfFieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: acfFieldTypeSchema,
  required: z.boolean(),
  relatedTo: z.string().min(1).optional()
});

export type AcfField = z.infer<typeof acfFieldSchema>;

export const customPostTypePlanSchema = z.object({
  slug: z.string().min(1),
  singularLabel: z.string().min(1),
  pluralLabel: z.string().min(1),
  fields: z.array(acfFieldSchema).min(1),
  sampleEntries: z.array(z.string().min(1)),
  archiveTemplate: z.string().min(1),
  singleTemplate: z.string().min(1),
  taxonomies: z.array(z.string().min(1))
});

export type CustomPostTypePlan = z.infer<typeof customPostTypePlanSchema>;

export const schemaRecommendationSchema = z.object({
  cptSlug: z.string().min(1),
  schemaType: z.string().min(1),
  rationale: z.string().min(1)
});

export type SchemaRecommendation = z.infer<typeof schemaRecommendationSchema>;

export const pluginSpecSchema = z.object({
  name: z.string().min(1),
  enabled: z.boolean(),
  configured: z.boolean(),
  roleTags: z.array(z.string().min(1)),
  boundary: z.enum(["theme-integration", "companion-plugin", "standalone"]),
  description: z.string().min(1)
});

export type PluginSpec = z.infer<typeof pluginSpecSchema>;

export const pluginBoundaryPlanSchema = z.object({
  required: z.boolean(),
  themeHandles: z.array(z.string().min(1)),
  companionPluginHandles: z.array(z.string().min(1)),
  callout: z.string().min(1)
});

export type PluginBoundaryPlan = z.infer<typeof pluginBoundaryPlanSchema>;

export const wordpressDepthPlanSchema = z.object({
  architectureTarget: z.enum(["block-theme", "hybrid-acf"]),
  customPostTypes: z.array(customPostTypePlanSchema).min(1),
  schemaRecommendations: z.array(schemaRecommendationSchema),
  pluginSpecs: z.array(pluginSpecSchema),
  boundary: pluginBoundaryPlanSchema,
  generatedPages: z.array(z.enum(["location", "service", "industry"])),
  awareness: z.object({
    seo: z.array(z.string().min(1)),
    forms: z.array(z.string().min(1)),
    deferred: z.array(z.string().min(1))
  })
});

export type WordPressDepthPlan = z.infer<typeof wordpressDepthPlanSchema>;

export function buildWordPressDepthPlan(spec: ProjectSpec): WordPressDepthPlan {
  const requested = new Set(spec.plugins.map((plugin) => plugin.toLowerCase()));
  const hasPlugin = (name: string) => requested.has(name.toLowerCase());
  const cpts = buildDepthCpts(spec);
  const hasCptData = cpts.length > 0;

  return wordpressDepthPlanSchema.parse({
    architectureTarget:
      hasPlugin("ACF Pro") || hasCptData ? "hybrid-acf" : "block-theme",
    customPostTypes: cpts,
    schemaRecommendations: [
      {
        cptSlug: "projects",
        schemaType: "CreativeWork",
        rationale:
          "Portfolio case studies should emit CreativeWork and connect to the agency LocalBusiness entity with workExample."
      },
      {
        cptSlug: "services",
        schemaType: "Service",
        rationale:
          "Service pages should map offers, serviceArea, and provider for local/professional SEO."
      },
      {
        cptSlug: "testimonials",
        schemaType: "Review",
        rationale:
          "Testimonials can become Review markup when source, rating, and reviewed service are confirmed."
      }
    ],
    pluginSpecs: [
      {
        name: "Advanced Custom Fields Pro",
        enabled: hasPlugin("ACF Pro") || hasCptData,
        configured: true,
        roleTags: ["Data", "companion plugin"],
        boundary: "companion-plugin",
        description:
          "Powers Projects, Services, Testimonials, and Team field groups."
      },
      {
        name: "Gravity Forms",
        enabled: hasPlugin("Gravity Forms"),
        configured: hasPlugin("Gravity Forms"),
        roleTags: ["Forms", "theme integration"],
        boundary: "theme-integration",
        description:
          "Contact and inquiry form callbacks with theme-level styling hooks."
      },
      {
        name: "Rank Math SEO",
        enabled: hasPlugin("Rank Math"),
        configured: hasPlugin("Rank Math"),
        roleTags: ["SEO", "standalone"],
        boundary: "standalone",
        description:
          "SEO titles, schema markup, sitemap, breadcrumbs, and metadata."
      },
      {
        name: "WP Rocket",
        enabled: hasPlugin("WP Rocket"),
        configured: hasPlugin("WP Rocket"),
        roleTags: ["Performance", "standalone"],
        boundary: "standalone",
        description:
          "Page caching and asset optimization handled outside the theme."
      },
      {
        name: "Polylang",
        enabled: hasPlugin("Polylang"),
        configured: hasPlugin("Polylang"),
        roleTags: ["I18n", "standalone"],
        boundary: "standalone",
        description: "Multilingual routing and string translation."
      },
      {
        name: "WooCommerce",
        enabled: hasPlugin("WooCommerce"),
        configured: hasPlugin("WooCommerce"),
        roleTags: ["Commerce", "server preview"],
        boundary: "standalone",
        description:
          "Basic product, archive, cart, and checkout templates with server-side preview container routing."
      }
    ],
    boundary: {
      required: hasCptData,
      themeHandles: [
        "Template structure",
        "Block patterns",
        "Style variations",
        "Editor styles",
        "Navigation menus",
        "Global styles"
      ],
      companionPluginHandles: [
        "Projects CPT + fields",
        "Services CPT + fields",
        "Testimonials CPT",
        "Custom taxonomies",
        "REST API endpoints"
      ],
      callout:
        "CPT data should live in a companion plugin, not the theme. This protects client data if the theme changes."
    },
    generatedPages: ["location", "service", "industry"],
    awareness: {
      seo: [
        "Rank Math breadcrumbs pattern",
        "schema recommendations",
        "CPT archive metadata"
      ],
      forms: [
        "Gravity Forms style reset",
        "contact form pattern",
        "inquiry CTA placement"
      ],
      deferred: hasPlugin("WooCommerce")
        ? ["Advanced WooCommerce account flows", "custom checkout logic"]
        : ["WooCommerce templates", "plugin-heavy server preview containers"]
    }
  });
}

function buildDepthCpts(spec: ProjectSpec): CustomPostTypePlan[] {
  const business = spec.businessType.toLowerCase();
  const projectLabel = business.includes("design") ? "Project" : "Case Study";

  return [
    {
      slug: "projects",
      singularLabel: projectLabel,
      pluralLabel: `${projectLabel}s`,
      fields: [
        {
          name: "project_title",
          label: "Project Title",
          type: "text",
          required: true
        },
        {
          name: "project_client",
          label: "Client",
          type: "text",
          required: true
        },
        {
          name: "project_category",
          label: "Industry",
          type: "taxonomy",
          required: false,
          relatedTo: "industry"
        },
        {
          name: "project_images",
          label: "Gallery",
          type: "gallery",
          required: true
        },
        {
          name: "project_hero_image",
          label: "Hero Image",
          type: "image",
          required: true
        },
        {
          name: "project_year",
          label: "Year",
          type: "number",
          required: false
        },
        {
          name: "project_location",
          label: "Location",
          type: "text",
          required: false
        },
        {
          name: "project_services",
          label: "Related Services",
          type: "relationship",
          required: false,
          relatedTo: "services"
        }
      ],
      sampleEntries: buildSamples("Project", 12),
      archiveTemplate: "templates/archive-projects.html",
      singleTemplate: "templates/single-projects.html",
      taxonomies: ["industry", "location"]
    },
    {
      slug: "services",
      singularLabel: "Service",
      pluralLabel: "Services",
      fields: [
        {
          name: "service_title",
          label: "Service Title",
          type: "text",
          required: true
        },
        {
          name: "service_summary",
          label: "Summary",
          type: "textarea",
          required: true
        },
        { name: "service_icon", label: "Icon", type: "image", required: false },
        {
          name: "service_cta",
          label: "CTA Label",
          type: "text",
          required: true
        },
        {
          name: "service_price_note",
          label: "Price Note",
          type: "text",
          required: false
        }
      ],
      sampleEntries: buildSamples("Service", 6),
      archiveTemplate: "templates/archive-services.html",
      singleTemplate: "templates/single-services.html",
      taxonomies: ["service-area"]
    },
    {
      slug: "testimonials",
      singularLabel: "Testimonial",
      pluralLabel: "Testimonials",
      fields: [
        {
          name: "testimonial_quote",
          label: "Quote",
          type: "textarea",
          required: true
        },
        {
          name: "testimonial_author",
          label: "Author",
          type: "text",
          required: true
        },
        {
          name: "testimonial_role",
          label: "Role",
          type: "text",
          required: false
        },
        {
          name: "testimonial_project",
          label: "Related Project",
          type: "relationship",
          required: false,
          relatedTo: "projects"
        }
      ],
      sampleEntries: buildSamples("Testimonial", 9),
      archiveTemplate: "templates/archive-testimonials.html",
      singleTemplate: "templates/single-testimonials.html",
      taxonomies: []
    },
    {
      slug: "team",
      singularLabel: "Team Member",
      pluralLabel: "Team",
      fields: [
        { name: "team_name", label: "Name", type: "text", required: true },
        { name: "team_role", label: "Role", type: "text", required: true },
        { name: "team_photo", label: "Photo", type: "image", required: false },
        { name: "team_bio", label: "Bio", type: "textarea", required: false },
        { name: "team_email", label: "Email", type: "email", required: false },
        {
          name: "team_profile_url",
          label: "Profile URL",
          type: "url",
          required: false
        }
      ],
      sampleEntries: [],
      archiveTemplate: "templates/archive-team.html",
      singleTemplate: "templates/single-team.html",
      taxonomies: []
    }
  ];
}

function buildSamples(label: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => `${label} ${index + 1}`);
}

// ---------------------------------------------------------------------------
// Professional workflow schemas (Phase 6)
// ---------------------------------------------------------------------------

export const figmaImportFrameSchema = z.object({
  name: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
  componentCount: z.number().int().nonnegative()
});

export const figmaImportSourceSchema = z.object({
  fileName: z.string().min(1),
  frames: z.array(figmaImportFrameSchema).min(1),
  styles: z.object({
    colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).default([]),
    fonts: z.array(z.string().min(1)).default([]),
    spacing: z.array(z.number().positive()).default([])
  })
});

export type FigmaImportSource = z.infer<typeof figmaImportSourceSchema>;

export const figmaImportLitePlanSchema = z.object({
  sourceName: z.string().min(1),
  designSystem: z.object({
    colors: z.array(z.string()),
    fonts: z.array(z.string()),
    spacing: z.array(z.number())
  }),
  componentCandidates: z.array(
    z.object({
      frameName: z.string(),
      detectedComponents: z.number().int().nonnegative(),
      confidence: z.number().min(0).max(1)
    })
  ),
  templateMappings: z.array(
    z.object({
      frameName: z.string(),
      template: pageTemplateTypeSchema,
      confidence: z.number().min(0).max(1)
    })
  ),
  confidence: z.number().min(0).max(1),
  confidenceWarnings: z.array(z.string())
});

export type FigmaImportLitePlan = z.infer<typeof figmaImportLitePlanSchema>;

export function buildFigmaImportLitePlan(
  input: FigmaImportSource
): FigmaImportLitePlan {
  const source = figmaImportSourceSchema.parse(input);
  const templateMappings = source.frames.map((frame, index) => {
    const normalized = frame.name.toLowerCase();
    const template: PageTemplateType =
      index === 0 || normalized.includes("home")
        ? "front-page"
        : normalized.includes("blog") || normalized.includes("archive")
          ? "archive"
          : "page";
    const isMobileOnly = frame.width < 700;
    return {
      frameName: frame.name,
      template,
      confidence: isMobileOnly ? 0.52 : frame.componentCount > 2 ? 0.78 : 0.64
    };
  });

  const componentCandidates = source.frames.map((frame) => ({
    frameName: frame.name,
    detectedComponents: frame.componentCount,
    confidence: Math.min(0.88, 0.48 + frame.componentCount * 0.05)
  }));

  const confidence =
    templateMappings.reduce((total, mapping) => total + mapping.confidence, 0) /
    templateMappings.length;
  const confidenceWarnings = [
    "Lite import maps structure and tokens only; it does not promise pixel-perfect parity."
  ];

  if (source.styles.colors.length < 3) {
    confidenceWarnings.push(
      "Few color styles were detected; review generated theme.json tokens."
    );
  }
  if (source.frames.some((frame) => frame.width < 700)) {
    confidenceWarnings.push(
      "Mobile-sized frames are mapped as responsive references, not standalone templates."
    );
  }

  return figmaImportLitePlanSchema.parse({
    sourceName: source.fileName,
    designSystem: source.styles,
    componentCandidates,
    templateMappings,
    confidence: Number(confidence.toFixed(2)),
    confidenceWarnings
  });
}

export const githubExportPlanSchema = z.object({
  repository: z.object({
    owner: z.string().min(1),
    name: z.string().min(1),
    fullName: z.string().min(1)
  }),
  branchName: z.string().min(1),
  commitMessage: z.string().min(1),
  fileCount: z.number().int().nonnegative(),
  changelog: z.array(z.string().min(1)),
  pullRequest: z
    .object({
      title: z.string().min(1),
      body: z.string().min(1)
    })
    .optional()
});

export type GitHubExportPlan = z.infer<typeof githubExportPlanSchema>;

export function buildGitHubExportPlan(input: {
  owner: string;
  repo: string;
  themeSlug: string;
  version: number;
  filePaths: string[];
  createPullRequest?: boolean;
}): GitHubExportPlan {
  const branchName = `blocksmith/${input.themeSlug}-v${input.version}`;
  const fileCount = input.filePaths.length;
  const changelog = [
    `${fileCount} theme files exported`,
    `Branch per version: ${branchName}`,
    `Includes ${input.filePaths.slice(0, 3).join(", ")}${fileCount > 3 ? ", ..." : ""}`
  ];

  return githubExportPlanSchema.parse({
    repository: {
      owner: input.owner,
      name: input.repo,
      fullName: `${input.owner}/${input.repo}`
    },
    branchName,
    commitMessage: `Export ${input.themeSlug} v${input.version} from Blocksmith`,
    fileCount,
    changelog,
    pullRequest: input.createPullRequest
      ? {
          title: `Export ${input.themeSlug} v${input.version}`,
          body: changelog.map((item) => `- ${item}`).join("\n")
        }
      : undefined
  });
}

export const professionalWorkflowActionSchema = z.object({
  action: z.enum(["make-less-ai", "agency-polish", "explain-theme"]),
  scope: z.enum(["theme", "page", "section"]),
  summary: z.string().min(1),
  affectedFiles: z.array(z.string().min(1))
});

export type ProfessionalWorkflowAction = z.infer<
  typeof professionalWorkflowActionSchema
>;

// ---------------------------------------------------------------------------
// Prompt registry
// ---------------------------------------------------------------------------

export const promptRegistry = {
  briefParser: {
    version: "phase-1-intake-v1",
    outputSchema: "projectSpecSchema",
    system:
      "Parse messy WordPress client briefs into ProjectSpec JSON. Return structured data only."
  },
  sitemapPlanner: {
    version: promptVersion,
    outputSchema: "sitemapPlanSchema",
    system: sitemapPlannerPrompt
  },
  designDirector: {
    version: promptVersion,
    outputSchema: "threeDirectionsOutputSchema",
    system: designDirectorPrompt
  }
} as const;

// ---------------------------------------------------------------------------
// Sitemap Planner agent
// ---------------------------------------------------------------------------

export async function runSitemapPlanner(
  spec: ProjectSpec,
  apiKey?: string
): Promise<SitemapPlan> {
  if (apiKey) {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: promptRegistry.sitemapPlanner.system,
      messages: [
        {
          role: "user",
          content: `Project spec:\n${JSON.stringify(spec, null, 2)}\n\nReturn SitemapPlan JSON only.`
        }
      ]
    });
    const text =
      response.content[0]?.type === "text" ? response.content[0].text : "";
    return repairStructuredOutput(text, sitemapPlanSchema);
  }

  return buildDeterministicSitemap(spec);
}

function buildDeterministicSitemap(spec: ProjectSpec): SitemapPlan {
  const slug = spec.businessType
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 20)
    .replace(/-$/, "");
  const themeSlug = slug || "blocksmith-theme";

  const primaryPages = spec.pages.slice(0, 6);
  const pages: SitemapPage[] = primaryPages.map((name, i) => {
    const pageSlug =
      i === 0
        ? "/"
        : name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/-$/, "");
    const templateType: PageTemplateType = i === 0 ? "front-page" : "page";

    const sectionMap: Record<string, string[]> = {
      home: ["hero", "services-grid", "testimonial-band", "cta"],
      services: ["hero", "services-grid", "cta"],
      projects: ["hero", "project-grid"],
      portfolio: ["hero", "project-grid"],
      about: ["hero", "team-grid", "cta"],
      contact: ["hero", "contact-form"],
      blog: ["hero"],
      news: ["hero"]
    };
    const key = name.toLowerCase();
    const sections = Object.entries(sectionMap).find(([k]) =>
      key.includes(k)
    )?.[1] ?? ["hero", "cta"];

    return {
      name,
      slug: pageSlug,
      templateType,
      description: `${name} page for ${spec.businessType}`,
      priority: i === 0 ? "primary" : i < 3 ? "primary" : "secondary",
      patternSections: sections
    };
  });

  const required = [...new Set(pages.map((p) => p.templateType))];
  const always: PageTemplateType[] = ["search", "404"];
  for (const t of always) {
    if (!required.includes(t)) required.push(t);
  }

  return {
    pages,
    themeSlug,
    textDomain: themeSlug,
    requiredTemplates: required,
    notes: `Deterministic sitemap for ${spec.businessType}. Connect ANTHROPIC_API_KEY for AI-generated sitemap.`
  };
}

// ---------------------------------------------------------------------------
// Design Director agent
// ---------------------------------------------------------------------------

export async function runDesignDirector(
  spec: ProjectSpec,
  sitemap: SitemapPlan,
  apiKey?: string
): Promise<ThreeDirectionsOutput> {
  if (apiKey) {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: promptRegistry.designDirector.system,
      messages: [
        {
          role: "user",
          content: `Project spec:\n${JSON.stringify(spec, null, 2)}\n\nSitemap:\n${JSON.stringify(sitemap, null, 2)}\n\nReturn ThreeDirectionsOutput JSON only.`
        }
      ]
    });
    const text =
      response.content[0]?.type === "text" ? response.content[0].text : "";
    return repairStructuredOutput(text, threeDirectionsOutputSchema);
  }

  return buildDeterministicDirections(spec);
}

function buildDeterministicDirections(
  spec: ProjectSpec
): ThreeDirectionsOutput {
  const isLuxury =
    spec.brand.tone === "luxury" ||
    spec.brand.style === "editorial" ||
    (spec.budget ?? "").includes("25") ||
    (spec.budget ?? "").includes("20");

  const directions: DesignDirection[] = [
    {
      label: isLuxury ? "Editorial Luxury" : "Clean Professional",
      description: isLuxury
        ? "A premium editorial aesthetic — restrained palette, generous white space, refined serif headings, and a confident grid."
        : "A sharp, modern professional look with clear hierarchy, trustworthy neutrals, and purposeful accents.",
      styleWords: isLuxury
        ? ["editorial", "refined", "premium"]
        : ["clean", "trustworthy", "modern"],
      tokens: {
        palette: {
          primary: isLuxury ? "#1a1a1a" : "#1d2939",
          secondary: isLuxury ? "#8c7355" : "#344054",
          accent: isLuxury ? "#c9a96e" : "#2970ff",
          background: isLuxury ? "#faf9f7" : "#ffffff",
          surface: isLuxury ? "#f3f1ee" : "#f9fafb",
          text: isLuxury ? "#1a1a1a" : "#101828",
          textMuted: isLuxury ? "#6b6560" : "#667085",
          border: isLuxury ? "#e5e0d8" : "#e4e7ec"
        },
        typography: {
          headingFont: isLuxury ? "Playfair Display" : "Inter",
          bodyFont: isLuxury ? "DM Sans" : "Inter",
          headingWeight: "600",
          bodyWeight: "400",
          baseSize: "16px",
          scaleRatio: "1.25",
          lineHeightBase: "1.6",
          letterSpacingHeading: isLuxury ? "0.02em" : "0em"
        },
        spacing: {
          unit: "8px",
          containerMaxWidth: "1200px",
          contentWidth: "780px",
          sectionPaddingY: "80px",
          blockGap: "32px"
        },
        borders: {
          radius: "4px",
          radiusLg: "8px",
          width: "1px",
          color: isLuxury ? "#e5e0d8" : "#e4e7ec"
        }
      },
      patternChoices: {
        hero: isLuxury ? "hero-editorial" : "hero-centered",
        servicesGrid: isLuxury ? "list-icons" : "grid-3col",
        testimonials: isLuxury ? "band-quote" : "grid-cards",
        cta: isLuxury ? "cta-minimal" : "cta-centered",
        projectGrid: isLuxury ? "filmstrip" : "grid-equal"
      }
    },
    {
      label: "Bold & Confident",
      description:
        "Strong contrast, punchy typography, and a hero-forward layout that makes an instant impression.",
      styleWords: ["bold", "confident", "impactful"],
      tokens: {
        palette: {
          primary: "#0f172a",
          secondary: "#1e3a5f",
          accent: "#f59e0b",
          background: "#ffffff",
          surface: "#f8fafc",
          text: "#0f172a",
          textMuted: "#64748b",
          border: "#e2e8f0"
        },
        typography: {
          headingFont: "DM Serif Display",
          bodyFont: "DM Sans",
          headingWeight: "700",
          bodyWeight: "400",
          baseSize: "16px",
          scaleRatio: "1.333",
          lineHeightBase: "1.55",
          letterSpacingHeading: "-0.02em"
        },
        spacing: {
          unit: "8px",
          containerMaxWidth: "1280px",
          contentWidth: "800px",
          sectionPaddingY: "96px",
          blockGap: "40px"
        },
        borders: {
          radius: "2px",
          radiusLg: "4px",
          width: "2px",
          color: "#e2e8f0"
        }
      },
      patternChoices: {
        hero: "hero-split",
        servicesGrid: "cards-hover",
        testimonials: "band-quote",
        cta: "cta-banner",
        projectGrid: "masonry"
      }
    },
    {
      label: "Warm & Approachable",
      description:
        "Friendly rounded forms, a warm neutral base, and soft brand colors that put people at ease.",
      styleWords: ["warm", "approachable", "inviting"],
      tokens: {
        palette: {
          primary: "#292524",
          secondary: "#57534e",
          accent: "#16a34a",
          background: "#fafaf9",
          surface: "#f5f5f4",
          text: "#1c1917",
          textMuted: "#78716c",
          border: "#e7e5e4"
        },
        typography: {
          headingFont: "Nunito",
          bodyFont: "Nunito",
          headingWeight: "700",
          bodyWeight: "400",
          baseSize: "17px",
          scaleRatio: "1.2",
          lineHeightBase: "1.65",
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
          radius: "12px",
          radiusLg: "20px",
          width: "1px",
          color: "#e7e5e4"
        }
      },
      patternChoices: {
        hero: "hero-minimal",
        servicesGrid: "grid-2col",
        testimonials: "carousel",
        cta: "cta-split",
        projectGrid: "list-featured"
      }
    }
  ];

  return { directions };
}

// ---------------------------------------------------------------------------
// Revision agent schemas (Phase 3)
// ---------------------------------------------------------------------------

export const revisionEditSchema = z.object({
  path: z.string().min(1),
  content: z.string(),
  reasoning: z.string().min(1)
});

export type RevisionEdit = z.infer<typeof revisionEditSchema>;

export const revisionOutputSchema = z.object({
  summary: z.string().min(1),
  concreteChanges: z.array(z.string().min(1)).min(1),
  edits: z.array(revisionEditSchema).min(1)
});

export type RevisionOutput = z.infer<typeof revisionOutputSchema>;

export const clientTranslationSchema = z.object({
  originalFeedback: z.string(),
  concreteChanges: z.array(z.string().min(1)).min(1),
  targetFiles: z.array(z.string().min(1))
});

export type ClientTranslation = z.infer<typeof clientTranslationSchema>;

// ---------------------------------------------------------------------------
// Revision agent prompts
// ---------------------------------------------------------------------------

export const revisionPrompts = {
  clientTranslator: {
    system: clientTranslatorPrompt
  },
  revisionAgent: {
    system: revisionAgentPrompt
  }
} as const;

// ---------------------------------------------------------------------------
// Client Revision Translator
// ---------------------------------------------------------------------------

export async function runClientTranslator(
  feedback: string,
  apiKey?: string
): Promise<ClientTranslation> {
  if (apiKey) {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: revisionPrompts.clientTranslator.system,
      messages: [
        {
          role: "user",
          content: `Client feedback: "${feedback}"\n\nReturn ClientTranslation JSON.`
        }
      ]
    });
    const text =
      response.content[0]?.type === "text" ? response.content[0].text : "{}";
    return repairStructuredOutput(text, clientTranslationSchema);
  }

  // Fallback: passthrough with generic target
  return {
    originalFeedback: feedback,
    concreteChanges: [feedback],
    targetFiles: ["theme.json", "style.css"]
  };
}

// ---------------------------------------------------------------------------
// Revision Agent
// ---------------------------------------------------------------------------

export async function runRevisionAgent(
  translation: ClientTranslation,
  currentFiles: Array<{ path: string; content: string }>,
  apiKey?: string
): Promise<RevisionOutput> {
  const relevantFiles = currentFiles.filter((f) =>
    translation.targetFiles.some(
      (t) => f.path.includes(t) || t.includes(f.path)
    )
  );

  if (apiKey) {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });
    const fileContext = relevantFiles
      .map((f) => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 4000)}\n\`\`\``)
      .join("\n\n");

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: revisionPrompts.revisionAgent.system,
      messages: [
        {
          role: "user",
          content: `Changes to make:\n${translation.concreteChanges.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\nCurrent theme files:\n${fileContext}\n\nReturn RevisionOutput JSON only.`
        }
      ]
    });
    const text =
      response.content[0]?.type === "text" ? response.content[0].text : "{}";
    return repairStructuredOutput(text, revisionOutputSchema);
  }

  // Deterministic fallback: return files unchanged with a placeholder summary
  return {
    summary: `Applied: ${translation.concreteChanges.join("; ")}`,
    concreteChanges: translation.concreteChanges,
    edits: relevantFiles.slice(0, 1).map((f) => ({
      path: f.path,
      content: f.content,
      reasoning: "Passthrough — connect ANTHROPIC_API_KEY for real edits"
    }))
  };
}

// ---------------------------------------------------------------------------
// Brief parser (Phase 1 — kept for compat)
// ---------------------------------------------------------------------------

export function parseBriefToProjectSpec(rawBrief: string): ProjectSpec {
  const normalized = rawBrief.replace(/\s+/g, " ").trim();
  const lower = normalized.toLowerCase();

  return projectSpecSchema.parse({
    businessType: inferBusinessType(normalized),
    audience: captureAfter(normalized, /for ([^.]+?)(?:\.| Goal:| Needs |$)/i),
    goal: captureAfter(normalized, /Goal:\s*([^.]+?)(?:\.| Budget| Needs |$)/i),
    budget: captureAfter(
      normalized,
      /Budget (?:is )?([^.]+?)(?:\.| Needs |$)/i
    ),
    pages: inferPages(normalized),
    brand: {
      tone: lower.includes("luxury") ? "luxury" : "professional",
      style: lower.includes("editorial") ? "editorial" : "clean"
    },
    plugins: inferPlugins(normalized),
    risks: inferRisks(normalized),
    rawBrief: normalized
  });
}

function inferBusinessType(brief: string): string {
  const match = brief.match(/(?:is an?|for an?) ([^.]+?)(?: for |\.|,)/i);
  return match?.[1]?.trim().toLowerCase() ?? "service business";
}

function captureAfter(brief: string, pattern: RegExp): string {
  return brief.match(pattern)?.[1]?.trim() ?? "unknown";
}

function inferPages(brief: string): string[] {
  const match = brief.match(/Needs ([^.]+?)(?:, and | and |\.| Risk:)/i);
  const candidates =
    match?.[1]
      ?.split(",")
      .map((page) => page.trim())
      .filter((page) => /^[A-Z][A-Za-z ]+$/.test(page))
      .filter((page) => !inferPlugins(brief).includes(page)) ?? [];

  return candidates.length > 0
    ? candidates
    : ["Home", "Services", "About", "Contact"];
}

function inferPlugins(brief: string): string[] {
  return [
    "Gravity Forms",
    "Rank Math",
    "ACF Pro",
    "WooCommerce",
    "Polylang"
  ].filter((plugin) => brief.toLowerCase().includes(plugin.toLowerCase()));
}

function inferRisks(brief: string): string[] {
  const risk = brief.match(/Risk:\s*([^.]+)(?:\.|$)/i)?.[1]?.trim();
  return risk ? [risk] : [];
}
