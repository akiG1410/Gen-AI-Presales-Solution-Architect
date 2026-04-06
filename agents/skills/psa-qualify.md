---
name: psa-qualify
description: "Phase 1 — Run deal qualification. Screens for deal-killers, assesses AI maturity, and produces a weighted Go/No-Go scorecard."
---

# psa-qualify

## What This Skill Does

Runs Phase 1 of the presales process: deal qualification. The Qualifier agent screens the opportunity for deal-killers, assesses client AI maturity across six dimensions, applies the MEDDPICC-AI framework, and produces a weighted Go/No-Go scorecard with a numeric recommendation.

## Agent to Load

Read and follow: `_psa/agents/qualifier/SKILL.md`

## Knowledge to Load

Read: `_psa/agents/qualifier/knowledge.md`

## Templates to Use

Read from: `_psa/agents/qualifier/templates/`
- `go-nogo-scorecard.md` — blank scorecard to fill

## Input Sources

- Engagement context: `_psa-state/engagement-context.md`
- Assumptions log: `_psa-state/assumptions-log.md`
- Client documents: `_psa-inputs/` (opportunity briefs, client context)
- Industry profile: `_psa/shared/industry-profiles/` (if client industry is known)

## Output Destination

Write to: `_psa-output/01-qualification.md`

## Post-Completion

After completing this phase, run the `psa-help` logic:
- Inspect `_psa-output/` to determine what's done
- Tell the SA what the next recommended step is
- Surface any issues or low-confidence assumptions
