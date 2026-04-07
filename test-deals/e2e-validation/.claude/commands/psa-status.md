---
name: psa-status
description: "Show a metrics dashboard for the current engagement. Reads each completed phase output and extracts key numbers: qualification score, requirement count, complexity tier, effort estimate, team size, risk count."
---

# psa-status

## What This Skill Does

Provides an executive summary dashboard of the engagement's key metrics. Unlike `psa-help` (which focuses on next steps), `psa-status` focuses on numbers — the quantitative outputs from each completed phase.

## No Agent Loaded

This skill does NOT load any agent SKILL.md. It reads phase outputs directly.

## Steps

1. **Read each completed phase output** from `_psa-output/` and extract key metrics:

   | Phase | File | Metrics to Extract |
   |-------|------|--------------------|
   | 1 | `01-qualification.md` | Overall score (x/5.0), Go/No-Go recommendation, deal-killer flags |
   | 2 | `02-requirements.md` | Total requirement count, MoSCoW breakdown, compliance items |
   | 2b | `02b-win-strategy.md` | Win probability %, positioning assessment, top 3 win themes, deal risk count |
   | 3 | `03-component-mapping.md` | Component count, primary AI pattern (RAG/agents/fine-tuning) |
   | 4 | `04-architecture.md` | Architecture layers used, deployment model, key technology choices |
   | 5 | `05-estimation.md` | Total person-days, complexity tier, cost estimate |
   | 6 | `06-staffing.md` | Peak FTE count, team composition, duration |
   | 7 | `07-solution-plan.md` | Section count completed, risk count, assumption count |

2. **Read `_psa-state/assumptions-log.md`** for assumption totals by confidence level.

3. **Present the dashboard** as a formatted summary table.

## Post-Completion

Show the dashboard and note any phases not yet complete (marked as "—" in the table).
