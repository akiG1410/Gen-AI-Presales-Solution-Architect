# Discovery Gate

> Aggregates low-confidence assumptions, ranks by solution impact, and generates prioritized client-facing questions for Q&A windows.

## Purpose

The Discovery Gate transforms internal uncertainty into structured client conversations. Instead of presenting a Solution Plan riddled with caveats, the SA proactively surfaces the questions that matter most — ranked by how much the answer will change the solution.

---

## When to Invoke

- **Automatically**: When any agent logs 3+ LOW-confidence assumptions
- **On demand**: When the user runs `/discovery`
- **At phase gates**: After completing Phases 1–2 (qualification + requirements) before architecture
- **Before final deliverable**: Before generating the Solution Plan (Phase 7)

---

## Aggregation Process

1. **Read** `_psa-state/assumptions-log.md`
2. **Filter** for assumptions with:
   - Confidence = LOW, OR
   - Confidence = MEDIUM with Impact rated as "high" or "critical"
3. **Deduplicate**: merge assumptions that ask essentially the same question
4. **Categorize** by impact area: Scope, Architecture, Estimation, Staffing, Timeline, Compliance

---

## Impact Scoring Methodology

Score each assumption on two axes:

| Factor | Score 1 | Score 2 | Score 3 | Score 4 | Score 5 |
|--------|---------|---------|---------|---------|---------|
| **Solution Impact** | Cosmetic change only | Minor adjustment to one phase | Moderate change to 1–2 phases | Major redesign of architecture or estimates | Potential deal-killer / Go/No-Go reversal |
| **Effort Variance** | <5% change | 5–10% change | 10–20% change | 20–50% change | >50% change |

**Priority Score** = Solution Impact × Effort Variance

**Ranking**:
- Score 15–25: **CRITICAL** — ask before proceeding
- Score 8–14: **HIGH** — ask at next client touchpoint
- Score 3–7: **MEDIUM** — ask when convenient
- Score 1–2: **LOW** — validate during discovery, no urgency

---

## Output Format: Client Q&A Document

Generate questions in this client-ready format:

```markdown
# Discovery Questions — [Client Name]

**Date**: ___
**Context**: We've completed [Phase X] of our assessment. To refine our 
solution, we need clarity on the following items, ranked by impact on 
the solution design.

## Critical (answer needed before we proceed)

1. **[Question]**
   - *Why it matters*: [1-sentence explanation of impact]
   - *Our current assumption*: [what we're assuming if unanswered]
   - *Options*: [A / B / C if applicable]

## High Priority (answer needed this week)

2. **[Question]**
   - *Why it matters*: ___
   - *Our current assumption*: ___

## Medium Priority (answer needed before final deliverable)

3. **[Question]**
   - *Why it matters*: ___
   - *Our current assumption*: ___
```

### Question Writing Rules

- Write for a business stakeholder, not a technical audience
- Lead with the business impact, not the technical detail
- Always state what you're currently assuming — this gives the client something concrete to react to
- Offer options when possible (easier to pick from a menu than answer open-ended)
- Keep questions to 1–2 sentences maximum
- Group related questions together

---

## Processing Client Answers

When the client provides answers:

1. **Match** each answer to the original assumption ID
2. **Update** `_psa-state/assumptions-log.md`: change status to VALIDATED or INVALIDATED
3. **Notify** the Orchestrator to run Change Impact Analysis
4. **Identify** which phases need re-running:
   - Phase 1 (Qualification): re-run if Go/No-Go criteria change
   - Phase 2 (Requirements): re-run if scope or compliance changes
   - Phase 3 (Mapping): re-run if technology constraints change
   - Phase 4 (Architecture): re-run if deployment model, data, or integration changes
   - Phase 5 (Estimation): re-run if complexity tier changes
   - Phase 6 (Staffing): re-run if team size, location, or timeline changes
   - Phase 7 (SP): always re-generate after upstream changes
5. **Log** all changes in `_psa-state/change-log.md`

---

## Example Discovery Questions by Category

### Scope
- "Are there additional use cases beyond [X, Y, Z] that should be included in this engagement?"
- "Is [specific capability] in scope for the initial phase or a future phase?"

### Architecture
- "Does your organization have a preferred cloud provider, or are you open to recommendation?"
- "Is on-premises deployment a requirement, or is cloud deployment acceptable?"

### Data
- "What is the approximate volume and format of the documents that will feed the knowledge base?"
- "Is the data currently in a structured format, or will significant cleaning and transformation be needed?"

### Compliance
- "Are there specific regulatory frameworks (HIPAA, SOC2, EU AI Act) that this solution must comply with?"
- "Does your organization have an existing AI governance framework?"

### Timeline
- "Is there a hard deadline driving the timeline (regulatory, competitive, budget cycle)?"
- "When can we expect environment access and data access to be provisioned?"

### Commercial
- "Is this engagement budgeted as a fixed-price or time-and-materials engagement?"
- "What is the expected budget range for the initial phase?"
