import { createHash } from "node:crypto";
import { z } from "zod";

export const qaScoreBands = {
  ready: 90,
  warning: 75
} as const;

export const qaCategorySchema = z.enum([
  "design",
  "wordpress",
  "accessibility",
  "performance",
  "seo",
  "security"
]);
export type QaCategory = z.infer<typeof qaCategorySchema>;

export const qaSeveritySchema = z.enum(["error", "warning", "info", "pass"]);
export type QaSeverity = z.infer<typeof qaSeveritySchema>;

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

export const qaIssueSchema = z.object({
  id: z.string().min(1),
  category: qaCategorySchema,
  severity: qaSeveritySchema,
  title: z.string().min(1),
  file: z.string().min(1),
  details: z.string().min(1),
  fix: z.object({
    available: z.boolean(),
    label: z.string().min(1),
    diffPreview: z.string().min(1)
  })
});
export type QaIssue = z.infer<typeof qaIssueSchema>;

export const qaCategoryScoreSchema = z.object({
  category: qaCategorySchema,
  label: z.string().min(1),
  score: z.number().int().min(0).max(100),
  weight: z.number().positive(),
  issueCount: z.number().int().min(0)
});
export type QaCategoryScore = z.infer<typeof qaCategoryScoreSchema>;

export const themeHealthReportSchema = z.object({
  score: z.number().int().min(0).max(100),
  status: z.enum(["ready", "needs-fixes", "blocked"]),
  categories: z.array(qaCategoryScoreSchema).length(6),
  issues: z.array(qaIssueSchema),
  openIssueCount: z.number().int().min(0),
  generatedAt: z.coerce.date()
});
export type ThemeHealthReport = z.infer<typeof themeHealthReportSchema>;

const categoryWeights: Record<QaCategory, number> = {
  design: 0.16,
  wordpress: 0.2,
  accessibility: 0.2,
  performance: 0.16,
  seo: 0.14,
  security: 0.14
};

const categoryLabels: Record<QaCategory, string> = {
  design: "Design",
  wordpress: "WordPress",
  accessibility: "Accessibility",
  performance: "Performance",
  seo: "SEO",
  security: "Security"
};

export function runStaticQaChecks(input: unknown): QaIssue[] {
  const manifest = themeManifestSchema.parse(input);
  const issues: QaIssue[] = [];
  const files = manifest.files.filter((file) => file.encoding === "utf8");
  const pathSet = new Set(files.map((file) => file.path));

  if (!pathSet.has("theme.json")) {
    issues.push(
      issue(
        "wordpress",
        "error",
        "theme.json is missing",
        "theme.json",
        "Block themes need a valid theme.json file.",
        true
      )
    );
  }

  if (!pathSet.has("templates/front-page.html")) {
    issues.push(
      issue(
        "wordpress",
        "warning",
        "Front page template is missing",
        "templates/front-page.html",
        "Add a front-page.html template for the homepage preview.",
        true
      )
    );
  }

  const styleCss = files.find((file) => file.path === "style.css");
  if (!styleCss?.content.includes("Text Domain:")) {
    issues.push(
      issue(
        "wordpress",
        "warning",
        "Theme header is missing Text Domain",
        "style.css",
        "Add a WordPress theme header with a Text Domain matching the theme slug.",
        true
      )
    );
  }

  for (const file of files) {
    if (
      file.path.endsWith(".php") &&
      /\becho\s+\$[a-zA-Z_]/.test(file.content)
    ) {
      issues.push(
        issue(
          "security",
          "warning",
          "Raw PHP output needs escaping",
          file.path,
          "Wrap dynamic output with esc_html(), esc_attr(), or wp_kses_post().",
          true
        )
      );
    }

    if (/<img\b(?![^>]*\balt=)/i.test(file.content)) {
      issues.push(
        issue(
          "accessibility",
          "warning",
          "Image is missing alt text",
          file.path,
          "Add alt text or an empty alt attribute for decorative imagery.",
          true
        )
      );
    }

    if (
      /<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/.test(file.content) &&
      /<h2[\s\S]*?<h4/i.test(file.content)
    ) {
      issues.push(
        issue(
          "seo",
          "warning",
          "Heading order skips a level",
          file.path,
          "Change heading hierarchy so page structure moves from H2 to H3 before H4.",
          true
        )
      );
    }

    if (/position\s*:\s*absolute/i.test(file.content)) {
      issues.push(
        issue(
          "performance",
          "info",
          "Absolute positioning may cause layout shift",
          file.path,
          "Prefer responsive grid/flex layout for generated theme sections.",
          true
        )
      );
    }

    if (/#[0-9a-fA-F]{3,6}/.test(file.content) && file.path.endsWith(".css")) {
      issues.push(
        issue(
          "design",
          "info",
          "Hardcoded CSS colors should use tokens",
          file.path,
          "Map raw colors to theme.json custom properties.",
          true
        )
      );
    }

    if (/https?:\/\/(localhost|example\.com)|src="\/[^/]/i.test(file.content)) {
      issues.push(
        issue(
          "security",
          "warning",
          "Hardcoded URL found",
          file.path,
          "Replace absolute project URLs with WordPress helpers or relative asset references.",
          true
        )
      );
    }
  }

  return z.array(qaIssueSchema).parse(dedupeIssues(issues));
}

