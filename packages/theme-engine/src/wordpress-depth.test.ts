import { describe, expect, it } from "vitest";
import {
  buildWordPressDepthPlan,
  parseBriefToProjectSpec,
  runDesignDirector,
  runSitemapPlanner
} from "@blocksmith/ai";
import {
  buildCompanionPlugin,
  buildTheme,
  buildThemeWithWordPressDepth
} from "./index";

describe("Phase 7 WordPress depth theme output", () => {
  it("adds hybrid ACF templates, CPT archives/singles, SEO/forms awareness, and companion plugin files", async () => {
    const spec = parseBriefToProjectSpec(`
      Meridian Interiors is an interior design studio for high-end homeowners.
      Goal: book consultations. Budget is $12k. Needs Home, Services, Projects,
      Locations, Industries, About, Contact, Gravity Forms, Rank Math, and ACF Pro.
    `);
    const sitemap = await runSitemapPlanner(spec);
    const { directions } = await runDesignDirector(spec, sitemap);
    const baseTheme = buildTheme(spec, sitemap, directions[0]!, 1);
    const depthPlan = buildWordPressDepthPlan(spec);

    const hybridTheme = buildThemeWithWordPressDepth(baseTheme, depthPlan);
    const companion = buildCompanionPlugin({
      pluginSlug: "meridian-core",
      pluginName: "Meridian Core",
      textDomain: "meridian-core",
      depthPlan
    });

    expect(hybridTheme.files.map((file) => file.path)).toEqual(
      expect.arrayContaining([
        "acf-json/group_projects.json",
        "templates/archive-projects.html",
        "templates/single-projects.html",
        "templates/page-location.html",
        "templates/page-service.html",
        "templates/page-industry.html",
        "patterns/forms/contact-form.php",
        "patterns/seo/breadcrumbs.php"
      ])
    );
    expect(
      hybridTheme.files.find((file) => file.path === "theme.json")?.content
    ).toContain("acf");
    expect(companion.files.map((file) => file.path)).toEqual(
      expect.arrayContaining([
        "meridian-core.php",
        "includes/register-post-types.php",
        "includes/register-taxonomies.php",
        "includes/register-rest-fields.php",
        "acf-json/group_projects.json",
        "README.md"
      ])
    );
    expect(
      companion.files.find((file) => file.path === "meridian-core.php")?.content
    ).toContain("This Belongs in a Plugin");
  });

  it("adds WooCommerce basics and a server preview blueprint when WooCommerce is requested", async () => {
    const spec = parseBriefToProjectSpec(`
      Atlas Goods is a retail brand for design-conscious shoppers.
      Goal: sell products. Budget is $18k. Needs Home, Shop, Product,
      Cart, Checkout, WooCommerce, Rank Math, and ACF Pro.
    `);
    const sitemap = await runSitemapPlanner(spec);
    const { directions } = await runDesignDirector(spec, sitemap);
    const baseTheme = buildTheme(spec, sitemap, directions[0]!, 1);
    const depthPlan = buildWordPressDepthPlan(spec);

    const hybridTheme = buildThemeWithWordPressDepth(baseTheme, depthPlan);

    expect(
      depthPlan.pluginSpecs.find((plugin) => plugin.name === "WooCommerce")
        ?.enabled
    ).toBe(true);
    expect(hybridTheme.files.map((file) => file.path)).toEqual(
      expect.arrayContaining([
        "templates/archive-product.html",
        "templates/single-product.html",
        "templates/page-cart.html",
        "templates/page-checkout.html",
        "preview/server-container.json"
      ])
    );
  });

  it("exports wp-admin global settings for theme identity and selected styles", async () => {
    const spec = parseBriefToProjectSpec(`
      Meridian Interiors is an interior design studio for high-end homeowners.
      Goal: book consultations. Budget is $12k. Needs Home, Services, Projects,
      About, Contact, ACF Pro.
    `);
    const sitemap = await runSitemapPlanner(spec);
    const { directions } = await runDesignDirector(spec, sitemap);
    const theme = buildTheme(spec, sitemap, directions[0]!, 1);
    const functionsPhp = theme.files.find(
      (file) => file.path === "functions.php"
    )?.content;
    const styleCss = theme.files.find(
      (file) => file.path === "style.css"
    )?.content;

    expect(functionsPhp).toContain("add_theme_page");
    expect(functionsPhp).toContain("blocksmith_global_settings");
    expect(functionsPhp).toContain("--wp--preset--color--primary");
    expect(functionsPhp).toContain("custom-logo");
    expect(styleCss).toContain("Customize colors, fonts, and theme identity");
  });
});
