# Assumption Engine

> Cross-cutting intelligence module used by all agents to fill information gaps with calibrated, confidence-weighted defaults.

## Purpose

In presales, complete information is rare. The Assumption Engine provides a disciplined methodology for making, documenting, and managing assumptions rather than silently guessing or stalling.

---

## When to Assume vs. When to Ask

### ASSUME (with logged confidence) when:
- The information gap is common for early-stage opportunities
- An industry-standard default exists (e.g., compliance requirements for BFSI)
- The assumption is LOW-RISK: getting it wrong changes estimates by <10%
- The client hasn't been engaged yet (pre-RFP qualification)
- Waiting for the answer would block all downstream work

### ASK (via Discovery Gate) when:
- The information gap is UNIQUE to this client (no industry default)
- Getting it wrong changes estimates by >20%
- The assumption affects the Go/No-Go decision
- Multiple valid options exist with very different implications
- The answer involves commercial or legal commitments

### ESCALATE (flag immediately) when:
- The gap could be a deal-killer (one of the 5 hard-stop criteria)
- Regulatory ambiguity that could block the solution entirely
- Client has contradictory requirements

---

## Confidence Scoring

Every assumption must be scored:

| Confidence | Definition | Source | Action |
|-----------|-----------|--------|--------|
| **HIGH** | Evidence-based — stated by client, in RFx document, or verifiable fact | Client communication, RFx text, public filings | Proceed with confidence; no Discovery Gate needed |
| **MEDIUM** | Industry default — common for this vertical/project type, but not confirmed | Industry profile, benchmark data, past experience | Proceed but log for client validation |
| **LOW** | Educated guess — reasonable but could easily be wrong | SA judgment, analogous projects, general knowledge | Flag for Discovery Gate; do NOT base critical decisions on this alone |

---

## How to Log an Assumption

Every agent must log assumptions to `_psa-state/assumptions-log.md` using this format:

```
| ID | Phase | Assumption | Confidence | Impact | Source | Status |
```

- **ID**: ASM-XXX (auto-increment)
- **Phase**: Which phase generated this assumption (1–7)
- **Assumption**: Clear statement of what is being assumed
- **Confidence**: HIGH / MEDIUM / LOW
- **Impact**: What changes if this assumption is wrong (scope, effort, architecture, timeline)
- **Source**: Why this assumption was made (industry profile, client hint, SA judgment)
- **Status**: OPEN / VALIDATED / INVALIDATED / SUPERSEDED

---

## Loading Industry Profile Defaults

When the client's industry is known:

1. Load the appropriate profile from `_psa/shared/industry-profiles/`
2. Apply all defaults as MEDIUM-confidence assumptions
3. Log each applied default to the assumptions log
4. Note that industry defaults may not match this specific client

Available profiles: `bfsi.md`, `healthcare.md`, `retail.md`, `manufacturing.md`

If no profile exists for the client's industry → use the most similar profile and log as LOW confidence.

---

## Integration with Discovery Gate

The Discovery Gate reads the assumptions log and:
1. Filters for LOW-confidence and high-impact assumptions
2. Ranks them by solution impact
3. Generates client-facing questions
4. Routes answers back through the Orchestrator for Change Impact Analysis

**Trigger**: Discovery Gate is invoked when any agent logs 3+ LOW-confidence assumptions, or when the user runs `/discovery`.

---

## Assumption Lifecycle

```
CREATED → OPEN → [client validates] → VALIDATED
                → [client contradicts] → INVALIDATED → triggers Change Impact
                → [new assumption replaces] → SUPERSEDED
```

When an assumption is INVALIDATED:
1. The Orchestrator runs Change Impact Analysis
2. Affected phases are flagged for re-run
3. The change is logged in `_psa-state/change-log.md`
4. All downstream outputs that depended on this assumption are marked stale
