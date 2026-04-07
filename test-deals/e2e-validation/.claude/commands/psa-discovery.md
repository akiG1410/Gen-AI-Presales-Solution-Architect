---
name: psa-discovery
description: "Generate prioritized client-facing questions from low-confidence assumptions. Run this between phases or when psa-help flags many uncertain assumptions."
---

# psa-discovery

## What This Skill Does

Aggregates all low-confidence assumptions from the engagement, ranks them by solution impact, and generates a prioritized list of client-facing questions. The SA sends these questions to the client; when answers come back, they run `psa-feed-answers` to process them.

## Resources to Load

- Read: `_psa/shared/discovery-gate.md` (aggregation and scoring methodology)
- Read: `_psa-state/assumptions-log.md` (all assumptions with confidence levels)
- Read: `_psa-state/engagement-context.md` (client context for question framing)

## Steps

1. Load `_psa/shared/discovery-gate.md` for the scoring and prioritization methodology
2. Read `_psa-state/assumptions-log.md` and filter for LOW-confidence and critical MEDIUM-confidence entries
3. Rank assumptions by solution impact score (per Discovery Gate methodology)
4. Generate client-facing questions — clear, non-technical, actionable
5. Group questions by topic (technical, commercial, compliance, organizational)
6. Write output to `_psa-output/discovery-questions.md`

## Output Destination

Write to: `_psa-output/discovery-questions.md`

## Post-Completion

After generating questions:
- Tell the SA how many questions were generated and their priority breakdown
- Instruct the SA to send questions to the client
- When answers arrive, drop them in `_psa-inputs/` and run `psa-feed-answers`
