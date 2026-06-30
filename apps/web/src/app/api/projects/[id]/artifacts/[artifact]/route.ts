import { NextResponse } from "next/server";
import { buildExportBundle } from "@blocksmith/qa";
import { getProjectWithAuth } from "@/lib/auth-helpers";
import {
  buildProjectLiveData,
  buildThemeDownloads
} from "@/lib/project-live-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; artifact: string }> }
) {
  const { id, artifact } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const liveData = buildProjectLiveData(project);
  const manifest = liveData.activeManifest;
  if (!manifest) {
    return NextResponse.json(
      { error: "No active theme version" },
      { status: 404 }
    );
  }

  const downloads = buildThemeDownloads(manifest);
  const directDownload = downloads.find(
    (item) => item.fileName === artifact || item.label === artifact
  );
  if (directDownload) {
    return fileResponse(
      directDownload.content,
      directDownload.mimeType,
      directDownload.fileName
    );
  }

  const bundle = buildExportBundle(manifest, liveData.qaReport, {
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    secret: "blocksmith-mvp-preview",
    baseUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  });
  const bundleArtifact =
    bundle.packages.find((item) => item.kind === artifact) ??
    bundle.documents.find((item) => item.kind === artifact);

  if (bundleArtifact) {
    return base64FileResponse(
      bundleArtifact.contentBase64,
      bundleArtifact.mimeType,
      bundleArtifact.fileName
    );
  }

  if (artifact === "launch-checklist") {
    return fileResponse(
      `# Launch Checklist\n\n- Install ${manifest.themeName}\n- Review Theme Health Score: ${liveData.qaReport.score}\n- Share preview link with client\n`,
      "text/markdown",
      `${manifest.themeSlug}-launch-checklist.md`
    );
  }

  if (artifact === "playground-blueprint") {
    return fileResponse(
      JSON.stringify(
        {
          landingPage: "/",
          preferredVersions: { php: "8.3", wp: "latest" },
          features: { networking: true }
        },
        null,
        2
      ),
      "application/json",
      `${manifest.themeSlug}-blueprint.json`
    );
  }

  return NextResponse.json({ error: "Artifact not found" }, { status: 404 });
}

function base64FileResponse(
  contentBase64: string,
  mimeType: string,
  fileName: string
) {
  return fileResponse(Buffer.from(contentBase64, "base64"), mimeType, fileName);
}

function fileResponse(
  content: string | Buffer,
  mimeType: string,
  fileName: string
) {
  return new NextResponse(
    typeof content === "string" ? content : new Uint8Array(content),
    {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${fileName}"`
      }
    }
  );
}
