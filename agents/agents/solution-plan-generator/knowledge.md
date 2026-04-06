# Solution Plan Generator Knowledge Base

> Complete structure, templates, and frameworks for assembling a GenAI/Agentic AI Solution Plan document. This file contains the **assembly methodology** — for staffing tables see `_psa/agents/staffing-planner/knowledge.md`, for effort estimation see `_psa/agents/estimator/knowledge.md`.

---

## Table of Contents

1. [14-Section Solution Plan Structure](#14-section-solution-plan-structure)
2. [Section-by-Section Content Guidance](#section-by-section-content-guidance)
3. [Assumptions Framework (4 Categories)](#assumptions-framework-4-categories)
4. [Dependency Classification](#dependency-classification)
5. [Risk Register (15-Entry Pre-Populated Template)](#risk-register-15-entry-pre-populated-template)
6. [RACI Matrix](#raci-matrix)
7. [Governance Model](#governance-model)
8. [Acceptance Criteria Framework](#acceptance-criteria-framework)
9. [EU AI Act Compliance Integration](#eu-ai-act-compliance-integration)

---

## 14-Section Solution Plan Structure

Every Solution Plan follows this 14-section structure. Sections 1–2 frame the engagement; Sections 3–6 define the technical approach and effort; Sections 7–8 cover resourcing and timeline; Sections 9–14 cover governance, risk, and acceptance.

| # | Section | Primary Source |
|---|---|---|
| 1 | Executive Summary | Qualifier output + all phases |
| 2 | Scope Statement | Requirements Analyst output |
| 3 | Solution Architecture Overview | Architect output |
| 4 | Delivery Approach | Standard methodology template |
| 5 | Work Breakdown Structure | Estimator output (9-phase WBS) |
| 6 | Estimation Summary | Estimator output (effort + cost) |
| 7 | Staffing Plan | Staffing Planner output |
| 8 | Timeline & Milestones | Derived from WBS + staffing |
| 9 | Assumptions | Cross-agent assumptions log |
| 10 | Dependencies | Requirements + architecture analysis |
| 11 | Risk Register | Pre-populated template + engagement-specific |
| 12 | RACI Matrix | Staffing + governance model |
| 13 | Governance Model | Standard template + client needs |
| 14 | Acceptance Criteria | Requirements + NFRs |

---

## Section-by-Section Content Guidance

### Section 1 — Executive Summary

Include: Project name, client, engagement type. Business problem statement and opportunity. Proposed solution overview (1–2 paragraphs). Key business outcomes and expected ROI with quantified metrics. Duration, total effort in person-months, indicative cost range. Key success factors and critical dependencies.

**AI Justification**: Explicitly state why AI (rather than traditional database/logic/RPA) is the appropriate tool. Reference the Non-Generic Need Test from qualifier output: *"If we removed the word 'AI' from this brief, would the problem still be worth solving?"*

### Section 2 — Scope Statement

**In-Scope**: Numbered list of specific AI use cases. Target systems, platforms, data sources. Integration touchpoints. Environments (dev/staging/prod). User groups and personas. Defined accuracy and performance thresholds.

**Out-of-Scope**: Explicitly excluded use cases, modules, systems. Client-side infrastructure setup (unless included). Ongoing model retraining beyond hypercare. Third-party license procurement. Additional use cases identified during discovery.

**To Be Confirmed (TBC)**: "Grey areas" requiring feasibility testing during pilot — multilingual support, complex integrations, edge-case handling for non-deterministic AI outcomes. TBC items must have a **resolution timeline** and **decision owner**.

### Section 3 — Solution Architecture Overview

Include: Six-layer architecture diagram (reference `_psa/agents/architect/knowledge.md` for the 6-layer model). Technology stack selections with rationale. Data flow diagrams. Integration architecture. Security architecture. Infrastructure topology. AI-specific components: RAG pipeline design, agent framework, guardrails, prompt management.

### Section 4 — Delivery Approach

**Methodology**: Agile/Scrum with AI-specific adaptations. 2-week sprint cadence. PMI-CPMAI lifecycle alignment.

**Phase-Gate Model**: Discovery → Design → Build → Test → Deploy → Hypercare.

**AI-Specific Adaptations**:
- Definition of Done includes accuracy thresholds (not just "code complete")
- Time-boxed experimentation windows for model iteration
- Sprint 0 for data assessment and infrastructure setup
- Re-estimation checkpoints at phase gates (see `_psa/agents/estimator/knowledge.md`)

### Section 5 — Work Breakdown Structure

Reference the 9-phase WBS from `_psa/agents/estimator/knowledge.md` with effort per element in person-days. Include phase-level effort percentages and key deliverables per phase.

### Section 6 — Estimation Summary

Include: Effort by phase, role, and workstream. Complexity scoring per use case (from 7-dimension matrix). Applied multipliers (base + adjustment factors). Contingency buffer. Cost breakdown across 5 categories: labor, infrastructure, LLM API, licenses, training.

Reference `_psa/agents/estimator/knowledge.md` for all formulas and tables.

### Section 7 — Staffing Plan

Reference `_psa/agents/staffing-planner/knowledge.md` for the 11-role FTE matrix, onshore/offshore distribution, and ramp-up schedule. Include client-side resource requirements.

### Section 8 — Timeline & Milestones

**Key Milestones** (standard set — adapt per engagement):

| # | Milestone | Typical Timing |
|---|---|---|
| M1 | Project Kickoff | Week 1 |
| M2 | Architecture Approved | End of Design phase |
| M3 | Data Pipeline Ready | End of Sprint 2–3 |
| M4 | Model v1 Complete | Mid-Development |
| M5 | Integration Complete | End of Development |
| M6 | UAT Start | Start of Testing phase |
| M7 | Go-Live | End of Deployment phase |
| M8 | Hypercare End | 4–8 weeks post Go-Live |

Include: Critical path identification. Rolling-wave sprint plan. Phase-gate decision points with re-estimation triggers.

### Section 9 — Assumptions

Use the 4-category framework below. Pull from the cross-agent assumptions log.

### Section 10 — Dependencies

Use the dependency classification framework below. Include client-side, third-party, and internal dependencies.

### Section 11 — Risk Register

Start with the 15-entry pre-populated template below. Add engagement-specific risks from prior phase outputs.

### Section 12 — RACI Matrix

Use the RACI template below. Adapt roles and activities to the specific engagement.

### Section 13 — Governance Model

Use the governance framework below. Scale formality to project size.

### Section 14 — Acceptance Criteria

Use the acceptance criteria framework below. Ensure every Must-Have requirement has a measurable acceptance criterion.

---

## Assumptions Framework (4 Categories)

Every assumption must be documented with: assumption text, category, confidence level (HIGH/MEDIUM/LOW), impact if wrong, and resolution path.

### Category 1 — Estimation Assumptions

Standard estimation assumptions that underpin all effort calculations:

| Assumption | Value | Impact if Wrong |
|---|---|---|
| Productive hours per day | 6 hours (of 8) | ±25% effort variance |
| Sprint velocity | 60–80% of planned capacity | ±20% duration variance |
| Model training iterations | 3–5 minimum | Each iteration = 1–3 weeks |
| Contingency buffer | 15–25% for known unknowns | Under-buffered projects overrun by 40–60% |
| Code review overhead | 10–15% of development effort | Quality gate cost |
| Documentation | 5–8% of total effort | Often deferred, causing knowledge loss |

### Category 2 — Delivery Assumptions

| Assumption | Example |
|---|---|
| Client provides dedicated PO with decision authority | PO available ≥50% for sprint reviews and backlog refinement |
| Environment access within agreed timeline | Dev/staging environments provisioned within 10 business days of kickoff |
| Sprint review attendance | Client stakeholders attend ≥80% of sprint reviews |
| Formal change control process | All scope changes go through Change Control Board |
| 2-week sprint cadence | Standard cadence; adjusted only by mutual agreement |
| Team attrition manageable | Max X% attrition per quarter without project impact |

### Category 3 — General Assumptions

| Assumption | Example |
|---|---|
| Fixed scope with change control | Scope changes managed through formal change request process |
| No major organizational restructuring | Client org structure stable during engagement |
| Stable regulatory environment | No new regulations materially impacting scope during delivery |
| Standard business hours with offshore overlap | Minimum 4-hour overlap window between onshore and offshore |
| English as primary working language | All documentation and communication in English |

### Category 4 — Technical Assumptions

| Assumption | Example |
|---|---|
| LLM API rate limits sufficient | Provider rate limits support projected throughput |
| Client data in machine-readable format | ≥80% of source data in structured/semi-structured format |
| Target accuracy achievable | ≥85% F1 score achievable for primary use case |
| Cloud infrastructure per specifications | Client provisions infrastructure per architecture document |
| Network latency meets requirements | ≤50ms latency between application and LLM endpoint |
| No significant data drift during initial deployment | Training data distribution remains representative for ≥6 months |

### How to Use

- Pull assumptions from the engagement-context assumptions log
- Classify each into one of the 4 categories
- Assign confidence levels: HIGH (validated), MEDIUM (reasonable default), LOW (needs validation)
- For MEDIUM/LOW confidence, include a resolution path and timeline
- Reference `_psa/agents/estimator/knowledge.md` for critical estimation assumptions

---

## Dependency Classification

### Three Dependency Sources

| Source | Examples | Tracking |
|---|---|---|
| **Client** | SME availability, data access, infrastructure provisioning, approval SLAs (max 5 business days), UAT resources, security sign-off | Weekly status; client PM owns |
| **Third-Party** | LLM provider SLAs/uptime/rate limits, cloud platform availability, license procurement, integration partner API readiness | Vendor management; SA tracks |
| **Internal** | Cross-team coordination, accelerator availability, security review cycles, knowledge transfer from prior engagements | PM owns; escalate blockers |

### Classification Matrix

| Dimension | Options |
|---|---|
| **Origin** | External (client/vendor) vs. Internal (delivery team) |
| **Impact** | Hard (blocking — work cannot proceed) vs. Soft (influencing — work can proceed with risk) |

### Tracking Requirements

Every dependency must have: **Owner**, **Due Date**, **Status** (Open / Resolved / At-Risk). Review weekly in project working group. Escalate hard blockers immediately — do not wait for the weekly review.

---

## Risk Register (15-Entry Pre-Populated Template)

Start every engagement with this pre-populated register. Add engagement-specific risks from prior phase outputs.

**Scoring**: Probability (1–5) × Impact (1–5) = Risk Score. Maximum = 25.

| Risk Level | Score Range | Action |
|---|---|---|
| **Critical** | 16–25 | Immediate mitigation required; escalate to Steering Committee |
| **High** | 10–15 | Active mitigation plan; review weekly |
| **Medium** | 5–9 | Monitor; review bi-weekly |
| **Low** | 1–4 | Accept; review monthly |

### Pre-Populated Risks

| ID | Risk | P×I | Mitigation | Owner |
|---|---|---|---|---|
| R01 | Model hallucination in production | 20 | Guardrails, RAG with verified sources, HITL, output validation | AI/ML Lead |
| R02 | Insufficient/poor quality training data | 16 | Early data assessment, profiling, synthetic data fallback | Data Eng Lead |
| R03 | Prompt injection / adversarial attacks | 15 | Input sanitization, prompt firewall (Lakera/NeMo), red-team testing | Security Lead |
| R04 | PII exposure via external LLM APIs | 15 | Anonymization, private LLM deployment, DLP, data residency controls | Data Eng Lead |
| R05 | Algorithmic bias affecting protected groups | 15 | Bias testing, diverse training data, fairness metrics, regular audits | Ethics Lead |
| R06 | LLM API dependency and vendor lock-in | 12 | Multi-model architecture, abstraction layer, fallback routing | SA |
| R07 | Model performance degradation (drift) | 12 | Automated monitoring, retraining pipeline, drift detection, A/B testing | MLOps |
| R08 | Scope creep from AI experimentation | 12 | Fixed sprint scope, change control, time-boxed experiments | PM |
| R09 | AI talent attrition/unavailability | 12 | Knowledge sharing, documentation, cross-training, offshore bench | PM |
| R10 | Low user adoption | 12 | Early stakeholder engagement, change management, pilot users, UX focus | Change Mgmt |
| R11 | Unrealistic client expectations of AI | 12 | Set expectations in discovery, define SLAs, regular demos, AI education | PM/BA |
| R12 | EU AI Act non-compliance | 10 | Early risk classification, ethics lead, compliance-by-design, legal review | Ethics Lead |
| R13 | Latency below production requirements | 12 | Performance benchmarking early, model optimization, caching, async | SA/MLOps |
| R14 | Cloud/LLM API cost overrun | 9 | Cost monitoring/alerting, semantic caching, model optimization, token budgets | MLOps/PM |
| R15 | Integration complexity with legacy systems | 9 | Spike/PoC in design phase, API-first design, early integration testing | SA |

**Additional Risk — Excessive Agency**: Agents taking actions beyond their authority. Mitigation: strict tool whitelisting, action scope boundaries, approval gates for high-stakes actions. Owner: SA/Ethics Lead.

### How to Use

- Start with all 15 pre-populated risks
- Review each against engagement context — adjust Probability and Impact scores based on evidence
- Add engagement-specific risks identified during qualification and requirements analysis
- Remove risks that are genuinely not applicable (e.g., R12 if EU AI Act is out of scope) — document removal rationale
- Assign owners from the project team; ensure every risk has exactly one owner

---

## RACI Matrix

**Legend**: **R** = Responsible (does the work), **A** = Accountable (approves/owns), **C** = Consulted (provides input), **I** = Informed (kept in the loop).

**Rule**: Exactly one "A" per activity. Under EU AI Act, AI systems can only be "Consulted" — never Accountable or Responsible.

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO |
|---|---|---|---|---|---|---|---|---|---|---|
| **Discovery** | | | | | | | | | | |
| Business Requirements | A | C | I | I | I | I | I | R | C | R |
| Technical Feasibility | A | R | C | C | I | I | I | I | C | I |
| AI Risk Classification | A | C | I | I | I | I | I | I | R | A |
| **Design** | | | | | | | | | | |
| Solution Architecture | A | R | C | C | C | I | C | I | C | I |
| Data Architecture | I | C | I | R | I | I | I | I | I | A |
| Test Strategy | A | I | C | I | I | R | I | I | C | I |
| **Development** | | | | | | | | | | |
| Data Pipeline | A | C | I | R | I | I | I | I | I | I |
| Model Dev/Fine-tuning | A | C | R | I | C | I | I | I | I | I |
| Prompt Engineering | A | C | C | I | R | I | I | I | I | I |
| Agent Workflow | A | C | R | I | C | I | I | I | C | I |
| **Testing** | | | | | | | | | | |
| Model Evaluation | A | I | C | I | I | R | I | I | I | I |
| Bias/Fairness Testing | I | I | C | I | I | C | I | I | R | A |
| UAT | A | I | I | I | I | C | I | R | I | R |
| **Deployment** | | | | | | | | | | |
| Production Deployment | A | C | I | I | I | I | R | I | I | I |
| Go-Live Sign-Off | R | I | I | I | I | I | I | I | I | A |
| **Hypercare** | | | | | | | | | | |
| Incident Resolution | A | I | R | I | I | I | R | I | I | I |
| Knowledge Transfer | A | R | R | R | R | R | R | R | R | I |

### How to Adapt

- Add/remove activities based on engagement scope (e.g., remove "Agent Workflow" for RAG-only projects)
- Add client-side roles if the client has an internal AI team
- Ensure every Must-Have requirement from the requirements analysis maps to at least one RACI activity
- Validate that the Ethics Lead is consulted on all activities touching model behavior, data handling, and compliance

---

## Governance Model

Scale governance formality to project size. Small projects may combine bodies.

### Four Governance Bodies

| Body | Frequency | Attendees | Purpose |
|---|---|---|---|
| **Steering Committee** | Bi-weekly or monthly | Executive sponsors (both sides), PM, SA | Strategic direction, escalation resolution, budget approval |
| **Project Working Group** | Weekly | Delivery team leads, client PO | Sprint progress, blocker resolution, dependency tracking |
| **Technical Review Board** | As needed (at least per phase gate) | SA, Senior AI/ML, MLOps, Ethics Lead | Architecture decisions, model evaluation reviews, tech debt |
| **Change Control Board** | As needed | PM, SA, client PO, executive sponsor | Scope changes, timeline changes, budget adjustments |

### Escalation Matrix

| Tier | Escalation Path | Trigger |
|---|---|---|
| **Tier 1** | Project Manager | Operational issues, team blockers |
| **Tier 2** | Delivery Lead / SA | Technical blockers, cross-team conflicts, missed milestones |
| **Tier 3** | Steering Committee | Budget overruns, scope disputes, strategic decisions, critical risks |

### Decision Authority Matrix

| Decision Type | Authority | Approval Required From |
|---|---|---|
| Architecture changes | SA + Technical Review Board | Client PO acknowledgment |
| Scope changes | Change Control Board | Executive sponsor approval |
| Budget adjustments (>10%) | Steering Committee | Both-side executive approval |
| Go-live decision | PM + SA + Client PO | Steering Committee sign-off |
| Model selection / swap | SA + Senior AI/ML | Technical Review Board |
| Emergency production changes | MLOps + SA | PM notification within 24 hours |

### Reporting

| Report | Frequency | Audience | Content |
|---|---|---|---|
| **Sprint Status** | Bi-weekly | Working Group | Velocity, burndown, blockers, risks |
| **Executive Dashboard** | Monthly | Steering Committee | Milestones, budget burn, key risks, decisions needed |
| **Model Performance Report** | Per iteration | Technical Review Board | Accuracy, latency, cost, drift metrics |

---

## Acceptance Criteria Framework

Every Solution Plan must define clear acceptance criteria across 6 types:

### 1. Functional Acceptance

Per use case with specific test scenarios. Each Must-Have functional requirement must have a corresponding acceptance test with expected input, expected output, and pass/fail threshold.

### 2. Model Performance Thresholds

| Metric | Example Target | Measurement Method |
|---|---|---|
| Accuracy / F1 Score | ≥85% on test set | Automated evaluation pipeline |
| Latency (P95) | ≤2 seconds | Load testing with production-representative queries |
| Throughput | ≥50 requests/second | Sustained load test over 1 hour |
| Hallucination rate | ≤5% on benchmark set | Human evaluation + automated faithfulness scoring |
| Retrieval precision | ≥80% top-5 relevance | RAGAS evaluation framework |

### 3. NFR Validation

| NFR | Example Criterion | Test Method |
|---|---|---|
| Availability | 99.9% SLA over 30-day window | Monitoring + incident tracking |
| Response time | P95 ≤ 2s, P99 ≤ 5s | Load testing |
| Security | Zero critical/high vulnerabilities | Penetration testing + SAST/DAST |
| Scalability | Handles 10× projected peak load | Stress testing |

### 4. UAT Process

| Parameter | Specification |
|---|---|
| **Duration** | 2–4 weeks (scale with complexity) |
| **Participants** | Client PO, end users, SMEs, QA |
| **Defect Classification** | Critical (blocks go-live) / Major (workaround exists) / Minor (cosmetic) |
| **Go/No-Go Threshold** | Zero open Critical; ≤3 open Major with documented workarounds |
| **Sign-off** | Written sign-off from Client PO + Executive Sponsor |

### 5. Go/No-Go Criteria for Production Deployment

All of the following must be true:
- UAT sign-off received
- All Critical and Major defects resolved (or accepted with documented workarounds)
- Model performance meets defined thresholds
- Security review passed
- Runbooks and monitoring dashboards operational
- Rollback procedure tested
- Ethics/compliance review completed (for high-risk AI systems)

### 6. Hypercare Exit Criteria

| Criterion | Threshold |
|---|---|
| Open Critical defects | Zero |
| Open Major defects | ≤2 with active mitigation |
| Performance stability | Meets thresholds for 14 consecutive days |
| Knowledge transfer | Completed per checklist; client team can operate independently |
| Documentation | All runbooks, architecture docs, and training materials delivered |

---

## EU AI Act Compliance Integration

Weave EU AI Act compliance throughout the Solution Plan — it is not a standalone section but touches 7 SP sections:

| SP Section | EU AI Act Touchpoint |
|---|---|
| **Section 2 — Scope** | Classify each use case by risk level (prohibited / high / limited / minimal) |
| **Section 3 — Architecture** | Document guardrails, human oversight, transparency features |
| **Section 9 — Assumptions** | Note compliance timeline (August 2026 for high-risk obligations) |
| **Section 11 — Risk Register** | Include R12 with specific regulatory references |
| **Section 7 — Staffing** | Include AI Ethics/Governance Lead from Day 1 |
| **Section 6 — Testing** | Include bias testing, fairness audits, red-teaming |
| **Section 13 — Governance** | Establish conformity assessment pathway for high-risk systems |

### Risk Classification Quick Reference

| Level | Examples | Obligations |
|---|---|---|
| **Prohibited** | Social scoring, real-time biometric | Cannot proceed — automatic No-Go |
| **High-Risk** | Creditworthiness, insurance pricing, fraud detection | Mandatory conformity assessment |
| **Limited-Risk** | Customer service chatbots | Transparency obligations (disclose AI usage) |
| **Minimal-Risk** | Internal productivity tools | No specific obligations |

**Penalties**: Up to **€35M or 7% of global annual turnover** for prohibited practice violations.

**Timeline**: High-risk obligations take effect **August 2026**.
