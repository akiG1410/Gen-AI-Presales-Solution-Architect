import { NextResponse } from "next/server";
import { listDealDirectory, getDealFileStat, formatFileSize, writeDealFile } from "@/lib/filesystem";
import fs from "fs/promises";
import path from "path";
import { dealPath } from "@/lib/filesystem";

export const dynamic = "force-dynamic";

export async function GET() {
  const filenames = await listDealDirectory("_psa-inputs");

  const files = await Promise.all(
    filenames.map(async (name) => {
      const stat = await getDealFileStat(`_psa-inputs/${name}`);
      return {
        name,
        size: stat ? formatFileSize(stat.size) : "—",
        uploadedAt: stat?.mtime
          ? stat.mtime.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "",
      };
    })
  );

  return NextResponse.json(files);
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  // FIX #34 — FormData file upload
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const safeName = path.basename(file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    try {
      const filePath = dealPath("_psa-inputs", safeName);
      await fs.mkdir(dealPath("_psa-inputs"), { recursive: true });
      await fs.writeFile(filePath, buffer);
    } catch {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    return NextResponse.json({ name: safeName }, { status: 201 });
  }

  // Existing paste-to-md flow
  let body: { content?: string; filename?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { content, filename } = body;
  if (!content || typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "content is required" }, { status: 400 });
  }

  // Generate a timestamped filename if not provided
  const rawName = filename?.trim()
    ? filename.trim().endsWith(".md") ? filename.trim() : `${filename.trim()}.md`
    : `paste-${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}.md`;
  const name = path.basename(rawName);

  try {
    await writeDealFile(`_psa-inputs/${name}`, content);
  } catch {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  return NextResponse.json({ name }, { status: 201 });
}
