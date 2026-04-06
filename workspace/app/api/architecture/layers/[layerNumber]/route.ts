import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseArchitecture } from "@/lib/parsers/architecture";
import { serializeArchitecture } from "@/lib/serializers/architecture";
import { appendAuditEntries } from "@/lib/audit";
import type { AuditEntry } from "@/lib/audit";

export const dynamic = "force-dynamic";

const ARCH_FILE = "_psa-output/04-architecture.md";

export async function GET(
  _req: NextRequest,
  { params }: { params: { layerNumber: string } }
) {
  const { layerNumber } = await Promise.resolve(params);
  const num = parseInt(layerNumber, 10);
  if (isNaN(num) || num < 1 || num > 6) {
    return NextResponse.json({ error: "Invalid layer number" }, { status: 400 });
  }
  const content = await readDealFile(ARCH_FILE);
  if (!content) {
    return NextResponse.json({ error: "Architecture file not found" }, { status: 404 });
  }
  const data = parseArchitecture(content);
  const layer = data.layers.find((l) => l.layerNumber === num);
  if (!layer) {
    return NextResponse.json({ error: "Layer not found" }, { status: 404 });
  }
  return NextResponse.json(layer);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { layerNumber: string } }
) {
  const { layerNumber } = await Promise.resolve(params);
  const num = parseInt(layerNumber, 10);
  if (isNaN(num) || num < 1 || num > 6) {
    return NextResponse.json({ error: "Invalid layer number" }, { status: 400 });
  }
  const body = await req.json();
  const content = await readDealFile(ARCH_FILE);
  if (!content) {
    return NextResponse.json({ error: "Architecture file not found" }, { status: 404 });
  }
  const data = parseArchitecture(content);
  const layerIdx = data.layers.findIndex((l) => l.layerNumber === num);
  if (layerIdx === -1) {
    return NextResponse.json({ error: "Layer not found" }, { status: 404 });
  }

  const original = data.layers[layerIdx];
  const auditEntries: AuditEntry[] = [];

  if (body.narrative !== undefined && body.narrative !== original.narrative) {
    auditEntries.push({
      id: `Layer-${num}`,
      field: "narrative",
      agentValue: original.narrative,
      saValue: body.narrative,
      timestamp: new Date().toISOString(),
    });
    data.layers[layerIdx] = { ...original, narrative: body.narrative };
  }

  const newContent = serializeArchitecture(data);
  await writeDealFile(ARCH_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(4, auditEntries);
  }
  return NextResponse.json({ ok: true, updated: data.layers[layerIdx] });
}
