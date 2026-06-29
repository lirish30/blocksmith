export const componentLibraryScope = "curated-block-patterns";

export interface ComponentEntry {
  name: string;
  slug: string;
  category: string;
  description: string;
  tags: string[];
  recipe: ComponentRecipe;
}

export interface ComponentRecipe {
  patternSlug: string;
  sections: string[];
  variants: string[];
  requiredPlugins: string[];
}

export interface AgencyLibraryEntry {
  id: string;
  teamId: string;
  savedBy: string;
  sourceSlug: string;
  name: string;
  category: string;
  visibility: "private" | "team";
  tags: string[];
  recipe: ComponentRecipe;
  savedAt: Date;
}

export type ProfessionalRecipeAction =
  | "make-less-ai"
  | "agency-polish"
  | "explain-theme";

export interface NichePageRecipe {
  name: string;
  slug: string;
  niche: string;
  template: "front-page" | "page" | "single" | "archive" | "landing";
  description: string;
  sections: string[];
  actions: ProfessionalRecipeAction[];
}

export const curatedComponents: ComponentEntry[] = [
  // ---------------------------------------------------------------------------
  // Hero variants
  // ---------------------------------------------------------------------------
  {
    name: "Hero — Centered",
    slug: "hero-centered",
    category: "hero",
    description:
      "Full-width hero with centered headline, subtext, and dual CTA buttons.",
    tags: ["hero", "above-fold", "cta", "headline"],
    recipe: {
      patternSlug: "hero/centered",
      sections: ["headline", "subtext", "cta-buttons"],
      variants: ["dark-bg", "light-bg", "image-bg"],
      requiredPlugins: []
    }
  },
  {
    name: "Hero — Split",
    slug: "hero-split",
    category: "hero",
    description: "50/50 split: text left, featured image right.",
    tags: ["hero", "split", "image", "cta"],
    recipe: {
      patternSlug: "hero/split",
      sections: ["headline", "subtext", "cta-button", "hero-image"],
      variants: ["text-left", "text-right"],
      requiredPlugins: []
    }
  },
  {
    name: "Hero — Editorial",
    slug: "hero-editorial",
    category: "hero",
    description:
      "Magazine-style hero with oversized headline, rule accent, and wide image.",
    tags: ["hero", "editorial", "luxury", "premium"],
    recipe: {
      patternSlug: "hero/editorial",
      sections: ["rule-accent", "large-headline", "subcolumns", "full-image"],
      variants: ["serif", "sans"],
      requiredPlugins: []
    }
  },
  {
    name: "Hero — Minimal",
    slug: "hero-minimal",
    category: "hero",
    description: "Simple centered hero with single CTA — maximum white space.",
    tags: ["hero", "minimal", "clean", "light"],
    recipe: {
      patternSlug: "hero/minimal",
      sections: ["headline", "subtext", "cta-button"],
      variants: ["no-image"],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // Services
  // ---------------------------------------------------------------------------
  {
    name: "Services — 3-Column Cards",
    slug: "services-3col",
    category: "services",
    description:
      "Three service cards side by side with icon, title, and description.",
    tags: ["services", "features", "cards", "3-column"],
    recipe: {
      patternSlug: "services/grid-3col",
      sections: ["section-heading", "3-cards"],
      variants: ["icon-top", "number-top"],
      requiredPlugins: []
    }
  },
  {
    name: "Services — 2-Column Cards",
    slug: "services-2col",
    category: "services",
    description:
      "Two larger service cards — good for fewer, more complex offerings.",
    tags: ["services", "features", "cards", "2-column"],
    recipe: {
      patternSlug: "services/grid-2col",
      sections: ["section-heading", "2-cards"],
      variants: ["icon-left", "icon-top"],
      requiredPlugins: []
    }
  },
  {
    name: "Services — Icon List",
    slug: "services-icon-list",
    category: "services",
    description:
      "Vertical list of services with icon + title + description, editorial style.",
    tags: ["services", "list", "icons", "editorial"],
    recipe: {
      patternSlug: "services/list-icons",
      sections: ["section-heading", "icon-list"],
      variants: ["divider", "no-divider"],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // Testimonials
  // ---------------------------------------------------------------------------
  {
    name: "Testimonial — Band Quote",
    slug: "testimonial-band-quote",
    category: "testimonials",
    description:
      "Dark-background band with large pull quote and attribution — high impact.",
    tags: ["testimonial", "quote", "band", "social-proof"],
    recipe: {
      patternSlug: "testimonials/band-quote",
      sections: ["quote-mark", "quote-text", "attribution"],
      variants: ["dark", "accent-color"],
      requiredPlugins: []
    }
  },
  {
    name: "Testimonial — Grid Cards",
    slug: "testimonial-grid",
    category: "testimonials",
    description:
      "3-column grid of testimonial cards with star rating and avatar.",
    tags: ["testimonial", "grid", "cards", "social-proof"],
    recipe: {
      patternSlug: "testimonials/grid-cards",
      sections: ["section-heading", "3-testimonial-cards"],
      variants: ["with-stars", "no-stars"],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // CTAs
  // ---------------------------------------------------------------------------
  {
    name: "CTA — Centered",
    slug: "cta-centered",
    category: "cta",
    description:
      "Full-width CTA section with headline, subtext, and centered button.",
    tags: ["cta", "conversion", "centered"],
    recipe: {
      patternSlug: "cta/centered",
      sections: ["cta-headline", "cta-subtext", "cta-button"],
      variants: ["accent-bg", "primary-bg"],
      requiredPlugins: []
    }
  },
  {
    name: "CTA — Split",
    slug: "cta-split",
    category: "cta",
    description:
      "Left: headline + text. Right: form or button — good for lead gen.",
    tags: ["cta", "split", "lead-gen", "form"],
    recipe: {
      patternSlug: "cta/split",
      sections: ["cta-text", "cta-form-or-button"],
      variants: ["with-gravity-form", "button-only"],
      requiredPlugins: ["Gravity Forms"]
    }
  },
  {
    name: "CTA — Banner",
    slug: "cta-banner",
    category: "cta",
    description:
      "Compact full-width banner bar — ideal for bottom of sections.",
    tags: ["cta", "banner", "compact"],
    recipe: {
      patternSlug: "cta/banner",
      sections: ["cta-text", "cta-button"],
      variants: ["primary-bg", "accent-bg"],
      requiredPlugins: []
    }
  },
  {
    name: "CTA — Minimal",
    slug: "cta-minimal",
    category: "cta",
    description: "Single text link CTA — understated, editorial-friendly.",
    tags: ["cta", "minimal", "editorial", "link"],
    recipe: {
      patternSlug: "cta/minimal",
      sections: ["cta-text", "cta-link"],
      variants: [],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // Project / Portfolio grid
  // ---------------------------------------------------------------------------
  {
    name: "Project Grid — Masonry",
    slug: "project-masonry",
    category: "portfolio",
    description: "Pinterest-style masonry grid — dynamic and image-heavy.",
    tags: ["portfolio", "projects", "masonry", "grid", "gallery"],
    recipe: {
      patternSlug: "portfolio/masonry",
      sections: ["section-heading", "masonry-query-loop"],
      variants: ["3-col", "2-col"],
      requiredPlugins: []
    }
  },
  {
    name: "Project Grid — Equal Cards",
    slug: "project-grid-equal",
    category: "portfolio",
    description: "3-column uniform card grid with image, title, and excerpt.",
    tags: ["portfolio", "projects", "grid", "cards"],
    recipe: {
      patternSlug: "portfolio/grid-equal",
      sections: ["section-heading", "equal-card-query-loop"],
      variants: ["3-col", "2-col"],
      requiredPlugins: []
    }
  },
  {
    name: "Project Grid — Featured List",
    slug: "project-list-featured",
    category: "portfolio",
    description:
      "Alternating image + text rows — great for detailed case studies.",
    tags: ["portfolio", "projects", "list", "alternating"],
    recipe: {
      patternSlug: "portfolio/list-featured",
      sections: ["section-heading", "alternating-feature-rows"],
      variants: ["image-left", "image-right-first"],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // Team
  // ---------------------------------------------------------------------------
  {
    name: "Team Grid",
    slug: "team-grid",
    category: "team",
    description: "4-column team member cards with photo, name, and role.",
    tags: ["team", "people", "about", "grid"],
    recipe: {
      patternSlug: "team/grid",
      sections: ["section-heading", "team-cards"],
      variants: ["4-col", "3-col"],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // FAQ
  // ---------------------------------------------------------------------------
  {
    name: "FAQ — Accordion",
    slug: "faq-accordion",
    category: "faq",
    description: "Collapsible FAQ list using native WP accordion blocks.",
    tags: ["faq", "accordion", "questions"],
    recipe: {
      patternSlug: "faq/accordion",
      sections: ["section-heading", "accordion-items"],
      variants: ["2-col", "single-col"],
      requiredPlugins: []
    }
  },

  // ---------------------------------------------------------------------------
  // Contact
  // ---------------------------------------------------------------------------
  {
    name: "Contact — Gravity Form",
    slug: "contact-gravity-form",
    category: "contact",
    description:
      "Contact section with intro text and embedded Gravity Form shortcode.",
    tags: ["contact", "form", "gravity-forms"],
    recipe: {
      patternSlug: "contact/gravity-form",
      sections: ["section-heading", "contact-details", "gravity-form"],
      variants: ["split-layout", "centered"],
      requiredPlugins: ["Gravity Forms"]
    }
  },
  {
    name: "Contact — Native Form",
    slug: "contact-native",
    category: "contact",
    description: "Contact section with WP native contact form block.",
    tags: ["contact", "form", "native"],
    recipe: {
      patternSlug: "contact/native",
      sections: ["section-heading", "contact-details", "wp-form"],
      variants: ["centered"],
      requiredPlugins: []
    }
  }
];

export function findComponentsByCategory(category: string): ComponentEntry[] {
  return curatedComponents.filter((c) => c.category === category);
}

export function findComponentsByTags(tags: string[]): ComponentEntry[] {
  return curatedComponents.filter((c) =>
    tags.some((tag) => c.tags.includes(tag))
  );
}

export function findComponentBySlug(slug: string): ComponentEntry | undefined {
  return curatedComponents.find((c) => c.slug === slug);
}

export function getComponentsRequiringPlugin(plugin: string): ComponentEntry[] {
  return curatedComponents.filter((c) =>
    c.recipe.requiredPlugins.includes(plugin)
  );
}

export function filterComponentsForSpec(plugins: string[]): ComponentEntry[] {
  return curatedComponents.filter((c) =>
    c.recipe.requiredPlugins.every((p) => plugins.includes(p))
  );
}

export function buildAgencyLibraryEntry(
  component: ComponentEntry,
  options: {
    teamId: string;
    savedBy: string;
    visibility?: AgencyLibraryEntry["visibility"];
  }
): AgencyLibraryEntry {
  return {
    id: `${options.teamId}:${component.slug}`,
    teamId: options.teamId,
    savedBy: options.savedBy,
    sourceSlug: component.slug,
    name: component.name,
    category: component.category,
    visibility: options.visibility ?? "team",
    tags: [...new Set([...component.tags, "agency-library"])],
    recipe: component.recipe,
    savedAt: new Date()
  };
}

export const nichePageRecipes: NichePageRecipe[] = [
  {
    name: "Interior Project Case Study",
    slug: "interior-project-case-study",
    niche: "interior-design",
    template: "single",
    description:
      "Before/after story, design constraints, gallery, testimonial, and consultation CTA.",
    sections: [
      "hero-editorial",
      "project-masonry",
      "testimonial-band-quote",
      "cta-minimal"
    ],
    actions: ["agency-polish", "explain-theme"]
  },
  {
    name: "Local Service Landing Page",
    slug: "local-service-landing",
    niche: "professional-services",
    template: "landing",
    description:
      "Search-aware service page with proof, process, FAQs, form CTA, and local trust blocks.",
    sections: [
      "hero-centered",
      "services-3col",
      "faq-accordion",
      "contact-gravity-form"
    ],
    actions: ["make-less-ai", "agency-polish", "explain-theme"]
  },
  {
    name: "Attorney Practice Area",
    slug: "attorney-practice-area",
    niche: "law-firm",
    template: "page",
    description:
      "Compliance-conscious practice area layout with scannable issues, process, proof, and intake CTA.",
    sections: [
      "hero-minimal",
      "services-icon-list",
      "testimonial-grid",
      "cta-centered"
    ],
    actions: ["make-less-ai", "explain-theme"]
  }
];

export function getNichePageRecipes(niche: string): NichePageRecipe[] {
  return nichePageRecipes.filter((recipe) => recipe.niche === niche);
}
