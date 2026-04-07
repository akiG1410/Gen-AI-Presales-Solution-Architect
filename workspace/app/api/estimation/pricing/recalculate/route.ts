import { NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";
import { appendAuditEntries } from "@/lib/audit";
import type { PricingModelEntry } from "@/lib/data";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";
const BLENDED_RATE = 450;

export async function POST() {
  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  const grandTotal = data.effortTotals.grandTotal;
  const baseCost = grandTotal * BLENDED_RATE;

  // T&M: margin 15%
  const tmTotal = Math.round(baseCost * 1.15);

  // Fixed: risk 15% + margin 15%
  const fpTotal = Math.round(baseCost * 1.15 * 1.15);

  // Outcome: base = 50% of T&M total, bonus up to 40%
  const obBase = Math.round(tmTotal * 0.5);
  const obMax = Math.round(obBase * 1.4);

  // Hybrid: phases 1-3 T&M, phases 4-9 fixed (10% risk premium)
  // Sum WBS allocation percentages for discovery phases (1-3) vs build phases (4-9)
  let discoveryPct = 0;
  let buildPct = 0;
  for (const phase of data.wbsPhases) {
    if (phase.phaseNumber <= 3) {
      discoveryPct += phase.allocationPercent;
    } else {
      buildPct += phase.allocationPercent;
    }
  }
  const totalPct = discoveryPct + buildPct;
  const discoveryShare = totalPct > 0 ? discoveryPct / totalPct : 0.4;
  const buildShare = totalPct > 0 ? buildPct / totalPct : 0.6;

  const hybridDiscovery = Math.round(baseCost * discoveryShare);
  const hybridBuild = Math.round(baseCost * buildShare * 1.10); // 10% risk premium
  const hybridTotal = hybridDiscovery + hybridBuild;

  const fmt = (n: number) => `$${n.toLocaleString("en-US")}`;

  const models: PricingModelEntry[] = [
    {
      id: "PM-TM",
      model: "Time & Materials",
      shortName: "T&M",
      fields: {
        "Model": "Time & Materials",
        "Total PD": String(grandTotal),
        "Blended Rate": `$${BLENDED_RATE}/day`,
        "Base Cost": fmt(baseCost),
        "Margin": "15%",
        "Total Price": fmt(tmTotal),
        "Payment": "Monthly actuals",
        "Risk Allocation": "Client bears scope risk",
      },
      whenToUse: "Discovery/PoC phases, uncertain scope, client wants flexibility",
    },
    {
      id: "PM-FP",
      model: "Fixed Price",
      shortName: "Fixed",
      fields: {
        "Model": "Fixed Price",
        "Total PD": String(grandTotal),
        "Blended Rate": `$${BLENDED_RATE}/day`,
        "Base Cost": fmt(baseCost),
        "Risk Premium": "15%",
        "Margin": "15%",
        "Total Price": fmt(fpTotal),
        "Payment": "Milestone-based (4 gates)",
        "Risk Allocation": "SI bears delivery risk",
      },
      whenToUse: "Well-defined scope, client wants cost certainty, competitive bids",
    },
    {
      id: "PM-OB",
      model: "Outcome-Based",
      shortName: "Outcome",
      fields: {
        "Model": "Outcome-Based",
        "Total PD": String(grandTotal),
        "Blended Rate": `$${BLENDED_RATE}/day`,
        "Base Fee": `50% of T&M (${fmt(obBase)})`,
        "Performance Bonus": "Up to 40% tied to KPIs",
        "Total Price Range": `${fmt(obBase)}\u2013${fmt(obMax)}`,
        "Payment": "Base monthly + quarterly bonus",
        "Risk Allocation": "Shared \u2014 both parties invested in outcomes",
      },
      whenToUse: "Measurable business outcomes, long-term partnership",
    },
    {
      id: "PM-HY",
      model: "Hybrid",
      shortName: "Hybrid",
      fields: {
        "Model": "Hybrid",
        "Total PD": String(grandTotal),
        "Blended Rate": `$${BLENDED_RATE}/day`,
        "Discovery Phase (T&M)": `Phases 1\u20133: ${fmt(hybridDiscovery)}`,
        "Build Phase (Fixed)": `Phases 4\u20139: ${fmt(hybridBuild)}`,
        "Total Price": fmt(hybridTotal),
        "Payment": "T&M monthly for discovery, milestone for build",
        "Risk Allocation": "Shared \u2014 flexibility early, certainty later",
      },
      whenToUse: "Most common for GenAI \u2014 uncertainty early, predictability later",
    },
  ];

  data.pricingModels = models;

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);
  await appendAuditEntries(5, [{
    id: "pricing-recalculate",
    field: "_recalculated",
    agentValue: String(data.pricingModels.length) + " models",
    saValue: String(models.length) + " models recalculated",
    timestamp: new Date().toISOString(),
  }]);

  return NextResponse.json({
    ok: true,
    models: data.pricingModels,
    selected: data.selectedPricingModel,
  });
}
