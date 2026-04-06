import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseStaffing } from "@/lib/parsers/staffing";

export const dynamic = "force-dynamic";

const STAFFING_FILE = "_psa-output/06-staffing.md";

export async function GET() {
  const content = await readDealFile(STAFFING_FILE);
  if (!content) {
    return NextResponse.json({ error: "Staffing file not found" }, { status: 404 });
  }
  const data = parseStaffing(content);
  return NextResponse.json(data);
}
