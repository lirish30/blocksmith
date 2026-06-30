import { describe, expect, test } from "vitest";
import {
  buildExportBundle,
  createSignedPreviewLink,
  createThemeHealthReport,
  runStaticQaChecks
} from "./index";

const manifest = {
  themeSlug: "meridian-studio",
  themeName: "Meridian Studio",
  themeVersion: "1.0.3",
  generatedAt: new Date("2026-06-28T00:00:00.000Z"),
  files: [
    {
      path: "theme.json",
      encoding: "utf8" as const,
      content: JSON.stringify({
        version: 3,
        settings: {
          color: {
            palette: [
              { slug: "primary", name: "Primary", color: "#1a1612" },
              { slug: "accent", name: "Accent", color: "#c8b89a" }
            ]
          }
        }
      })
    },
    {
      path: "templates/front-page.html",
      encoding: "utf8" as const,
      content: '<!-- wp:template-part {"slug":"header"} /--><h1>Studio</h1>'
    },
    {
      path: "patterns/project-grid.php",
      encoding: "utf8" as const,
      content:
        "<?php echo '<img src=\"/project.jpg\"><h2>Featured</h2><h4>Residential</h4>'; ?>"
    },
    {
      path: "assets/css/theme.css",
      encoding: "utf8" as const,
      content:
        ".hero{background:#fff}.button{color:#fff}.card{position:absolute}"
    },
    {
      path: "functions.php",
      encoding: "utf8" as const,
      content: "<?php echo $title; ?>"
    }
  ]
};

describe("runStaticQaChecks", () => {
  test("detects WordPress, accessibility, performance, SEO, security, and design issues", () => {
    const issues = runStaticQaChecks(manifest);

    expect(issues.map((issue) => issue.category)).toEqual(
      expect.arrayContaining([
        "wordpress",
        "accessibility",
        "performance",
        "seo",
        "security",
        "design"
      ])
    );
    expect(issues.some((issue) => issue.fix.available)).toBe(true);
  });
});

describe("createThemeHealthReport", () => {
  test("computes weighted category scores and a rounded Theme Health Score", () => {
    const report = createThemeHealthReport(manifest);

    expect(report.score).toBeLessThan(100);
    expect(report.categories).toHaveLength(6);
    expect(
      report.categories.find((category) => category.category === "security")
        ?.score
    ).toBeLessThan(100);
    expect(report.openIssueCount).toBe(report.issues.length);
    expect(report.status).toBe("needs-fixes");
  });
});

describe("buildExportBundle", () => {
  test("creates package, document, summary, and signed preview metadata", () => {
    const report = createThemeHealthReport(manifest);
    const bundle = buildExportBundle(manifest, report, {
      expiresAt: new Date("2026-07-12T00:00:00.000Z"),
      secret: "test-secret"
    });

    expect(bundle.packages.map((pkg) => pkg.kind)).toEqual([
      "theme-zip",
      "companion-plugin-zip",
      "child-theme-zip"
    ]);
    expect(bundle.packages[0]?.mimeType).toBe("application/zip");
    expect(
      Buffer.from(bundle.packages[0]?.contentBase64 ?? "", "base64")
        .subarray(0, 2)
        .toString("utf8")
    ).toBe("PK");
    expect(bundle.documents.map((doc) => doc.kind)).toEqual([
      "install-guide",
      "client-editor-guide",
      "qa-report-pdf",
      "design-token-file"
    ]);
    expect(bundle.documents[2]?.mimeType).toBe("application/pdf");
    expect(
      Buffer.from(bundle.documents[2]?.contentBase64 ?? "", "base64")
        .subarray(0, 4)
        .toString("utf8")
    ).toBe("%PDF");
    expect(
      JSON.parse(
        Buffer.from(
          bundle.documents[3]?.contentBase64 ?? "",
          "base64"
        ).toString("utf8")
      )
    ).toMatchObject({ version: 3 });
    expect(bundle.summary.theme).toBe("Meridian Studio");
    expect(bundle.shareLink.url).toContain("/p/");
    expect(bundle.shareLink.signed).toBe(true);
  });
});

describe("createSignedPreviewLink", () => {
  test("is deterministic for a slug, expiry, and secret", () => {
    const one = createSignedPreviewLink("meridian-studio", {
      expiresAt: new Date("2026-07-12T00:00:00.000Z"),
      secret: "test-secret"
    });
    const two = createSignedPreviewLink("meridian-studio", {
      expiresAt: new Date("2026-07-12T00:00:00.000Z"),
      secret: "test-secret"
    });

    expect(one).toEqual(two);
  });
});
