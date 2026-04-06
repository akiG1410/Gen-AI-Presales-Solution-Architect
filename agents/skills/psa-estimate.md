---
name: psa-estimate
description: "Phase 5 — Calculate effort estimates in person-days. Uses complexity scoring, effort multipliers, and a 9-phase WBS to produce calibrated estimates."
---

# psa-estimate

## What This Skill Does

Runs Phase 5 of the presales process: effort estimation. The Estimator agent scores complexity across seven dimensions, applies effort multipliers, derives a use case inventory, and produces calibrated person-day estimates with a 9-phase Work Breakdown Structure.

## Precondition Check (run before loading the agent)

1. Read `_psa-state/assumptions-log.md`
2. Count assumptions where Confidence = LOW and Status = OPEN
3. Count assumptions where Confidence = MEDIUM and Impact = HIGH or CRITICAL and Status = OPEN
4. If the combined count is >= 3:
   - **STOP** and warn the SA: "There are [N] unvalidated assumptions (X LOW, Y MEDIUM/HIGH+) that affect downstream phases. Running `/psa-discovery` first is strongly recommended."
   - List the assumption IDs and one-line summaries
   - Ask the SA: "Proceed anyway, or run discovery first?"
   - If the SA chooses to proceed: continue, but add an `[ASSUMPTION-DEPENDENT]` banner at the top of the phase output file noting which assumptions are unresolved
5. If the count is < 3: proceed normally

## Agent to Load

Read and follow: `_psa/agents/estimator/SKILL.md`

## Knowledge to Load

Read: `_psa/agents/estimator/knowledge.md`

## Templates to Use

Read from: `_psa/agents/estimator/templates/`
- `effort-table.md` — blank effort estimation table
- `wbs-template.md` — 9-phase WBS template
- `inventory-template.md` — use case inventory derivation format

## Input Sources

- Engagement context: `_psa-state/engagement-context.md`
- Assumptions log: `_psa-state/assumptions-log.md`
- Prior phase output: `_psa-output/04-architecture.md` (Phase 4 — required)
- Prior phase output: `_psa-output/03-component-mapping.md` (Phase 3 — for use case inventory)

## Output Destination

Write to: `_psa-output/05-estimation.md`

## Post-Completion

After completing this phase, run the `psa-help` logic:
- Inspect `_psa-output/` to determine what's done
- Tell the SA what the next recommended step is
- Surface any issues or low-confidence assumptions
