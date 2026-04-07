---
name: psa-help
description: "Inspect the current engagement state and outputs. Reports which phases are complete, what's pending, and recommends the next action. Run anytime to get oriented."
---

# psa-help

## What This Skill Does

Provides a status overview and next-step guidance for the current engagement. The SA runs this whenever they want to know where things stand, what to do next, or whether any issues need attention.

## No Agent Loaded

This skill does NOT load any agent SKILL.md. It is an orchestration-level inspection.

## Steps

1. **Scan `_psa-output/`** to check which phase files have content (not empty):
   - `01-qualification.md` — Phase 1
   - `02-requirements.md` — Phase 2
   - `02a-compliance-matrix.md` — Phase 2 supplement
   - `02b-win-strategy.md` — Phase 2b (Win Strategy)
   - `03-component-mapping.md` — Phase 3
   - `04-architecture.md` — Phase 4
   - `05-estimation.md` — Phase 5
   - `06-staffing.md` — Phase 6
   - `07-solution-plan.md` — Phase 7
   - `discovery-questions.md` — Discovery Gate output

2. **Scan `_psa-state/assumptions-log.md`** for LOW-confidence entries. Count them and note which phases they belong to.

3. **Scan `_psa-state/change-log.md`** for any unresolved changes (Critical or Major severity without a re-run noted).

4. **Report to the SA**:
   - Phases complete (with key metrics if available)
   - Phases pending
   - Next recommended action (the next sequential phase, or `psa-discovery` if many low-confidence assumptions)
   - Any issues: unresolved changes, many LOW-confidence assumptions, missing input documents

## Post-Completion

If issues are found:
- 3+ LOW-confidence assumptions → suggest running `psa-discovery` before proceeding
- Unresolved Critical/Major changes → suggest running `psa-change-impact` to assess re-runs
- Missing prior phase output for next phase → tell the SA which phase to run first
