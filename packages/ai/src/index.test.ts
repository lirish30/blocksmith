import { describe, expect, it } from "vitest";
import {
  parseBriefToProjectSpec,
  promptRegistry,
  projectSpecSchema,
  repairStructuredOutput,
  revisionPrompts,
  routeModelForTask
} from "./index";
import {
  clientTranslatorPrompt,
  designDirectorPrompt,
  revisionAgentPrompt,
  sitemapPlannerPrompt
} from "../prompts";

describe("Phase 1 AI scaffold", () => {
  it("parses a messy service-business brief into a validated project spec", () => {
    const spec = parseBriefToProjectSpec(`
      Meridian Interiors is an interior design studio for high-end homeowners.
      Goal: book consultations. Budget is $12k. Needs Home, Services, Projects,
      About, Contact, Gravity Forms, Rank Math, and a luxury editorial tone.
      Risk: no final photography yet.
    `);

    expect(projectSpecSchema.parse(spec)).toMatchObject({
      businessType: "interior design studio",
      audience: "high-end homeowners",
      goal: "book consultations",
      budget: "$12k"
    });
    expect(spec.pages).toEqual([
      "Home",
      "Services",
      "Projects",
      "About",
      "Contact"
    ]);
    expect(spec.plugins).toContain("Gravity Forms");
    expect(spec.risks).toContain("no final photography yet");
  });

  it("repairs fenced structured output before schema validation", () => {
    const repaired = repairStructuredOutput(
      '```json\n{"businessType":"law firm","audience":"local clients","goal":"lead capture","budget":"unknown","pages":["Home"],"brand":{"tone":"calm","style":"professional"},"plugins":[],"risks":[]}\n```',
      projectSpecSchema
    );

    expect(repaired.businessType).toBe("law firm");
    expect(repaired.pages).toEqual(["Home"]);
  });

  it("routes model tasks by capability and cost sensitivity", () => {
    expect(routeModelForTask("plan").reasoning).toBe("high");
    expect(routeModelForTask("copy-edit").costTier).toBe("low");
    expect(routeModelForTask("code").structuredOutput).toBe(true);
  });

  it("loads agent prompts from versioned prompt files", () => {
    expect(promptRegistry.sitemapPlanner.system).toBe(sitemapPlannerPrompt);
    expect(promptRegistry.designDirector.system).toBe(designDirectorPrompt);
    expect(revisionPrompts.clientTranslator.system).toBe(
      clientTranslatorPrompt
    );
    expect(revisionPrompts.revisionAgent.system).toBe(revisionAgentPrompt);
  });
});
