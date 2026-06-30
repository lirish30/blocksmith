import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { findComponentBySlug } from "@blocksmith/components";
import { getAuthContext, getProjectWithAuth } from "@/lib/auth-helpers";

const saveComponentSchema = z.object({
  slug: z.string().min(1)
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const [ctx, project] = await Promise.all([
    getAuthContext(),
    getProjectWithAuth(id)
  ]);

  if (!ctx || !project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = saveComponentSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const component = findComponentBySlug(body.data.slug);
  if (!component) {
    return NextResponse.json({ error: "Component not found" }, { status: 404 });
  }

  const saved = await db.component.create({
    data: {
      teamId: ctx.teamId,
      name: component.name,
      category: component.category,
      description: component.description,
      recipe: JSON.parse(JSON.stringify(component.recipe)) as object,
      isPrivate: true
    }
  });

  return NextResponse.json({ component: saved }, { status: 201 });
}
