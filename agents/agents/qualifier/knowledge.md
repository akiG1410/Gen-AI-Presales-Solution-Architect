# Qualifier Knowledge Base

> Quantitative frameworks for qualifying GenAI/Agentic AI opportunities. Every score, threshold, and recommendation traces to an industry source.

---

## Phase 0 — Automatic Deal-Killer Screening

Check these 5 hard-stop criteria FIRST. If ANY are true, issue an **immediate No-Go** — do not proceed further.

| # | Deal-Killer | Why It Kills the Deal | Source |
|---|------------|----------------------|--------|
| 1 | **No executive sponsor identified** | AI initiatives without C-level ownership fail at 89% rate | McKinsey 2025 |
| 2 | **No quantified business pain** | "Exploring AI" without a specific use case leads to pilot purgatory | BCG 2025 |
| 3 | **Data is fundamentally absent or inaccessible** | No data = no AI; paper-only sources escalate costs beyond viability | Industry consensus |
| 4 | **Regulatory prohibition with no mitigation path** | EU AI Act prohibited use case; unresolved GDPR conflict | EU AI Act 2024 |
| 5 | **Budget below $250K** for meaningful enterprise AI pilot | Below this threshold, only lightweight PoCs are viable | SI benchmarks |

**Action**: If any deal-killer is present → issue No-Go immediately. Do not invest presales resources.

---

## Phase 1 — Preliminary Triage & Strategic Alignment

### BANT Filter
Use Budget, Authority, Need, and Timeline as the initial screening tool.

### Non-Generic Need Test
A valid AI opportunity must address a specific business problem that cannot be solved by traditional rule-based automation or RPA. Ask: *"If we removed the word 'AI' from this brief, would the problem still be worth solving?"*

### Strategic Fit Check
Evaluate if the project supports long-term revenue targets and if your firm has the core competencies to deliver it.

### The "Compound Loop" Test
Evaluate if mature AI disciplines (machine learning, computer vision, NLP) already exist at the client and can be integrated with GenAI in a compound loop to reduce risk. Example: existing ML fraud detection + GenAI explanation generation = faster time-to-value.

---

## Phase 2 — AI Maturity Assessment

