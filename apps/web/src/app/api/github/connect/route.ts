import { NextResponse } from "next/server";

/**
 * Initiates the GitHub App OAuth installation flow.
 * The actual App credentials are configured in Phase E6; until then this
 * redirects to the App's install URL if configured, otherwise returns a
 * clear "not yet available" message so the button is never a dead end.
 */
export function GET() {
  const appSlug = process.env.GITHUB_APP_SLUG;

  if (!appSlug) {
    return NextResponse.json(
      {
        error:
          "GitHub App integration is not yet configured. It will be available before launch."
      },
      { status: 503 }
    );
  }

  const installUrl = `https://github.com/apps/${appSlug}/installations/new`;
  return NextResponse.redirect(installUrl, { status: 302 });
}
