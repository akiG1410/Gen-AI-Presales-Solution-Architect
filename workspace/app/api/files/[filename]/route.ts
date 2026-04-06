import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { dealPath } from "@/lib/filesystem";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { filename: string } }
) {
  const { filename } = await Promise.resolve(params);
  const filePath = dealPath("_psa-inputs", filename);

  try {
    const buffer = await fs.readFile(filePath);
    return new NextResponse(buffer, {
      headers: {
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Type": "application/octet-stream",
      },
    });
  } catch {
    return NextResponse.json(
      { error: `File ${filename} not found` },
      { status: 404 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { filename: string } }
) {
  const { filename } = await Promise.resolve(params);
  const { newName } = (await req.json()) as { newName: string };

  if (!newName || !newName.trim()) {
    return NextResponse.json({ error: "newName is required" }, { status: 400 });
  }

  const oldPath = dealPath("_psa-inputs", filename);
  const newPath = dealPath("_psa-inputs", newName.trim());

  try {
    await fs.rename(oldPath, newPath);
    return NextResponse.json({ ok: true, newName: newName.trim() });
  } catch {
    return NextResponse.json(
      { error: `Failed to rename ${filename}` },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { filename: string } }
) {
  const { filename } = await Promise.resolve(params);
  const filePath = dealPath("_psa-inputs", filename);

  try {
    await fs.unlink(filePath);
    return NextResponse.json({ ok: true, deleted: filename });
  } catch {
    return NextResponse.json(
      { error: `Failed to delete ${filename}` },
      { status: 500 }
    );
  }
}