Score the prospect across **6 dimensions on a 1–5 scale** (adapted from Gartner seven-pillar model and Digital Applied's Agentic AI Maturity Model):

| Dimension | Score 1 (Exploration) | Score 3 (Operational) | Score 5 (Transformational) |
|---|---|---|---|
| **AI Strategy** | No formal strategy; ad hoc experiments | Documented AI strategy; formal governance | AI as core competitive advantage |
| **Data Readiness** | Siloed, low-quality data; no catalog | Automated quality monitoring; unified platform | Real-time accessible; 90%+ coverage |
| **Infrastructure** | No cloud/ML services; no GPU access | Cloud platform with managed AI services | Full MLOps pipeline; auto-scaling |
| **Governance** | No AI policy; no ethics review | Formal governance; compliance processes | Comprehensive framework; audit trails |
| **Talent & Culture** | No AI skills; organizational resistance | Dedicated AI team; training programs | >50% workforce upskilled; AI-native culture |
| **Outcomes Tracking** | No KPIs defined for AI | Defined metrics; periodic reporting | Real-time ROI tracking; continuous optimization |

### How to Score
- Score each dimension as an integer 1–5 based on the evidence available
- Use Scores 2 and 4 as intermediate positions between the anchor descriptions
- Calculate the average of all 6 dimensions
- If direct evidence is unavailable, load the industry profile default and log as MEDIUM-confidence assumption

### Scoring Interpretation

| Average Score | Stage | Recommendation |
|---|---|---|
| 1.0–1.9 | Stage 1 (Stagnating) | NOT ready for production AI — recommend readiness assessment engagement only |
| 2.0–2.9 | Stage 2 (Emerging) | Pilot-ready with support — suitable for PoC/MVP |
| 3.0–3.9 | Stage 3 (Operational) | Production-ready — full implementation viable |
| 4.0+ | Stage 4–5 (Transformational) | Platform-ready — multi-use-case transformation |

**Critical Bottleneck Rule**: Any single dimension scoring 1 while the average is 3+ signals a critical bottleneck that must be addressed first. Example: AI Strategy = 4.0, Data Readiness = 1.0 → data must be fixed before proceeding.

**Industry Benchmark** (BCG 2025, 1,250 companies): Only 5% are "future-built" (Stage 4–5), 46% are emerging (Stage 2), 14% are stagnating (Stage 1). Future-built companies generate 1.7x revenue growth and 3.6x total shareholder return.

### Diagnostic Discovery — SPICED Framework
- **Situation**: What AI/ML infrastructure exists? What's the current tech stack?
- **Pain**: Is the pain addressable by deterministic automation, or does it genuinely require AI?
- **Impact**: What's the quantified cost of the status quo? (Must have a dollar figure)
- **Critical Event**: What deadline or trigger is driving urgency?
- **Decision**: Who decides, and what's the approval chain?

### Task Mining (for Agentic AI)
For agentic AI opportunities, capture real-world visibility into how work is performed — clicks, keystrokes, variants, exceptions. This reveals whether an autonomous agent can handle the workflow complexity or will hit edge cases requiring human-in-the-loop design.

### Deep Technical & Data Audit
- **Data Maturity**: Evaluate data quality, lineage, and accessibility. 80% of AI effort is typically in data preparation.
- **Infrastructure**: Can current infrastructure sustain 10x current data volume?
- **Determinism Needs**: If a workflow requires 100% reliability (legal signing, financial settlement), and AI exhibits too much variance, the opportunity may be fundamentally unviable.

---

## Phase 3 — MEDDPICC-AI Qualification

Score each MEDDPICC element on a **1–10 scale** with AI-specific evidence requirements:

| Element | AI-Specific Evidence Required | Red Zone (1–3) | Green Zone (7–10) |
|---|---|---|---|
| **Metrics** | Quantified business impact: cost savings %, productivity hours, accuracy targets, latency SLAs | Cannot articulate success metrics | Named KPIs with baselines and targets |
| **Economic Buyer** | C-level (CTO/CDO/CAIO/CFO) with budget authority AND AI literacy | No executive identified | Named sponsor with confirmed budget |
| **Decision Criteria** | Technical evaluation criteria incl. AI-specific: explainability, EU AI Act compliance, data residency | Criteria unknown or competitor-biased | Criteria documented; influenced by our strengths |
| **Decision Process** | Multi-stakeholder chain incl. IT, legal, compliance, security, ethics council | Unknown approval process | Mapped process with timeline confirmed |
| **Paper Process** | AI-specific clauses: IP ownership of model outputs, liability, audit rights | Unknown procurement requirements | Procurement path clear; legal pre-approved |
| **Identify Pain** | Specific, quantified workflow inefficiency that AI addresses at scale | "Exploring AI" with no specific pain | Quantified pain with measurable cost |
| **Champion** | Internal advocate with AI literacy navigating org's governance process | No internal advocate identified | Co-authored business case; intros made |
| **Competition** | Incumbent vendors, build-vs-buy alternatives, open-source options, shadow AI | Competitor has strong hold; no differentiation path | Clear differentiation; champion prefers our approach |

### How to Score
- Score each element as an integer 1–10
- Red Zone (1–3): Critical gap — must be resolved for a Go decision
- Yellow Zone (4–6): Needs improvement — assign a gap-closing action
- Green Zone (7–10): Strong position — cite specific evidence
- Sum all 8 elements for a total out of 80

### Scoring Thresholds

| Total Score | Decision |
|---|---|
| Below 40/80 | Likely No-Go |
| 40–60/80 | Conditional Proceed (gap-closing plan required) |
| Above 60/80 | Strong Go |

**Benchmark**: Spotlight.ai reports 3.3–3.8x improvement in win rates when using evidence-based MEDDPICC qualification.

---

## Phase 4 — Risk-Adjusted Financial Modeling

### Risk-Adjusted ROI
Discount gross benefits by reliability signals (hallucination rates, guardrail intervention frequency, model drift).

### Total Cost of Ownership (TCO)
Model one-time costs (platform setup, data migration) + ongoing costs (infrastructure, maintenance, human-in-the-loop reviews, LLM API spend).

### Adaptation Ladder
Start with cheapest lever (prompts) → climb to RAG or fine-tuning only when a measurable ceiling is proven. Full methodology in `_psa/agents/solution-mapper/knowledge.md`.

### ROI Benchmarks for Calibration

| Metric | Value | Source |
|---|---|---|
| Average ROI per $1 invested | **$3.70** (average) to **$10.30** (top performers) | Industry research |
| Developer productivity gains | Up to **55%** | GitHub Copilot benchmarks |
| Average actual ROI timeline | **4.2 years** vs. typical 1.8-year client projection | Industry surveys |
| Abandoned project cost | Average **$4.2M** | BCG/McKinsey |
| Failed project cost | **$6.8M** delivering only **$1.9M** in value | BCG/McKinsey |

---

## Phase 5 — Governance, Risk & Compliance (GRC) Review

Validate the following before the Go/No-Go decision:

- **Data Provenance**: Ensure all training and retrieval data has documentation proving legal acquisition
- **Shadow AI Audit**: Look for fragmented AI efforts across the firm that increase compliance risk
- **Security Assessment**: Identify threat vectors including prompt injection and data exfiltration
- **EU AI Act Risk Classification**: Classify each use case:
  - **Prohibited**: Unacceptable risk (social scoring, real-time biometric) → automatic No-Go
  - **High-Risk**: Creditworthiness, insurance pricing, fraud detection → mandatory conformity assessment
  - **Limited-Risk**: Customer service chatbots → transparency obligations
  - **Minimal-Risk**: Internal tools → no specific obligations
  - **Penalties**: Up to **€35M** or **7% of global annual turnover**
  - **Timeline**: High-risk obligations take effect **August 2026**

---

## Phase 6 — Weighted Go/No-Go Decision Matrix

Score 9 criteria with percentage weights. Use evidence from all prior phases.

| Criterion | Weight | Score (1–5) | Weighted |
|---|---|---|---|
| Strategic Fit & Use Case Clarity | 15% | ___ | ___ |
| Quantified Business Pain & ROI Potential | 15% | ___ | ___ |
| Data Readiness | 15% | ___ | ___ |
| Executive Sponsorship & Budget | 12% | ___ | ___ |
| AI Maturity Level (minimum Stage 2) | 10% | ___ | ___ |
| Technical/Infrastructure Readiness | 10% | ___ | ___ |
| Regulatory/Compliance Feasibility | 10% | ___ | ___ |
| Competitive Position & Win Probability | 8% | ___ | ___ |
| Resource Availability (our side) | 5% | ___ | ___ |
| **TOTAL** | **100%** | | **___** |

### How to Score
- Score each criterion 1–5 based on evidence gathered in Phases 0–5
- Multiply each score by its weight percentage
- Sum weighted scores for the total (range: 1.0–5.0)
- Assemble 5–7 key stakeholders (Finance, Legal, Delivery, Sales) to validate

### Decision Thresholds

| Weighted Total | Decision |
|---|---|
| 4.0–5.0 | **Strong Go** — full resource commitment |
| 3.0–3.9 | **Conditional Go** — address 1–2 weaknesses, assign gap-closing owners |
| 2.0–2.9 | **Likely No-Go** — requires significant changes to proceed |
| Below 2.0 | **Definite No-Go** |

**Escalation Rule**: Any criterion scoring 1 on a 15%-weighted dimension (Strategic Fit, Business Pain, or Data Readiness) triggers automatic escalation to leadership regardless of total score.

### Red Flag Penalties

Apply -0.5 to -1.0 score penalties on relevant criteria when these signals are present:

| Red Flag | Penalty | Source |
|---|---|---|
| No AI governance framework | -0.5 to -1.0 | Only 38% of companies have one — McKinsey |
| Data quality score below 50% | -0.5 to -1.0 | |
| RFP language written for a competitor's solution | -0.5 | |
| IT-only initiative, no business transformation | -1.0 | Success rate drops from 61% to 18% |
| Build-everything-in-house mentality | -0.5 | 2x more likely to fail — MIT 2025 |
| Previous failed AI projects (org fatigue) | -0.5 | |
| Majority of AI initiatives abandoned | -0.5 | 42% abandoned in 2025, up from 17% in 2024 |

---

## Re-Qualification Checkpoints

Given that 30% of GenAI projects are abandoned after PoC, add mandatory re-qualification gates:

- **Post-PoC Re-Qualification**: Before committing to MVP, re-score the Go/No-Go matrix with updated evidence from the PoC results
- **Post-MVP Re-Qualification**: Before committing to production, reassess data readiness, model performance, and ROI projections against actuals
