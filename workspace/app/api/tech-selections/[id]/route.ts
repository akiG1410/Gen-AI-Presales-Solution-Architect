import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseArchitecture } from "@/lib/parsers/architecture";
import { serializeArchitecture } from "@/lib/serializers/architecture";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { TechSelection } from "@/lib/data";

export const dynamic = "force-dynamic";

const ARCH_FILE = "_psa-output/04-architecture.md";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const content = await readDealFile(ARCH_FILE);
  if (!content) {
    return NextResponse.json({ error: "Architecture file not found" }, { status: 404 });
  }
  const data = parseArchitecture(content);
  for (const layer of data.layers) {
    const found = layer.techSelections.find((t) => t.id === id);
    if (found) return NextResponse.json(found);
  }
  return NextResponse.json({ error: `Tech selection ${id} not found` }, { status: 404 });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();
  const content = await readDealFile(ARCH_FILE);
  if (!content) {
    return NextResponse.json({ error: "Architecture file not found" }, { status: 404 });
  }
  const data = parseArchitecture(content);

  let found: TechSelection | null = null;
  let foundLayerIdx = -1;
  let foundTechIdx = -1;
  for (let li = 0; li < data.layers.length; li++) {
    const ti = data.layers[li].techSelections.findIndex((t) => t.id === id);
    if (ti !== -1) {
      found = data.layers[li].techSelections[ti];
      foundLayerIdx = li;
      foundTechIdx = ti;
      break;
    }
  }
  if (!found) {
    return NextResponse.json({ error: `Tech selection ${id} not found` }, { status: 404 });
  }

  const merged: TechSelection = {
    ...found,
    ...(body.selectedTechnology !== undefined && { selectedTechnology: body.selectedTechnology }),
    ...(body.rationale !== undefined && { rationale: body.rationale }),
    ...(body.alternativesConsidered !== undefined && { alternativesConsidered: body.alternativesConsidered }),
    modifiedBy: "SA",
  };

  data.layers[foundLayerIdx].techSelections[foundTechIdx] = merged;

  const entries = diffAuditEntries(
    id,
    found as unknown as Record<string, unknown>,
    merged as unknown as Record<string, unknown>
  );

  const newContent = serializeArchitecture(data);
  await writeDealFile(ARCH_FILE, newContent);
  if (entries.length > 0) {
    await appendAuditEntries(4, entries);
  }
  return NextResponse.json({ ok: true, updated: merged });
}
