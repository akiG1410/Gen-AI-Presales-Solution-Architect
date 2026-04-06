---
name: psa-change-impact
description: "Re-run impact analysis on demand. Reads the change log, cross-references against completed phase outputs, and reports which phases are affected with severity ratings."
---

# psa-change-impact

## What This Skill Does

Performs a comprehensive review of all logged changes against completed phase outputs. Use this when you want a fresh assessment of change impact — for example, after multiple rounds of client feedback, or before generating the final Solution Plan.

## Resources to Load

- Read: `_psa/ORCHESTRATOR.md` (Change Impact Analysis workflow)
- Read: `_psa-state/change-log.md` (all logged changes)
- Read: `_psa-state/engagement-context.md` (current context)
- Read: All completed files in `_psa-output/` (to cross-reference)

## Steps

1. Read `_psa-state/change-log.md` for all logged changes with their dates and descriptions
2. Read each completed phase output in `_psa-output/` to understand current deliverable content
3. Cross-reference each change against each phase output:
   - Does this change affect assumptions made in the phase?
   - Does this change invalidate specific recommendations or calculations?
   - Does this change require new analysis not present in the phase output?
4. Score each affected phase:
   - **Critical** — output is invalidated and must be re-run
   - **Major** — output needs significant updates, re-run recommended
   - **Minor** — output is still valid, note the change for awareness
5. Report to the SA with a clear action plan

## Post-Completion

After analysis:
- Present a change impact matrix (change × phase × severity)
- Recommend a re-run sequence (which phases, in what order)
- Flag any cascading impacts (e.g., re-running Phase 4 means Phases 5-7 also need re-running)
