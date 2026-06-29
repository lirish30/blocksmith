import { Octokit } from "@octokit/rest";
import { createAppAuth } from "@octokit/auth-app";

export interface GitHubAppConfig {
  appId: string;
  privateKey: string;
  clientId: string;
  clientSecret: string;
}

export interface GitHubExportOptions {
  owner: string;
  repo: string;
  branchName: string;
  commitMessage: string;
  files: Array<{
    path: string;
    content: string;
  }>;
  createPullRequest?: boolean;
  pullRequestTitle?: string;
  pullRequestBody?: string;
}

export class GitHubService {
  private octokit: Octokit;
  private config: GitHubAppConfig;

  constructor(config: GitHubAppConfig) {
    this.config = config;

    this.octokit = new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: config.appId,
        privateKey: config.privateKey,
        clientId: config.clientId,
        clientSecret: config.clientSecret
      }
    });
  }

  /**
   * Creates or updates a repository with theme files
   */
  async exportToRepo(options: GitHubExportOptions): Promise<{
    success: boolean;
    commitSha?: string;
    pullRequestUrl?: string;
    error?: string;
  }> {
    try {
      // Create or update files in the repository
      const commitSha = await this.commitFiles(options);

      if (options.createPullRequest) {
        const pullRequest = await this.createPullRequest({
          owner: options.owner,
          repo: options.repo,
          title: options.pullRequestTitle || options.commitMessage,
          body:
            options.pullRequestBody || `Exported theme files from Blocksmith`,
          head: options.branchName,
          base: "main"
        });

        return {
          success: true,
          commitSha,
          pullRequestUrl: pullRequest?.html_url
        };
      }

      return {
        success: true,
        commitSha
      };
    } catch (error) {
      console.error("GitHub export error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      };
    }
  }

  private async commitFiles(options: GitHubExportOptions): Promise<string> {
    // Get the current branch reference
    const { data: refData } = await this.octokit.git.getRef({
      owner: options.owner,
      repo: options.repo,
      ref: `heads/${options.branchName}`
    });

    const baseSha = refData.object.sha;

    // Create blobs for each file
    const fileBlobs = await Promise.all(
      options.files.map(async (file) => {
        const { data: blob } = await this.octokit.git.createBlob({
          owner: options.owner,
          repo: options.repo,
          content: file.content
        });

        return {
          path: file.path,
          mode: "100644" as const,
          type: "blob" as const,
          sha: blob.sha
        };
      })
    );

    // Create a new tree with the file blobs
    const { data: tree } = await this.octokit.git.createTree({
      owner: options.owner,
      repo: options.repo,
      base_tree: baseSha,
      tree: fileBlobs
    });

    // Create a new commit
    const { data: commit } = await this.octokit.git.createCommit({
      owner: options.owner,
      repo: options.repo,
      message: options.commitMessage,
      tree: tree.sha,
      parents: [baseSha]
    });

    // Update the branch reference to point to the new commit
    await this.octokit.git.updateRef({
      owner: options.owner,
      repo: options.repo,
      ref: `heads/${options.branchName}`,
      sha: commit.sha
    });

    return commit.sha;
  }

  private async createPullRequest(params: {
    owner: string;
    repo: string;
    title: string;
    body: string;
    head: string;
    base: string;
  }) {
    try {
      const { data: pullRequest } = await this.octokit.pulls.create({
        owner: params.owner,
        repo: params.repo,
        title: params.title,
        body: params.body,
        head: params.head,
        base: params.base
      });

      return pullRequest;
    } catch (error) {
      console.error("Error creating pull request:", error);
      return null;
    }
  }

  /**
   * Checks if a repository exists and the user has access
   */
  async checkRepoAccess(owner: string, repo: string): Promise<boolean> {
    try {
      await this.octokit.repos.get({
        owner,
        repo
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Gets installation URL for the GitHub App
   */
  getInstallationUrl(): string {
    return `https://github.com/apps/${this.config.appId}/installations/new`;
  }
}