export function createThemeHealthReport(input: unknown): ThemeHealthReport {
  const issues = runStaticQaChecks(input);
  const categories = (Object.keys(categoryWeights) as QaCategory[]).map(
    (category) => {
      const categoryIssues = issues.filter(
        (item) => item.category === category
      );
      const penalty = categoryIssues.reduce(
        (total, item) => total + severityPenalty(item.severity),
        0
      );
      return {
        category,
        label: categoryLabels[category],
        score: Math.max(0, 100 - penalty),
        weight: categoryWeights[category],
        issueCount: categoryIssues.length
      };
    }
  );

  const score = Math.round(
    categories.reduce(
      (total, category) => total + category.score * category.weight,
      0
    )
  );
  const status = issues.some((item) => item.severity === "error")
    ? "blocked"
    : score >= qaScoreBands.ready
      ? "ready"
      : "needs-fixes";

  return themeHealthReportSchema.parse({
    score,
    status,
    categories,
    issues,
    openIssueCount: issues.length,
    generatedAt: new Date()
  });
}

export interface PreviewLinkOptions {
  expiresAt: Date;
  secret?: string;
  baseUrl?: string;
}

export function createSignedPreviewLink(
  themeSlug: string,
  options: PreviewLinkOptions
): { token: string; url: string; expiresAt: Date; signed: true } {
  const expiresAt = z.coerce.date().parse(options.expiresAt);
  const baseUrl = options.baseUrl ?? "https://blocksmith.ai";
  const secret = options.secret ?? "blocksmith-preview";
  const signature = createHash("sha256")
    .update(`${themeSlug}:${expiresAt.toISOString()}:${secret}`)
    .digest("hex")
    .slice(0, 18);
  const token = `${themeSlug}-${signature}`;

  return {
    token,
    url: `${baseUrl}/p/${token}`,
    expiresAt,
    signed: true
  };
}

export const exportPackageKindSchema = z.enum([
  "theme-zip",
  "companion-plugin-zip",
  "child-theme-zip"
]);
export type ExportPackageKind = z.infer<typeof exportPackageKindSchema>;

export const exportDocumentKindSchema = z.enum([
  "install-guide",
  "client-editor-guide",
  "qa-report-pdf",
  "design-token-file"
]);
export type ExportDocumentKind = z.infer<typeof exportDocumentKindSchema>;

