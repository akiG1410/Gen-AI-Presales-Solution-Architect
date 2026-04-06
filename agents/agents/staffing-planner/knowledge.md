# Staffing Planner Knowledge Base

> Quantitative staffing frameworks for GenAI/Agentic AI projects. Role definitions, FTE ranges by project size, onshore/offshore distribution, and ramp-up scheduling.

---

## 11-Role FTE Matrix by Project Size

| Role | Description (GenAI Context) | Small (1–2 UC) | Medium (3–5 UC) | Large (6+ UC) |
|---|---|---|---|---|
| **AI/ML Engineer** | Core model development, RAG pipeline, agent implementation, prompt-to-code | 1–2 FTE | 2–4 FTE | 4–8 FTE |
| **Senior AI/ML Engineer** | Technical leadership, architecture decisions, model selection, performance tuning | 0.5–1 | 1–2 | 2–3 |
| **Data Engineer** | Data pipeline, ETL, chunking strategy, embedding generation, vector store optimization | 0.5–1 | 1–2 | 2–4 |
| **Solution Architect** | End-to-end architecture design, technology selection, cross-layer integration, client-facing technical leadership | 0.25–0.5 | 0.5–1 | 1–2 |
| **Prompt Engineer** | Prompt design, system prompt optimization, prompt testing, guardrail configuration | 0.5–1 | 1–2 | 2–3 |
| **AI Ethics/Governance Lead** | EU AI Act compliance, bias testing, risk classification, responsible AI framework, audit trails | 0.1–0.25 | 0.25–0.5 | 0.5–1 |
| **Project Manager** | Sprint planning, stakeholder reporting, risk management, vendor coordination, change control | 0.5–1 | 1 | 1–2 |
| **QA / AI Testing Specialist** | Model evaluation, RAG evaluation, red-teaming, bias testing, regression suites, UAT coordination | 0.5–1 | 1–2 | 2–4 |
| **DevOps / MLOps Engineer** | CI/CD, containerization, model serving, monitoring, drift detection, infrastructure automation | 0.5–1 | 1 | 1–2 |
| **Business Analyst / Product Owner** | Requirements refinement, acceptance criteria, user story management, stakeholder liaison | 0.5–1 | 1 | 1–2 |
| **Change Management Lead** | User training, documentation, runbooks, knowledge transfer, adoption tracking, phased rollout | 0.1–0.25 | 0.25–0.5 | 0.5–1 |
| **Total FTE** | | **~5–9** | **~9–16** | **~17–32** |

### Project Size Classification

| Size | Use Cases | Typical Scope | Total FTE Range |
|---|---|---|---|
| **Small** | 1–2 | Single PoC or MVP | 5–9 |
| **Medium** | 3–5 | Multi-use-case MVP or single production system | 9–16 |
| **Large** | 6+ | Multi-use-case platform transformation | 17–32 |

### How to Use

- Match the project size based on the number of use cases identified in prior phases
- Select the midpoint of each role's FTE range as the starting estimate
- Adjust up for complexity (use the Complexity Multiplier from `_psa/agents/estimator/knowledge.md`)
- Adjust down for shared components across use cases (15–30% reduction on 2nd+ use case)
- Round up partial FTEs to the next 0.25 increment

---

## Onshore/Offshore Distribution by Phase

| Phase | Onshore % | Offshore % | Rationale |
|---|---|---|---|
| **Discovery** | 70–80% | 20–30% | Client-facing requirements, stakeholder workshops |
| **Design** | 50–60% | 40–50% | Architecture decisions need client alignment |
| **Development** | 20–30% | 70–80% | Bulk coding is location-independent |
| **Testing** | 30–40% | 60–70% | UAT coordination needs onshore presence |
| **Deployment** | 40–50% | 50–60% | Go-live support needs client proximity |
| **Hypercare** | 30–40% | 60–70% | Incident resolution with client escalation path |

### Must-Onshore Roles

These roles require direct client interaction and cannot be fully offshored:

- **Solution Architect** — client-facing technical decisions, workshop facilitation
- **Project Manager** — stakeholder management, escalation handling
- **Business Analyst / Product Owner** — requirements negotiation, acceptance criteria
- **AI Ethics/Governance Lead** — compliance discussions, regulatory alignment
- **Senior AI/ML Engineer** (lead) — technical authority in client-facing reviews

### Typically Offshore Roles

- Mid-level AI/ML Engineers
- Data Engineers
- QA / AI Testing Specialists
- DevOps / MLOps Engineers

---

## Team Ramp-Up Schedule

Staff the team incrementally aligned with project phases. Do not front-load full team capacity.

| Phase | Team Capacity % | Key Roles Active |
|---|---|---|
| **Discovery** | 20–30% | SA, PM, BA/PO, Senior AI/ML, Ethics Lead |
| **Design** | 40–50% | + Data Engineer, Prompt Engineer |
| **Development** | 80–100% | Full team active |
| **Testing** | 70–90% | QA ramps up; some dev roles begin ramp-down |
| **Deployment** | 50–70% | MLOps, SA, PM; dev team ramps down |
| **Hypercare** | 30–40% | Reduced support team; knowledge transfer |
| **Steady-State** | 15–25% | Ongoing MLOps, monitoring, model refresh |

### Ramp-Up Guidance

- **Discovery start**: Only leadership roles (SA, PM, BA/PO) + Ethics Lead + 1 Senior AI/ML Engineer
- **Development peak**: Full team at 80–100% capacity — this is the highest-cost phase
- **Steady-state**: Budget for 15–25% of initial deployment cost annually for ongoing MLOps, monitoring, and model retraining (see `_psa/agents/estimator/knowledge.md` for annual MLOps overhead)

---

## Client-Side Resource Requirements

The following client resources are expected alongside the delivery team:

| Client Role | Commitment | Purpose |
|---|---|---|
| **Product Owner** | 50–100% dedicated | Decision authority, acceptance, priorities |
| **Subject Matter Experts (SMEs)** | 2–4 hours/week per SME | Domain knowledge, data validation, testing |
| **IT/Infrastructure Team** | As needed | Environment provisioning, network access, security reviews |
| **Data Stewards** | As needed | Data access approvals, PII handling, data quality validation |
| **Executive Sponsor** | Monthly check-ins | Escalation, budget approval, strategic alignment |

### How to Use

- Include client-side resource requirements in every Solution Plan (Section 10 — Dependencies)
- Flag insufficient client commitment as a project risk (see `_psa/agents/solution-plan-generator/knowledge.md` Risk Register)
- If client cannot provide a dedicated PO, escalate as a critical risk — this is the #1 delivery blocker
