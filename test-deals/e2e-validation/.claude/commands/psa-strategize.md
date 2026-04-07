---
name: psa-strategize
description: "Phase 2b — Develop win strategy and competitive positioning from Phase 2 requirements and competitive intelligence. Produces an internal deal strategy document."
---

# psa-strategize

## What This Skill Does

Runs Phase 2b of the presales process: win strategy and competitive positioning. The Win Strategist agent takes the initial win themes from Phase 2 (requirements analysis), combines them with competitive intelligence provided by the SA, and produces a comprehensive deal strategy document with SWOT analysis, competitive positioning matrix, refined win themes, Challenger Sale narrative, competitor-specific counter-strategies, and deal risk assessment.

This output is an **internal pursuit document** — it informs solution design and proposal strategy but is not shared with the client.

## Agent to Load

Read and follow: `_psa/agents/win-strategist/SKILL.md`

## Knowledge to Load

Read: `_psa/agents/win-strategist/knowledge.md`

## Templates to Use

Read from: `_psa/agents/win-strategist/templates/`
- `win-strategy-template.md` — 6-section win strategy document structure

## Input Sources

- Engagement context: `_psa-state/engagement-context.md`
- Assumptions log: `_psa-state/assumptions-log.md`
- Prior phase outputs:
  - `_psa-output/01-qualification.md` (Phase 1, if available)
  - `_psa-output/02-requirements.md` (Phase 2 — **required**)
  - `_psa-output/02a-compliance-matrix.md` (Phase 2 supplement)
- Competitive intelligence: `_psa-inputs/` or pasted text from the SA
- Industry profile: `_psa/shared/industry-profiles/` (if client industry is known)

### Important: Competitive Intelligence Input

This agent requires competitive intelligence as input. The SA should provide one or more of:

- Identified competitor names
- Competitor proposals or pricing (if available)
- Client's stated evaluation criteria and weights
- Intelligence about incumbent relationships or preferred vendors
- Any RFP sections describing the competitive landscape

If no competitive intelligence is available, the agent will fall back to the knowledge base profiles for the most likely competitors based on the client's industry vertical and engagement size.

## Output Destination

Write to: `_psa-output/02b-win-strategy.md`

## Post-Completion

After completing this phase, run the `psa-help` logic:
- Inspect `_psa-output/` to determine what's done
- Tell the SA what the next recommended step is
- Surface any issues or low-confidence assumptions

The recommended next step is `/psa-map-solution` (Phase 3 — Solution Mapping).
