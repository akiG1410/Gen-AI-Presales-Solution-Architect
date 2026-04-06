# Risk Register — GenAI / Agentic AI Projects

Pre-populated with 15 common risks. Add engagement-specific risks as identified.

**Scoring**: Probability (1–5) × Impact (1–5) = Risk Score. Scores ≥12 require active mitigation.

| ID | Risk Description | P | I | Score | Mitigation Strategy | Owner | Category | Status | Modified By |
|----|-----------------|---|---|-------|-------------------|-------|----------|--------|-------------|
| R01 | LLM hallucination producing incorrect outputs in production | 4 | 5 | 20 | RAG grounding, guardrails, confidence thresholds, HITL for high-stakes | SA/MLOps | Technical | Active | Agent |
| R02 | Training/retrieval data quality insufficient for target accuracy | 4 | 4 | 16 | Data quality audit in discovery, iterative cleaning, quality gates | Data Eng | Data | Active | Agent |
| R03 | Scope creep from discovering new use cases mid-engagement | 4 | 3 | 12 | Change control board, formal scope change process, TBC category | PM | Delivery | Active | Agent |
| R04 | Client data access delays blocking development sprints | 3 | 4 | 12 | Early data access in discovery, parallel workstreams, synthetic data fallback | PM/Client PO | Delivery | Active | Agent |
| R05 | Model performance degrades over time (data/concept drift) | 3 | 4 | 12 | Drift monitoring, automated alerting, scheduled retraining pipeline | MLOps | Technical | Active | Agent |
| R06 | Key personnel attrition during engagement | 3 | 4 | 12 | Knowledge documentation, cross-training, minimum 2-deep on critical roles | PM | Organizational | Active | Agent |
| R07 | Integration complexity with legacy systems exceeds estimates | 3 | 4 | 12 | Spike/PoC in design phase, API-first design, early integration testing | SA | Technical | Active | Agent |
| R08 | Prompt injection or adversarial attacks in production | 3 | 5 | 15 | Input/output guardrails, red-teaming, security testing, Lakera/NeMo | SA/Security | Technical | Active | Agent |
| R09 | Vendor lock-in to specific LLM provider | 3 | 3 | 9 | LLM gateway abstraction, multi-provider testing, model-agnostic architecture | SA | Technical | Active | Agent |
| R10 | Client organizational resistance to AI-driven workflows | 3 | 3 | 9 | Change management program, champion network, phased rollout, quick wins | Change Lead | Organizational | Active | Agent |
| R11 | Underestimation of data engineering effort | 4 | 3 | 12 | 20–30% effort allocation for data eng, buffer in estimates, phase-gate validation | SA/PM | Delivery | Active | Agent |
| R12 | EU AI Act or regulatory non-compliance | 2 | 5 | 10 | Risk classification in scope, Ethics Lead from Day 1, conformity assessment | Ethics Lead | Regulatory | Active | Agent |
| R13 | Latency below production requirements | 3 | 4 | 12 | Performance benchmarking early, model optimization, caching, async patterns | SA/MLOps | Technical | Active | Agent |
| R14 | Cloud/LLM API cost overrun | 3 | 3 | 9 | Cost monitoring/alerting, semantic caching, model optimization, token budgets | MLOps/PM | Delivery | Active | Agent |
| R15 | Excessive agency — agents taking actions beyond authority | 3 | 5 | 15 | Strict tool whitelisting, action scope boundaries, approval gates for high-stakes | SA | Technical | Active | Agent |

---

## Engagement-Specific Risks

| ID | Risk Description | P | I | Score | Mitigation Strategy | Owner | Category | Status | Modified By |
|----|-----------------|---|---|-------|-------------------|-------|----------|--------|-------------|
| R16 | ___ | ___ | ___ | ___ | ___ | ___ | ___ | ___ | Agent |
| R17 | ___ | ___ | ___ | ___ | ___ | ___ | ___ | ___ | Agent |

---

## Risk Heat Map Reference

|  | Impact 1 | Impact 2 | Impact 3 | Impact 4 | Impact 5 |
|--|----------|----------|----------|----------|----------|
| **Prob 5** | 5 | 10 | 15 | 20 | 25 |
| **Prob 4** | 4 | 8 | 12 | 16 | 20 |
| **Prob 3** | 3 | 6 | 9 | 12 | 15 |
| **Prob 2** | 2 | 4 | 6 | 8 | 10 |
| **Prob 1** | 1 | 2 | 3 | 4 | 5 |

**Green** (1–6): Monitor | **Yellow** (7–11): Mitigate proactively | **Red** (12–25): Active mitigation required
