import { describe, expect, it } from "vitest";
import {
  buildAgencyLibraryEntry,
  findComponentsByCategory,
  getNichePageRecipes
} from "./index";

describe("Phase 6 component library workflow", () => {
  it("creates private agency library entries from curated components", () => {
    const [hero] = findComponentsByCategory("hero");
    expect(hero).toBeDefined();

    const saved = buildAgencyLibraryEntry(hero!, {
      teamId: "team_123",
      savedBy: "user_123",
      visibility: "private"
    });

    expect(saved.teamId).toBe("team_123");
    expect(saved.sourceSlug).toBe(hero!.slug);
    expect(saved.visibility).toBe("private");
    expect(saved.tags).toContain("agency-library");
  });

  it("returns niche page recipes with professional polish actions", () => {
    const recipes = getNichePageRecipes("interior-design");

    expect(recipes.map((recipe) => recipe.slug)).toContain(
      "interior-project-case-study"
    );
    expect(recipes[0]?.actions).toContain("agency-polish");
    expect(recipes[0]?.actions).toContain("explain-theme");
  });
});
