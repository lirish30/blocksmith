import { describe, expect, it } from "vitest";
import { buildWordPressDepthPlan, wordpressDepthPlanSchema } from "./index";

describe("Phase 7 WordPress depth planning", () => {
  it("plans CPTs, ACF fields, schema recommendations, and plugin boundaries", () => {
    const plan = buildWordPressDepthPlan({
      businessType: "interior design studio",
      audience: "high-end homeowners",
      goal: "book consultation calls",
      budget: "$12k",
      pages: ["Home", "Services", "Projects", "About", "Contact"],
      brand: { tone: "luxury", style: "editorial", colors: [], typography: [] },
      plugins: ["ACF Pro", "Gravity Forms", "Rank Math"],
      risks: ["Final photography is not available yet"],
      rawBrief:
        "Needs Projects, Services, Testimonials, Gravity Forms, and Rank Math."
    });

    expect(wordpressDepthPlanSchema.parse(plan).architectureTarget).toBe(
      "hybrid-acf"
    );
    expect(plan.customPostTypes.map((cpt) => cpt.slug)).toEqual([
      "projects",
      "services",
      "testimonials",
      "team"
    ]);
    expect(
      plan.customPostTypes[0]?.fields.map((field) => field.name)
    ).toContain("project_services");
    expect(plan.customPostTypes[0]?.sampleEntries).toHaveLength(12);
    expect(plan.schemaRecommendations[0]).toMatchObject({
      cptSlug: "projects",
      schemaType: "CreativeWork"
    });
    expect(
      plan.pluginSpecs
        .filter((plugin) => plugin.enabled)
        .map((plugin) => plugin.name)
    ).toEqual(["Advanced Custom Fields Pro", "Gravity Forms", "Rank Math SEO"]);
    expect(plan.boundary.companionPluginHandles).toContain(
      "Projects CPT + fields"
    );
    expect(plan.boundary.required).toBe(true);
  });
});
