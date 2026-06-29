import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; dirId: string }> }
) {
  const { id, dirId } = await params;

  const direction = await db.designDirection.findUnique({
    where: { id: dirId }
  });

  if (!direction || direction.projectId !== id) {
    return NextResponse.json({ error: "Direction not found" }, { status: 404 });
  }

  // Deselect all, then select the chosen one
  await db.$transaction([
    db.designDirection.updateMany({
      where: { projectId: id },
      data: { isSelected: false }
    }),
    db.designDirection.update({
      where: { id: dirId },
      data: { isSelected: true }
    }),
    db.project.update({
      where: { id },
      data: { status: "generating" }
    })
  ]);

  const updated = await db.designDirection.findUnique({ where: { id: dirId } });
  return NextResponse.json({ direction: updated });
}
