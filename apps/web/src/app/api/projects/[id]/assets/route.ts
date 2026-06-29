import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";

const assetMetadataSchema = z.object({
  kind: z.enum(["logo", "image", "brand-kit", "screenshot"]).default("image")
});

const s3EnvSchema = z.object({
  S3_ENDPOINT: z.string().url(),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(1)
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  const metadata = assetMetadataSchema.parse({
    kind: formData.get("kind") ?? "image"
  });
  const s3Env = s3EnvSchema.parse(process.env);
  const s3 = new S3Client({
    endpoint: s3Env.S3_ENDPOINT,
    region: "auto",
    forcePathStyle: true,
    credentials: {
      accessKeyId: s3Env.S3_ACCESS_KEY_ID,
      secretAccessKey: s3Env.S3_SECRET_ACCESS_KEY
    }
  });
  const storageKey = `projects/${id}/assets/${crypto.randomUUID()}-${file.name}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: s3Env.S3_BUCKET,
      Key: storageKey,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type || "application/octet-stream"
    })
  );

  const asset = await db.asset.create({
    data: {
      projectId: id,
      kind: metadata.kind,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      storageKey,
      metadata: {
        size: file.size,
        storage: "s3-compatible"
      }
    }
  });

  return NextResponse.json({ asset }, { status: 201 });
}
