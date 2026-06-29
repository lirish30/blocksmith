import { describe, expect, it } from "vitest";
import {
  parseBriefToProjectSpec,
  runDesignDirector,
  runSitemapPlanner,
  themeManifestSchema
} from "@blocksmith/ai";
import { buildTheme, regenerateSectionAlternatives } from "./index";

describe("Phase 3 magic moment", () => {
  it("runs brief to direction to preview manifest to selected-section refinement to a versioned theme", async () => {
    const spec = parseBriefToProjectSpec(`
      Meridian Interiors is an interior design studio for high-end homeowners.
      Goal: book consultations. Budget is $12k. Needs Home, Services, Projects,
      About, Contact, Gravity Forms, Rank Math, and a luxury editorial tone.
      Risk: no final photography yet.
    `);

    const sitemap = await runSitemapPlanner(spec);
    const { directions } = await runDesignDirector(spec, sitemap);
    const selectedDirection = directions[0]!;

    expect(directions).toHaveLength(3);
    expect(selectedDirection.patternChoices.hero).toBeTruthy();

    const previewVersion = buildTheme(spec, sitemap, selectedDirection, 1);
    expect(themeManifestSchema.parse(previewVersion).themeVersion).toBe(
      "1.0.1"
    );
    expect(
      previewVersion.files.some((file) => file.path === "patterns/hero.php")
    ).toBe(true);
    expect(
      previewVersion.files.some(
        (file) => file.path === "templates/front-page.html"
      )
    ).toBe(true);

    const refined = regenerateSectionAlternatives(previewVersion, "hero", 2);

    expect(refined.alternatives).toHaveLength(3);
    expect(themeManifestSchema.parse(refined.manifest).themeVersion).toBe(
      "1.0.2"
    );
    expect(
      refined.manifest.files.find((file) => file.path === "patterns/hero.php")
        ?.content
    ).toContain("Alternative 1");
    expect(
      refined.manifest.files.find(
        (file) => file.path === "templates/front-page.html"
      )
    ).toEqual(
      previewVersion.files.find(
        (file) => file.path === "templates/front-page.html"
      )
    );
  });
});