export const exportBundleSchema = z.object({
  packages: z.array(
    z.object({
      kind: exportPackageKindSchema,
      label: z.string().min(1),
      fileName: z.string().min(1),
      sizeKb: z.number().int().positive(),
      mimeType: z.string().min(1),
      contentBase64: z.string().min(1),
      description: z.string().min(1)
    })
  ),
  documents: z.array(
    z.object({
      kind: exportDocumentKindSchema,
      label: z.string().min(1),
      fileName: z.string().min(1),
      mimeType: z.string().min(1),
      contentBase64: z.string().min(1),
      description: z.string().min(1)
    })
  ),
  summary: z.object({
    theme: z.string().min(1),
    architecture: z.string().min(1),
    pages: z.string().min(1),
    patterns: z.string().min(1),
    plugin: z.string().min(1),
    qaScore: z.string().min(1),
    openIssues: z.string().min(1),
    version: z.string().min(1)
  }),
  shareLink: z.object({
    token: z.string().min(1),
    url: z.string().url(),
    expiresAt: z.coerce.date(),
    signed: z.literal(true)
  })
});
export type ExportBundle = z.infer<typeof exportBundleSchema>;

export function buildExportBundle(
  manifestInput: unknown,
  reportInput: unknown,
  options: PreviewLinkOptions
): ExportBundle {
  const manifest = themeManifestSchema.parse(manifestInput);
  const report = themeHealthReportSchema.parse(reportInput);
  const phpFiles = manifest.files.filter((file) => file.path.endsWith(".php"));
  const templateCount = manifest.files.filter((file) =>
    file.path.startsWith("templates/")
  ).length;
  const patternCount = manifest.files.filter((file) =>
    file.path.startsWith("patterns/")
  ).length;
  const pluginName = phpFiles.some((file) => file.path.includes("plugin"))
    ? (phpFiles.find((file) => file.path.includes("plugin"))?.path ??
      "companion-plugin.php")
    : `${manifest.themeSlug}-core.php`;
  const themeZip = createZipBase64(
    manifest.files.map((file) => ({
      path: `${manifest.themeSlug}/${file.path}`,
      content: decodeThemeFile(file)
    }))
  );
  const companionPluginZip = createZipBase64([
    {
      path: `${manifest.themeSlug}-core/${manifest.themeSlug}-core.php`,
      content: buildCompanionPluginMainFile(manifest)
    },
    {
      path: `${manifest.themeSlug}-core/README.md`,
      content: `# ${manifest.themeName} Companion Plugin\n\nGenerated by Blocksmith for content types and plugin-boundary scaffolding.\n`
    }
  ]);
  const childThemeZip = createZipBase64([
    {
      path: `${manifest.themeSlug}-child/style.css`,
      content: `/*\nTheme Name: ${manifest.themeName} Child\nTemplate: ${manifest.themeSlug}\nVersion: ${manifest.themeVersion}\n*/\n`
    },
    {
      path: `${manifest.themeSlug}-child/functions.php`,
      content:
        "<?php\nadd_action('wp_enqueue_scripts', function () {\n\twp_enqueue_style('parent-style', get_template_directory_uri() . '/style.css');\n});\n"
    }
  ]);
  const installGuide = `# ${manifest.themeName} Install Guide\n\n1. Upload ${manifest.themeSlug}.zip in Appearance > Themes.\n2. Activate the theme.\n3. Upload and activate ${manifest.themeSlug}-core.zip if your project uses custom content types.\n4. Import the supplied demo content in WordPress Playground or a clean WordPress install.\n`;
  const clientGuide = `# ${manifest.themeName} Client Editor Guide\n\nUse the WordPress Site Editor for navigation, global styles, and page templates. Content types that belong outside the theme are handled by the companion plugin.\n`;
  const qaPdf = createPdfBase64(
    `${manifest.themeName} QA Report`,
    `Theme Health Score: ${report.score}/100`,
    `Open issues: ${formatOpenIssues(report.issues)}`
  );
  const themeJson =
    manifest.files.find((file) => file.path === "theme.json")?.content ?? "{}";

  return exportBundleSchema.parse({
    packages: [
      {
        kind: "theme-zip",
        label: "Theme ZIP",
        fileName: `${manifest.themeSlug}.zip`,
        sizeKb: estimateBase64Kb(themeZip),
        mimeType: "application/zip",
        contentBase64: themeZip,
        description:
          "Complete block theme: templates, patterns, theme.json, assets"
      },
      {
        kind: "companion-plugin-zip",
        label: "Companion Plugin ZIP",
        fileName: `${manifest.themeSlug}-core.zip`,
        sizeKb: estimateBase64Kb(companionPluginZip),
        mimeType: "application/zip",
        contentBase64: companionPluginZip,
        description: "CPT and plugin-boundary scaffold for client data"
      },
      {
        kind: "child-theme-zip",
        label: "Child Theme ZIP",
        fileName: `${manifest.themeSlug}-child.zip`,
        sizeKb: estimateBase64Kb(childThemeZip),
        mimeType: "application/zip",
        contentBase64: childThemeZip,
        description: "Empty child theme scaffold for safe customisation"
      }
    ],
    documents: [
      {
        kind: "install-guide",
        label: "Install Guide",
        fileName: `${manifest.themeSlug}-install-guide.md`,
        mimeType: "text/markdown",
        contentBase64: stringToBase64(installGuide),
        description:
          "Step-by-step WordPress installation and plugin activation instructions"
      },
      {
        kind: "client-editor-guide",
        label: "Client Editor Guide",
        fileName: `${manifest.themeSlug}-client-editor-guide.md`,
        mimeType: "text/markdown",
        contentBase64: stringToBase64(clientGuide),
        description: "Block editor guide for non-technical clients"
      },
      {
        kind: "qa-report-pdf",
        label: "QA Report PDF",
        fileName: `${manifest.themeSlug}-qa-report.pdf`,
        mimeType: "application/pdf",
        contentBase64: qaPdf,
        description:
          "Theme Health Score report with issues, fixes, and compliance notes"
      },
      {
        kind: "design-token-file",
        label: "Design Token File",
        fileName: `${manifest.themeSlug}-tokens.json`,
        mimeType: "application/json",
        contentBase64: stringToBase64(themeJson),
        description:
          "theme.json and CSS custom properties for the generated design system"
      }
    ],
    summary: {
      theme: manifest.themeName,
      architecture: "Block Theme / FSE",
      pages: `${templateCount} templates`,
      patterns: `${patternCount} block patterns`,
      plugin: pluginName,
      qaScore: `${report.score} / 100`,
      openIssues: formatOpenIssues(report.issues),
      version: manifest.themeVersion
    },
    shareLink: createSignedPreviewLink(manifest.themeSlug, options)
  });
}

