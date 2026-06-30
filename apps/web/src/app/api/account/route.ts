import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { getAuthContext } from "@/lib/auth-helpers";

const patchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  defaultArchitecture: z
    .enum(["block_theme", "hybrid_acf", "classic"])
    .optional(),
  exportReadyEmails: z.boolean().optional(),
  productUpdates: z.boolean().optional()
});

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = patchSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const { name, defaultArchitecture, exportReadyEmails, productUpdates } =
    body.data;

  await db.$transaction([
    ...(name
      ? [
          db.user.update({
            where: { id: ctx.userId },
            data: { name }
          })
        ]
      : []),
    db.accountSetting.upsert({
      where: { userId: ctx.userId },
      create: {
        userId: ctx.userId,
        defaultArchitecture: defaultArchitecture ?? "block_theme",
        exportReadyEmails: exportReadyEmails ?? true,
        productUpdates: productUpdates ?? true
      },
      update: {
        ...(defaultArchitecture ? { defaultArchitecture } : {}),
        ...(exportReadyEmails === undefined ? {} : { exportReadyEmails }),
        ...(productUpdates === undefined ? {} : { productUpdates })
      }
    })
  ]);

  return NextResponse.json({ ok: true });
}
