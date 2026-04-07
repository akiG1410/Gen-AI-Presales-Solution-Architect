import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { BudgetFitStatus } from "@/lib/data";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

export async function GET() {
  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  return NextResponse.json({ ok: true, budget: data.budgetConstraint });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();

  if (body.clientBudget !== null && body.clientBudget !== undefined) {
    const v = Number(body.clientBudget);
    if (!Number.isFinite(v) || v < 0) {
      return NextResponse.json({ error: "clientBudget must be a non-negative number" }, { status: 400 });
    }
  }

  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  const original = { ...data.budgetConstraint };

  if (body.clientBudget === null) {
    // Clear budget
    data.budgetConstraint = {
      clientBudget: null,
      budgetFit: null,
      estimatedCost: null,
      fitRatio: null,
      notes: body.notes ?? "",
    };
  } else {
    const clientBudget = Number(body.clientBudget);
    const grandTotal = data.effortTotals.grandTotal;
    const estimatedCost = grandTotal * 450;
    const fitRatio = Math.round((estimatedCost / clientBudget) * 100);

    let budgetFit: BudgetFitStatus;
    if (fitRatio <= 100) {
      budgetFit = "Green";
    } else if (fitRatio <= 120) {
      budgetFit = "Amber";
    } else {
      budgetFit = "Red";
    }

    data.budgetConstraint = {
      clientBudget,
      budgetFit,
      estimatedCost,
      fitRatio,
      notes: body.notes ?? "",
    };
  }

  // Audit
  const auditEntries = diffAuditEntries(
    "budget",
    original as unknown as Record<string, unknown>,
    data.budgetConstraint as unknown as Record<string, unknown>
  );

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(5, auditEntries);
  }

  return NextResponse.json({ ok: true, budget: data.budgetConstraint });
}