function issue(
  category: QaCategory,
  severity: QaSeverity,
  title: string,
  file: string,
  details: string,
  fixAvailable: boolean
): QaIssue {
  const id = createHash("sha1")
    .update(`${category}:${severity}:${title}:${file}`)
    .digest("hex")
    .slice(0, 12);

  return {
    id,
    category,
    severity,
    title,
    file,
    details,
    fix: {
      available: fixAvailable,
      label: fixAvailable ? "Fix ->" : "Review",
      diffPreview: details
    }
  };
}

function dedupeIssues(issues: QaIssue[]): QaIssue[] {
  return [...new Map(issues.map((item) => [item.id, item])).values()];
}

function severityPenalty(severity: QaSeverity): number {
  if (severity === "error") return 24;
  if (severity === "warning") return 12;
  if (severity === "info") return 6;
  return 0;
}

function estimateBase64Kb(value: string): number {
  return Math.max(1, Math.ceil((value.length * 3) / 4 / 1024));
}

function formatOpenIssues(issues: QaIssue[]): string {
  const warnings = issues.filter((item) => item.severity === "warning").length;
  const errors = issues.filter((item) => item.severity === "error").length;
  const info = issues.filter((item) => item.severity === "info").length;
  const parts = [
    errors ? `${errors} error${errors === 1 ? "" : "s"}` : null,
    warnings ? `${warnings} warn` : null,
    info ? `${info} info` : null
  ].filter(Boolean);

  return `${issues.length} (${parts.join(", ") || "none"})`;
}

