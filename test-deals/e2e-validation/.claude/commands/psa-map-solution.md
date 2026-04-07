---
name: psa-map-solution
description: "Phase 3 — Map extracted requirements to AI patterns and components. Determines which AI approach (RAG, fine-tuning, agents) fits each requirement."
---

# psa-map-solution

## What This Skill Does

Runs Phase 3 of the presales process: solution mapping. The Solution Mapper agent takes the structured requirements from Phase 2 and maps each to appropriate AI patterns (RAG, fine-tuning, agents), selects frameworks, and produces a component mapping table.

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

Read and follow: `_psa/agents/solution-mapper/SKILL.md`

## Knowledge to Load

Read: `_psa/agents/solution-mapper/knowledge.md`

## Templates to Use

Read from: `_psa/agents/solution-mapper/templates/`
- `component-mapping.md` — requirements-to-component mapping table

## Input Sources

- Engagement context: `_psa-state/engagement-context.md`
- Assumptions log: `_psa-state/assumptions-log.md`
- Prior phase output: `_psa-output/02-requirements.md` (Phase 2 — required)

## Output Destination

Write to: `_psa-output/03-component-mapping.md`

## Post-Completion

After completing this phase, run the `psa-help` logic:
- Inspect `_psa-output/` to determine what's done
- Tell the SA what the next recommended step is
- Surface any issues or low-confidence assumptions
