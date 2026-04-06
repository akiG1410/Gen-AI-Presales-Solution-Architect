---
name: psa-generate-sp
description: "Phase 7 — Assemble the complete 14-section Solution Plan from all prior phase outputs. This is the final deliverable."
---

# psa-generate-sp

## What This Skill Does

Runs Phase 7 of the presales process: Solution Plan generation. The Solution Plan Generator agent reads all prior phase outputs (01 through 06), the consolidated assumptions log, and the engagement context to assemble a complete 14-section Solution Plan — the final deliverable for the engagement.

## Hard Gate (run before loading the agent)

Phase 7 is the final deliverable — it enforces a hard gate, not just a warning.

1. Read `_psa-state/assumptions-log.md`
2. Count assumptions where Confidence = LOW and Status = OPEN
3. Count assumptions where Confidence = MEDIUM and Impact = HIGH or CRITICAL and Status = OPEN
4. Check if `_psa-output/discovery-questions.md` has content (non-empty, non-zero bytes)
5. **If combined count >= 3 AND discovery-questions.md is empty:**
   - **REFUSE** to generate the Solution Plan
   - Tell the SA: "The Solution Plan cannot be generated with [N] unvalidated assumptions. Run `/psa-discovery` to generate client questions, then `/psa-feed-answers` when responses arrive."
   - List the assumption IDs and one-line summaries
   - **STOP** — do not proceed
6. **If discovery questions exist but no answers have been fed back** (no VALIDATED/INVALIDATED entries in assumptions log):
   - **WARN** but allow: "Discovery questions were generated but no client answers have been processed. The Solution Plan will include caveats on [N] unvalidated assumptions."
   - Add an `[ASSUMPTION-DEPENDENT]` banner at the top of the output file
7. If combined count < 3: proceed normally

## Agent to Load

Read and follow: `_psa/agents/solution-plan-generator/SKILL.md`

## Knowledge to Load

Read: `_psa/agents/solution-plan-generator/knowledge.md`

## Templates to Use

Read from: `_psa/agents/solution-plan-generator/templates/`
- `solution-plan-template.md` — blank 14-section SP template
- `risk-register.md` — pre-populated 15-entry risk register
- `raci-template.md` — 10-role x 6-phase RACI matrix

## Input Sources

- Engagement context: `_psa-state/engagement-context.md`
- Assumptions log: `_psa-state/assumptions-log.md`
- All prior phase outputs:
  - `_psa-output/01-qualification.md`
  - `_psa-output/02-requirements.md`
  - `_psa-output/02a-compliance-matrix.md`
  - `_psa-output/03-component-mapping.md`
  - `_psa-output/04-architecture.md`
  - `_psa-output/05-estimation.md`
  - `_psa-output/06-staffing.md`

## Output Destination

Write to: `_psa-output/07-solution-plan.md`

## Post-Completion

After completing this phase, run the `psa-help` logic:
- Inspect `_psa-output/` to determine what's done
- Tell the SA that the Solution Plan is complete
- Surface any issues, unresolved assumptions, or recommended reviews
