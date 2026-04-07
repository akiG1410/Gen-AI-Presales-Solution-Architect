import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { dealPath } from "@/lib/filesystem";

export const dynamic = "force-dynamic";

function safeName(raw: string): string {
  return path.basename(raw);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { filename: string } }
) {
  const { filename } = await Promise.resolve(params);
  const safe = safeName(filename);

  let filePath: string;
  try {
    filePath = dealPath("_psa-inputs", safe);
  } catch {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  try {
    const buffer = await fs.readFile(filePath);
    return new NextResponse(buffer, {
      headers: {
        "Content-Disposition": `attachment; filename="${safe}"`,
        "Content-Type": "application/octet-stream",
      },
    });
  } catch {
    return NextResponse.json(
      { error: `File ${safe} not found` },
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

  let oldPath: string;
  let newPath: string;
  try {
    oldPath = dealPath("_psa-inputs", safeName(filename));
    newPath = dealPath("_psa-inputs", safeName(newName.trim()));
  } catch {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  try {
    await fs.rename(oldPath, newPath);
    return NextResponse.json({ ok: true, newName: safeName(newName.trim()) });
  } catch {
    return NextResponse.json(
      { error: `Failed to rename ${safeName(filename)}` },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { filename: string } }
) {
  const { filename } = await Promise.resolve(params);
  const safe = safeName(filename);

  let filePath: string;
  try {
    filePath = dealPath("_psa-inputs", safe);
  } catch {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  try {
    await fs.unlink(filePath);
    return NextResponse.json({ ok: true, deleted: safe });
  } catch {
    return NextResponse.json(
      { error: `Failed to delete ${safe}` },
      { status: 500 }
    );
  }
}
