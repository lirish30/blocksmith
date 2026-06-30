import { describe, expect, it } from "vitest";
import {
  buildProjectLiveData,
  buildThemeDownloads,
  getManifestFile
} from "./project-live-data";

const liveManifest = {
  themeSlug: "live-client-theme",
  themeName: "Live Client Theme",
  themeVersion: "1.2.0",
  generatedAt: new Date("2026-06-29T12:00:00.000Z"),
  files: [
    {
      path: "theme.json",
      encoding: "utf8" as const,
      content: JSON.stringify({
        version: 3,
        settings: {
          color: {
            palette: [
              { slug: "primary", color: "#111827", name: "Primary" },
              { slug: "accent", color: "#38bdf8", name: "Accent" }
            ]
          },
          typography: {
            fontFamilies: [{ slug: "body", name: "Body", fontFamily: "Inter" }]
          },
          spacing: {
            spacingSizes: [{ slug: "md", size: "1.5rem" }]
          }
        }
      })
    },
    {
      path: "style.css",
      encoding: "utf8" as const,
      content: "body{color:#111827}"
    },
    {
      path: "patterns/live-card.php",
      encoding: "utf8" as const,
      content: "<?php echo 'Live';"
    }
  ]
};

const liveProject = {
  id: "project_live",
  name: "Live Client",
  clientName: "Live Client LLC",
  status: "ready",
  architecture: "hybrid_acf",
  createdAt: "2026-06-28T12:00:00.000Z",
  updatedAt: "2026-06-29T12:00:00.000Z",
  brief: {
    rawBrief:
      "A law firm site with Projects, Services, Testimonials, ACF Pro, Gravity Forms, and Rank Math.",
    structuredSpec: {
      businessType: "law firm",
      audience: "founders and operators",
      goal: "book consultations",
      budget: "$18k",
      pages: ["Home", "Services", "Projects", "Contact"],
      brand: {
        tone: "credible",
        style: "editorial",
        colors: [],
        typography: []
      },
      plugins: ["ACF Pro", "Gravity Forms", "Rank Math"],
      risks: ["Photography is not final"],
      rawBrief:
        "A law firm site with Projects, Services, Testimonials, ACF Pro, Gravity Forms, and Rank Math."
    }
  },
  versions: [
    {
      id: "version_live",
      version: 5,
      label: "v5 - client polish",
      fileManifest: liveManifest,
      artifactUrl: "/api/projects/project_live/export/theme"
    }
  ],
  generationJobs: [
    { kind: "generation", status: "running", phase: "Build", progress: 64 }
  ],
  qaReports: [
    {
      id: "qa_live",
      score: 91,
      categoryScores: {
        design: 94,
        wordpress: 89,
        accessibility: 92,
        performance: 88,
        seo: 95,
        security: 90
      },
      issues: [
        {
          id: "qa_1",
          severity: "warning",
          category: "seo",
          title: "Add service area schema",
          file: "patterns/live-card.php",
          details: "The service page needs LocalBusiness serviceArea markup."
        }
      ],
      createdAt: "2026-06-29T12:30:00.000Z"
    }
  ]
};

describe("project live data adapter", () => {
  it("uses the active project version, structured spec, running job, and stored QA report", () => {
    const data = buildProjectLiveData(liveProject);

    expect(data.activeManifest?.themeSlug).toBe("live-client-theme");
    expect(data.themeJsonPreview).toContain("#38bdf8");
    expect(data.palette.map((item) => item.color)).toEqual([
      "#111827",
      "#38bdf8"
    ]);
    expect(
      data.depthPlan.pluginSpecs.filter((plugin) => plugin.enabled)
    ).toHaveLength(3);
    expect(data.depthPlan.customPostTypes.map((cpt) => cpt.slug)).toContain(
      "projects"
    );
    expect(data.progress.find((item) => item.label === "Build")?.value).toBe(
      64
    );
    expect(data.qaReport.score).toBe(91);
    expect(data.qaReport.issues[0]?.title).toBe("Add service area schema");
  });

  it("builds downloads from manifest files instead of sample artifacts", () => {
    expect(getManifestFile(liveManifest, "style.css")?.content).toBe(
      "body{color:#111827}"
    );

    const downloads = buildThemeDownloads(liveManifest);

    expect(downloads.map((download) => download.fileName)).toEqual([
      "theme.json",
      "style.css",
      "tokens.json"
    ]);
    expect(downloads[2]?.content).toContain("live-client-theme");
  });
});
