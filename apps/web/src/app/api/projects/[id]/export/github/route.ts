import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";
import { getProjectWithAuth } from "@/lib/auth-helpers";
import { GitHubService } from "@blocksmith/github";
import { z } from "zod";

const githubExportInputSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  branchName: z.string().min(1),
  commitMessage: z.string().min(1),
  files: z.array(
    z.object({
      path: z.string().min(1),
      content: z.string()
    })
  ),
  createPullRequest: z.boolean().default(true)
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const appSlug = process.env.GITHUB_APP_SLUG;
  if (!appSlug) {
    return NextResponse.json(
      { error: "GitHub App not configured" },
      { status: 500 }
    );
  }

  return NextResponse.redirect(
    `https://github.com/apps/${appSlug}/installations/new?state=${encodeURIComponent(id)}`
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Verify GitHub app configuration exists
  const appId = process.env.GITHUB_APP_ID;
  const privateKey = process.env.GITHUB_APP_PRIVATE_KEY;
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!appId || !privateKey || !clientId || !clientSecret) {
    return NextResponse.json(
      { error: "GitHub App not configured" },
      { status: 500 }
    );
  }

  try {
    const body = githubExportInputSchema.safeParse(await request.json());
    if (!body.success) {
      return NextResponse.json(
        { error: body.error.flatten() },
        { status: 422 }
      );
    }

    const { owner, repo, branchName, commitMessage, files, createPullRequest } =
      body.data;

    // Get the latest theme version to export
    const latestVersion = await db.themeVersion.findFirst({
      where: { projectId: id },
      orderBy: { version: "desc" }
    });

    if (!latestVersion) {
      return NextResponse.json(
        { error: "No theme version found to export" },
        { status: 400 }
      );
    }

    // Initialize GitHub service
    const githubService = new GitHubService({
      appId,
      privateKey,
      clientId,
      clientSecret
    });

    // Perform the export
    const result = await githubService.exportToRepo({
      owner,
      repo,
      branchName,
      commitMessage,
      files: files.map((file) => ({
        path: file.path,
        content: file.content
      })),
      createPullRequest
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    // Get the user ID for the project owner
    const projectWithMemberships = await db.project.findUnique({
      where: { id },
      include: {
        team: {
          include: {
            memberships: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    const ownerId = projectWithMemberships?.team.memberships[0]?.userId;

    // Log the export event
    if (ownerId) {
      await db.generationJob.create({
        data: {
          kind: "github_export",
          status: "completed",
          input: { projectId: id, owner, repo, branchName },
          output: {
            commitSha: result.commitSha,
            pullRequestUrl: result.pullRequestUrl
          },
          costCents: 0, // GitHub export is free
          projectId: id,
          ownerId
        }
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("GitHub export error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
