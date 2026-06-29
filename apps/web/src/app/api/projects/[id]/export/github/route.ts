import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";
import { getProjectWithAuth } from "@/lib/auth-helpers";
import { GitHubService } from "@blocksmith/github";
import type { Project } from "@prisma/client";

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
    const body = await request.json();
    const { owner, repo, branchName, commitMessage, files, createPullRequest } =
      body;

    // Validate required fields
    if (!owner || !repo || !branchName || !commitMessage || !files) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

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
      files: files.map((file: any) => ({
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
