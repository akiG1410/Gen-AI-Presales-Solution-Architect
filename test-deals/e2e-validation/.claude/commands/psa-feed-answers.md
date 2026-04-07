---
name: psa-feed-answers
description: "Process client responses that arrived in _psa-inputs/. Updates engagement context, runs change impact analysis, and reports which phases need re-running."
---

# psa-feed-answers

## What This Skill Does

Ingests new client information (answers to discovery questions, updated constraints, new documents) from `_psa-inputs/`, updates the engagement state, and runs change impact analysis to determine which completed phases are affected.

## Resources to Load

- Read: `_psa/ORCHESTRATOR.md` (Change Impact Analysis workflow)
- Read: `_psa-state/engagement-context.md` (current client context)
- Read: `_psa-state/change-log.md` (existing change history)
- Read: `_psa-state/assumptions-log.md` (to update resolved assumptions)

## Steps

1. Read new client responses from `_psa-inputs/` (SA drops response docs there)
2. Identify what's new: answers to specific discovery questions, updated constraints, new requirements, or corrections
3. Update `_psa-state/engagement-context.md` with the new information
4. For each piece of new information, run Change Impact Analysis per `_psa/ORCHESTRATOR.md`:
   - Log the change in `_psa-state/change-log.md` with date, source, and description
   - Identify which completed phases are affected
   - Score severity: **Critical** (invalidates output) / **Major** (requires update) / **Minor** (note only)
5. Update `_psa-state/assumptions-log.md` — mark resolved assumptions as CONFIRMED or INVALIDATED
6. Report to the SA which phases need re-running and why

## Post-Completion

After processing:
- Summarize what new information was ingested
- List affected phases with severity ratings
- Recommend specific `psa-*` skills to re-run (e.g., "Re-run `psa-architect` — deployment model changed from cloud to on-prem")
- If no phases affected, confirm the engagement is still on track