function decodeThemeFile(file: ThemeFile): string | Uint8Array {
  return file.encoding === "base64"
    ? base64ToBytes(file.content)
    : file.content;
}

function buildCompanionPluginMainFile(manifest: ThemeManifest): string {
  return `<?php
/**
 * Plugin Name: ${manifest.themeName} Core
 * Description: Companion plugin scaffold generated by Blocksmith.
 * Version: ${manifest.themeVersion}
 * Text Domain: ${manifest.themeSlug}-core
 */

if ( ! defined( 'ABSPATH' ) ) {
\texit;
}
`;
}

function createPdfBase64(title: string, ...lines: string[]): string {
  const body = [
    `%PDF-1.4`,
    `% Blocksmith generated PDF`,
    title,
    ...lines,
    `%%EOF`
  ]
    .join("\n")
    .concat("\n");
  return stringToBase64(body);
}

function createZipBase64(
  files: Array<{ path: string; content: string | Uint8Array }>
): string {
  const chunks: Uint8Array[] = [];
  const centralDirectory: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = utf8Bytes(file.path);
    const contentBytes =
      typeof file.content === "string" ? utf8Bytes(file.content) : file.content;
    const crc = crc32(contentBytes);
    const localHeader = concatBytes(
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(contentBytes.length),
      u32(contentBytes.length),
      u16(nameBytes.length),
      u16(0),
      nameBytes
    );
    chunks.push(localHeader, contentBytes);

    centralDirectory.push(
      concatBytes(
        u32(0x02014b50),
        u16(20),
        u16(20),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(crc),
        u32(contentBytes.length),
        u32(contentBytes.length),
        u16(nameBytes.length),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(0),
        u32(offset),
        nameBytes
      )
    );
    offset += localHeader.length + contentBytes.length;
  }

  const centralStart = offset;
  const centralBytes = concatBytes(...centralDirectory);
  const endRecord = concatBytes(
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralBytes.length),
    u32(centralStart),
    u16(0)
  );

  return bytesToBase64(concatBytes(...chunks, centralBytes, endRecord));
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff]!;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

function utf8Bytes(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function u16(value: number): Uint8Array {
  return new Uint8Array([value & 0xff, (value >>> 8) & 0xff]);
}

function u32(value: number): Uint8Array {
  return new Uint8Array([
    value & 0xff,
    (value >>> 8) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 24) & 0xff
  ]);
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const length = parts.reduce((total, part) => total + part.length, 0);
  const out = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function stringToBase64(value: string): string {
  return bytesToBase64(utf8Bytes(value));
}

function bytesToBase64(bytes: Uint8Array): string {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let output = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!;
    const b = bytes[i + 1] ?? 0;
    const c = bytes[i + 2] ?? 0;
    const triplet = (a << 16) | (b << 8) | c;
    output += alphabet[(triplet >>> 18) & 0x3f];
    output += alphabet[(triplet >>> 12) & 0x3f];
    output += i + 1 < bytes.length ? alphabet[(triplet >>> 6) & 0x3f] : "=";
    output += i + 2 < bytes.length ? alphabet[triplet & 0x3f] : "=";
  }
  return output;
}

function base64ToBytes(value: string): Uint8Array {
  const maybeBuffer = (
    globalThis as unknown as {
      Buffer?: { from: (input: string, encoding: "base64") => Uint8Array };
    }
  ).Buffer;
  const binary =
    typeof atob === "function"
      ? atob(value)
      : Array.from(maybeBuffer?.from(value, "base64") ?? [], (byte) =>
          String.fromCharCode(byte)
        ).join("");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
