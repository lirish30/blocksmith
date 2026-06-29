import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json(
    {
      exportedAt: new Date().toISOString(),
      account: {
        name: "Logan Irish",
        email: "logan@example.com"
      },
      teams: [
        {
          name: "Blocksmith Studio",
          role: "owner",
          plan: "free"
        }
      ],
      projects: [
        {
          name: "Meridian Interiors",
          status: "planning",
          exportable: true
        }
      ]
    },
    {
      headers: {
        "Content-Disposition":
          "attachment; filename=blocksmith-account-export.json"
      }
    }
  );
}
