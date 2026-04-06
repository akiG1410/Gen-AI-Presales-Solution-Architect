---
name: psa-analyze-rfx
description: "Phase 2 — Shred RFx documents into structured requirements and a compliance matrix. Requires documents in _psa-inputs/."
---

# psa-analyze-rfx

## What This Skill Does

Runs Phase 2 of the presales process: requirements analysis. The Requirements Analyst agent decomposes RFx documents (RFPs, RFIs, RFQs, SOWs) into structured requirement records using a 13-field extraction template, classifies them into a 10-category taxonomy, and produces a compliance matrix.

## Agent to Load

Read and follow: `_psa/agents/requirements-analyst/SKILL.md`

## Knowledge to Load

Read: `_psa/agents/requirements-analyst/knowledge.md`

## Templates to Use

Read from: `_psa/agents/requirements-analyst/templates/`
- `extraction-template.md` — 13-field REQ record format
- `compliance-matrix.md` — 11-column compliance matrix structure

## Input Sources

- Engagement context: `_psa-state/engagement-context.md`
- Assumptions log: `_psa-state/assumptions-log.md`
- Prior phase output: `_psa-output/01-qualification.md` (Phase 1, if available)
- Client documents: `_psa-inputs/` (RFP, RFI, RFQ, SOW files — required)

## Output Destination

Write to: `_psa-output/02-requirements.md`
Write to: `_psa-output/02a-compliance-matrix.md`

## Post-Completion

After completing this phase, run the `psa-help` logic:
- Inspect `_psa-output/` to determine what's done
- Tell the SA what the next recommended step is
- Surface any issues or low-confidence assumptions
