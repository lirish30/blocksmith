import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";

const createMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  mode: z.enum(["build", "edit", "explain", "qa", "export"]),
  content: z.string().min(1),
  metadata: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()])
    )
    .optional()
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const messages = await db.chatMessage.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "asc" }
  });

  return NextResponse.json({ messages });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const input = createMessageSchema.parse(await request.json());
  const message = await db.chatMessage.create({
    data: {
      projectId: id,
      role: input.role,
      mode: input.mode,
      content: input.content,
      metadata: input.metadata
    }
  });

  return NextResponse.json({ message }, { status: 201 });
}
