import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseComponentMapping } from "@/lib/parsers/component-mapping";
import { updateComponentMappingInMarkdown } from "@/lib/serializers/component-mapping";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { ComponentMapping } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const content = await readDealFile("_psa-output/03-component-mapping.md");
  if (!content) {
    return NextResponse.json(
      { error: "03-component-mapping.md not found" },
      { status: 404 }
    );
  }

  const data = parseComponentMapping(content);
  const mapping = data.mappings.find((m) => m.id === id);
  if (!mapping) {
    return NextResponse.json(
      { error: `Component mapping ${id} not found` },
      { status: 404 }
    );
  }

  return NextResponse.json(mapping);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as ComponentMapping;

  const content = await readDealFile("_psa-output/03-component-mapping.md");
  if (!content) {
    return NextResponse.json(
      { error: "03-component-mapping.md not found" },
      { status: 404 }
    );
  }

  const data = parseComponentMapping(content);
  const original = data.mappings.find((m) => m.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Component mapping ${id} not found` },
      { status: 404 }
    );
  }

  // Use the original's reqCluster to find/replace the row
  const merged: ComponentMapping = {
    ...updated,
    id,
    reqCluster: original.reqCluster,
    modifiedBy: "SA",
  };

  const newContent = updateComponentMappingInMarkdown(content, merged);
  await writeDealFile("_psa-output/03-component-mapping.md", newContent);

  // Audit trail
  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) {
    await appendAuditEntries(3, entries);
  }

  return NextResponse.json({ ok: true, updated: merged });
}
