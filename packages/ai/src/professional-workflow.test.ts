import { describe, expect, it } from "vitest";
import {
  buildFigmaImportLitePlan,
  buildGitHubExportPlan,
  professionalWorkflowActionSchema
} from "./index";

describe("Phase 6 professional workflow helpers", () => {
  it("extracts a lite Figma import plan with confidence warnings", () => {
    const plan = buildFigmaImportLitePlan({
      fileName: "Client Design System",
      frames: [
        { name: "Home", width: 1440, height: 1800, componentCount: 8 },
        { name: "Services", width: 1440, height: 1600, componentCount: 3 },
        { name: "Mobile Contact", width: 390, height: 900, componentCount: 1 }
      ],
      styles: {
        colors: ["#0f172a", "#ffffff", "#d4af37"],
        fonts: ["Inter", "Playfair Display"],
        spacing: [8, 16, 24, 48]
      }
    });

    expect(plan.designSystem.colors).toEqual(["#0f172a", "#ffffff", "#d4af37"]);
    expect(plan.templateMappings.map((mapping) => mapping.template)).toEqual([
      "front-page",
      "page",
      "page"
    ]);
    expect(plan.componentCandidates).toHaveLength(3);
    expect(plan.confidenceWarnings).toContain(
      "Lite import maps structure and tokens only; it does not promise pixel-perfect parity."
    );
    expect(plan.confidence).toBeLessThan(1);
  });

  it("plans branch-per-version GitHub export with optional PR metadata", () => {
    const plan = buildGitHubExportPlan({
      owner: "agency",
      repo: "meridian-theme",
      themeSlug: "meridian-studio",
      version: 4,
      filePaths: ["theme.json", "style.css", "templates/front-page.html"],
      createPullRequest: true
    });

    expect(plan.repository.fullName).toBe("agency/meridian-theme");
    expect(plan.branchName).toBe("blocksmith/meridian-studio-v4");
    expect(plan.commitMessage).toBe(
      "Export meridian-studio v4 from Blocksmith"
    );
    expect(plan.pullRequest?.title).toContain("meridian-studio v4");
    expect(plan.changelog).toContain("3 theme files exported");
  });

  it("validates professional workflow actions as structured output", () => {
    expect(
      professionalWorkflowActionSchema.parse({
        action: "make-less-ai",
        scope: "theme",
        summary: "Reduce generic copy and add human editorial rhythm.",
        affectedFiles: ["patterns/hero.php"]
      })
    ).toMatchObject({ action: "make-less-ai" });
  });
});
