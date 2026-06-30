import {
  buildWordPressDepthPlan,
  projectSpecSchema,
  type WordPressDepthPlan
} from "@blocksmith/ai";
import {
  createThemeHealthReport,
  themeHealthReportSchema,
  themeManifestSchema,
  type QaCategory,
  type QaIssue,
  type ThemeHealthReport,
  type ThemeManifest
} from "@blocksmith/qa";

export interface ProjectLiveDataInput {
  brief: {
    rawBrief: string;
    structuredSpec: unknown;
  } | null;
  versions: Array<{
    id: string;
    version: number;
    label: string | null;
    fileManifest?: unknown;
    artifactUrl?: string | null;
  }>;
  generationJobs: Array<{
    kind: string;
    status: string;
    phase?: string | null;
    progress: number;
  }>;
  qaReports?: Array<{
    id: string;
    score: number;
    categoryScores: unknown;
    issues: unknown;
    createdAt: string | Date;
  }>;
}

export interface ThemeDownload {
  fileName: string;
  label: string;
  mimeType: string;
  content: string;
}

const EMPTY_DEPTH_PLAN: WordPressDepthPlan = {
  architectureTarget: "block-theme",
  customPostTypes: [],
  schemaRecommendations: [],
  pluginSpecs: [],
  boundary: {
    required: false,
    themeHandles: ["Templates, parts, patterns, and theme assets"],
    companionPluginHandles: [],
    callout: "No companion plugin requirement has been detected yet."
  },
  generatedPages: [],
  awareness: { seo: [], forms: [], deferred: [] }
};

const categoryLabels: Record<QaCategory, string> = {
  design: "Design",
  wordpress: "WordPress",
  accessibility: "Accessibility",
  performance: "Performance",
  seo: "SEO",
  security: "Security"
};

const categoryWeights: Record<QaCategory, number> = {
  design: 0.16,
  wordpress: 0.2,
  accessibility: 0.2,
  performance: 0.16,
  seo: 0.14,
  security: 0.14
};

const qaCategories = Object.keys(categoryLabels) as QaCategory[];

export function getActiveManifest(
  project: ProjectLiveDataInput | null
): ThemeManifest | null {
  const parsed = themeManifestSchema.safeParse(
    project?.versions[0]?.fileManifest
  );
  return parsed.success ? parsed.data : null;
}

export function getManifestFile(
  manifest: ThemeManifest | null | undefined,
  path: string
) {
  return manifest?.files.find((file) => file.path === path) ?? null;
}

export function buildThemeDownloads(manifest: ThemeManifest): ThemeDownload[] {
  const themeJson = getManifestFile(manifest, "theme.json")?.content ?? "{}";
  const styleCss = getManifestFile(manifest, "style.css")?.content ?? "";
  const tokensJson = JSON.stringify(
    {
      themeSlug: manifest.themeSlug,
      themeName: manifest.themeName,
      themeVersion: manifest.themeVersion,
      themeJson: parseJson(themeJson)
    },
    null,
    2
  );

  return [
    {
      fileName: "theme.json",
      label: "theme.json",
      mimeType: "application/json",
      content: themeJson
    },
    {
      fileName: "style.css",
      label: "style.css",
      mimeType: "text/css",
      content: styleCss
    },
    {
      fileName: "tokens.json",
      label: "tokens.json",
      mimeType: "application/json",
      content: tokensJson
    }
  ];
}

export function buildProjectLiveData(project: ProjectLiveDataInput | null) {
  const activeManifest = getActiveManifest(project);
  const themeJsonPreview =
    getManifestFile(activeManifest, "theme.json")?.content ?? "{}";
  const themeJson = parseJson(themeJsonPreview) as {
    settings?: {
      color?: {
        palette?: Array<{ name?: string; slug?: string; color?: string }>;
      };
      typography?: {
        fontFamilies?: Array<{ name?: string; fontFamily?: string }>;
      };
      spacing?: { spacingSizes?: Array<{ slug?: string; size?: string }> };
    };
  };
  const spec = projectSpecSchema.safeParse(project?.brief?.structuredSpec);
  const depthPlan = spec.success
    ? buildWordPressDepthPlan(spec.data)
    : EMPTY_DEPTH_PLAN;
  const qaReport =
    project?.qaReports?.[0] !== undefined
      ? normalizeStoredQaReport(project.qaReports[0])
      : activeManifest
        ? createThemeHealthReport(activeManifest)
        : emptyQaReport();

  return {
    activeManifest,
    depthPlan,
    themeJson,
    themeJsonPreview,
    palette: extractPalette(themeJson),
    typography: themeJson.settings?.typography?.fontFamilies ?? [],
    spacing: themeJson.settings?.spacing?.spacingSizes ?? [],
    downloads: activeManifest ? buildThemeDownloads(activeManifest) : [],
    progress: buildProgress(project),
    qaReport
  };
}

