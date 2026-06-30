import { describe, expect, it, vi } from "vitest";
import { processNextGenerationJob } from "./index";

const spec = {
  businessType: "interior design studio",
  audience: "high-end homeowners",
  goal: "book consultations",
  budget: "$12k",
  pages: ["Home", "Projects"],
  brand: { tone: "luxury", style: "editorial" },
  plugins: [],
  risks: []
};

const sitemap = {
  pages: [
    {
      name: "Home",
      slug: "/",
      templateType: "front-page",
      description: "Home page",
      priority: "primary",
      patternSections: ["hero", "project-grid"]
    }
  ],
  themeSlug: "meridian-studio",
  textDomain: "meridian-studio",
  requiredTemplates: ["front-page", "page"],
  notes: "test"
};

const direction = {
  label: "Editorial Luxury",
  description: "Refined editorial direction",
  styleWords: ["editorial", "refined", "premium"],
  tokens: {
    palette: {
      primary: "#1a1612",
      secondary: "#f4f0ea",
      accent: "#c8b89a",
      background: "#f4f0ea",
      surface: "#ffffff",
      text: "#1a1612",
      textMuted: "#8b7a62",
      border: "#ded4c7"
    },
    typography: {
      headingFont: "Playfair Display",
      bodyFont: "Inter",
      headingWeight: "600",
      bodyWeight: "400",
      baseSize: "16px",
      scaleRatio: "1.25",
      lineHeightBase: "1.6",
      letterSpacingHeading: "-0.01em"
    },
    spacing: {
      unit: "4px",
      containerMaxWidth: "1200px",
      contentWidth: "760px",
      sectionPaddingY: "96px",
      blockGap: "24px"
    },
    borders: { radius: "8px", radiusLg: "16px", width: "1px", color: "#ded4c7" }
  },
  patternChoices: {
    hero: "hero-editorial",
    servicesGrid: "cards-hover",
    testimonials: "band-quote",
    cta: "cta-split",
    projectGrid: "masonry"
  }
};

describe("processNextGenerationJob", () => {
  it("claims a queued generation job and persists a completed theme version", async () => {
    const job = {
      id: "job_1",
      projectId: "project_1",
      input: { projectId: "project_1", spec, sitemap, direction }
    };
    const db = {
      generationJob: {
        findFirst: vi.fn().mockResolvedValue(job),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        update: vi.fn().mockResolvedValue({})
      },
      themeVersion: {
        findFirst: vi.fn().mockResolvedValue({ version: 2 }),
        create: vi.fn().mockResolvedValue({
          id: "version_3",
          version: 3,
          label: "v3 — Editorial Luxury"
        })
      },
      project: {
        update: vi.fn().mockResolvedValue({})
      }
    };

    const result = await processNextGenerationJob(db);

    expect(result?.status).toBe("completed");
    expect(db.generationJob.updateMany).toHaveBeenCalledWith({
      where: { id: "job_1", status: "queued" },
      data: { status: "running", phase: "plan", progress: 10 }
    });
    const createArgs = db.themeVersion.create.mock.calls[0]?.[0] as {
      data: {
        projectId: string;
        version: number;
        fileManifest: { themeSlug: string };
      };
    };
    expect(createArgs.data.projectId).toBe("project_1");
    expect(createArgs.data.version).toBe(3);
    expect(createArgs.data.fileManifest.themeSlug).toBe("meridian-studio");

    const finalUpdate = db.generationJob.update.mock.calls.at(-1)?.[0] as {
      where: { id: string };
      data: {
        status: string;
        phase: string;
        progress: number;
        output: {
          versionId: string;
          version: number;
          label: string | null;
          fileCount: number;
          themeSlug: string;
        };
      };
    };
    expect(finalUpdate.where.id).toBe("job_1");
    expect(finalUpdate.data.status).toBe("completed");
    expect(finalUpdate.data.phase).toBe("export");
    expect(finalUpdate.data.progress).toBe(100);
    expect(finalUpdate.data.output.versionId).toBe("version_3");
    expect(finalUpdate.data.output.version).toBe(3);
    expect(finalUpdate.data.output.label).toBe("v3 — Editorial Luxury");
    expect(finalUpdate.data.output.fileCount).toBeGreaterThan(0);
    expect(finalUpdate.data.output.themeSlug).toBe("meridian-studio");
  });
});