function buildProgress(project: ProjectLiveDataInput | null) {
  const latestJob = project?.generationJobs[0];
  const phase = latestJob?.phase ?? latestJob?.kind ?? "";
  const phaseProgress = latestJob?.progress ?? 0;
  const hasManifest = Boolean(getActiveManifest(project));

  return [
    { label: "Brief", value: project?.brief ? 100 : 0 },
    {
      label: "Design",
      value: phaseMatch(phase, "design") ? phaseProgress : hasManifest ? 100 : 0
    },
    {
      label: "Build",
      value:
        phaseMatch(phase, "build") || phaseMatch(phase, "generation")
          ? phaseProgress
          : hasManifest
            ? 100
            : 0
    },
    {
      label: "Review",
      value:
        phaseMatch(phase, "review") || phaseMatch(phase, "qa")
          ? phaseProgress
          : project?.qaReports?.length
            ? 100
            : 0
    },
    { label: "Export", value: hasManifest ? 100 : 0 }
  ];
}

function phaseMatch(phase: string, target: string) {
  return phase.toLowerCase().includes(target);
}

function extractPalette(themeJson: {
  settings?: {
    color?: {
      palette?: Array<{ name?: string; slug?: string; color?: string }>;
    };
  };
}) {
  return (themeJson.settings?.color?.palette ?? [])
    .filter((item) => typeof item.color === "string")
    .map((item) => ({
      label: item.name ?? item.slug ?? "Color",
      color: item.color as string
    }));
}

function normalizeStoredQaReport(report: {
  score: number;
  categoryScores: unknown;
  issues: unknown;
  createdAt: string | Date;
}): ThemeHealthReport {
  const scores =
    typeof report.categoryScores === "object" && report.categoryScores !== null
      ? (report.categoryScores as Record<string, unknown>)
      : {};
  const issues = Array.isArray(report.issues)
    ? report.issues.map((issue, index) => normalizeIssue(issue, index))
    : [];

  return themeHealthReportSchema.parse({
    score: report.score,
    status:
      issues.some((issue) => issue.severity === "error") || report.score < 75
        ? report.score < 75
          ? "blocked"
          : "needs-fixes"
        : report.score >= 90
          ? "ready"
          : "needs-fixes",
    categories: qaCategories.map((category) => {
      const scoreValue = scores[category];
      const categoryIssues = issues.filter(
        (issue) => issue.category === category
      );
      return {
        category,
        label: categoryLabels[category],
        score: typeof scoreValue === "number" ? scoreValue : report.score,
        weight: categoryWeights[category],
        issueCount: categoryIssues.length
      };
    }),
    issues,
    openIssueCount: issues.filter((issue) => issue.severity !== "pass").length,
    generatedAt: report.createdAt
  });
}

function normalizeIssue(issue: unknown, index: number): QaIssue {
  const raw =
    typeof issue === "object" && issue !== null
      ? (issue as Record<string, unknown>)
      : {};
  const category = qaCategories.includes(raw.category as QaCategory)
    ? (raw.category as QaCategory)
    : "wordpress";
  const severity =
    raw.severity === "error" ||
    raw.severity === "warning" ||
    raw.severity === "info" ||
    raw.severity === "pass"
      ? raw.severity
      : "warning";

  return {
    id: typeof raw.id === "string" ? raw.id : `issue_${index + 1}`,
    category,
    severity,
    title: typeof raw.title === "string" ? raw.title : "Theme issue",
    file: typeof raw.file === "string" ? raw.file : "theme.json",
    details:
      typeof raw.details === "string"
        ? raw.details
        : "Review this issue before handoff.",
    fix: {
      available:
        typeof raw.fix === "object" && raw.fix !== null
          ? Boolean((raw.fix as Record<string, unknown>).available)
          : true,
      label:
        typeof raw.fix === "object" &&
        raw.fix !== null &&
        typeof (raw.fix as Record<string, unknown>).label === "string"
          ? ((raw.fix as Record<string, unknown>).label as string)
          : "Fix issue",
      diffPreview:
        typeof raw.fix === "object" &&
        raw.fix !== null &&
        typeof (raw.fix as Record<string, unknown>).diffPreview === "string"
          ? ((raw.fix as Record<string, unknown>).diffPreview as string)
          : "Scoped revision will update the affected file."
    }
  };
}

function emptyQaReport(): ThemeHealthReport {
  return themeHealthReportSchema.parse({
    score: 0,
    status: "blocked",
    categories: qaCategories.map((category) => ({
      category,
      label: categoryLabels[category],
      score: 0,
      weight: categoryWeights[category],
      issueCount: 0
    })),
    issues: [],
    openIssueCount: 0,
    generatedAt: new Date()
  });
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}
