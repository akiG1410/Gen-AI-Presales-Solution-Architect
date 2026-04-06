# Estimator Knowledge Base

> Quantitative estimation frameworks for GenAI/Agentic AI projects. Every number traces to a formula; every formula traces to a methodology.

---

## 7-Dimension Complexity Scoring Matrix

Score each AI use case against 7 dimensions to determine its complexity tier:

| Dimension | Simple (Tier 1) | Medium (Tier 2) | Complex (Tier 3) | Very Complex (Tier 4) |
|---|---|---|---|---|
| **Data Sources** | 1–2 structured, clean | 3–5 sources, some unstructured | 5–10+ mixed formats, ETL required | 10+ heterogeneous, real-time streaming |
| **Model Approach** | Pre-trained API + prompt engineering | RAG with vector DB; basic fine-tuning | Custom fine-tuning, multi-model pipeline | Multi-agent systems, custom training |
| **Integration** | Single API, no auth | 2–3 systems, basic auth | Enterprise (SSO, RBAC, audit), multiple APIs | Full enterprise mesh, legacy migration |
| **Compliance** | None or minimal | Basic data privacy, logging | GDPR, HIPAA, SOC2 required | Regulated industry + Responsible AI framework |
| **Evaluation** | Simple accuracy threshold | Multiple metrics, human review | Red-teaming, bias testing, regression suites | Continuous evaluation, safety certification |
| **User Impact** | Internal team, <50 users | Department, 50–500 users | Cross-org, 500–5,000 users | Customer-facing, 5,000+ users |
| **Autonomy** | Human-in-the-loop always | Human approval on key actions | Supervised autonomy with guardrails | High autonomy with monitoring |

### How to Score
- Score each of the 7 dimensions for every use case
- Count the most frequent tier across dimensions to assign the overall complexity tier
- If split evenly, round UP (conservative estimation principle)
- When evidence is ambiguous, default to the higher tier and log as assumption

---

## Effort Multipliers

### Base Complexity Multipliers

| Tier | Multiplier |
|---|---|
| Simple | **1.0x** |
| Medium | **1.8x** |
| Complex | **3.0x** |
| Very Complex | **5.0x** |

### Adjustment Factors (6 Factors)

Applied multiplicatively to the base. Each factor is scored independently:

| Factor | Low (0.8x) | Nominal (1.0x) | High (1.3x) | Very High (1.6x) |
|---|---|---|---|---|
| **Data Quality** | Clean, labeled, sufficient | Mostly clean, minor gaps | Significant cleaning needed | Unstructured, unlabeled, scattered |
| **Integration Complexity** | Standalone / single API | 2–3 standard integrations | Enterprise integration layer | Legacy systems, real-time sync |
| **Compliance Requirements** | None | Basic privacy | Regulated (GDPR, SOC2) | Highly regulated (HIPAA, financial) |
| **Team Experience** | Expert in domain + tech | Solid experience | Some AI experience | New to AI/GenAI |
| **Technology Maturity** | Proven stack, stable APIs | Mostly proven | Emerging tech, some risks | Cutting-edge, high uncertainty |
| **Org Readiness** | AI-mature, good data ops | Some AI experience | Limited AI maturity | First AI project, no MLOps |

### How to Score Adjustment Factors
- Assess each factor based on evidence from the engagement context and prior phase outputs
- If client has not provided information for a factor, apply the industry profile default and log as MEDIUM-confidence assumption
- Factors are multiplicative — a "Very High" on two factors means 1.6 x 1.6 = 2.56x combined impact
- Be especially conservative on Data Quality and Team Experience — these two have the highest variance impact

---

## Composite Effort Formula

```
Total Effort = Base Effort × Complexity Multiplier × Π(Adjustment Factors)
```

Where:
- **Base Effort** = looked up from the Base Effort Table (below) by task category and complexity tier
- **Complexity Multiplier** = from the Base Complexity Multipliers table
- **Π(Adjustment Factors)** = product of all 6 adjustment factor multipliers

**Example**: Medium-tier use case, Data Quality = High (1.3x), Team Experience = High (1.3x), all others Nominal (1.0x):
`Total = Base × 1.8 × (1.3 × 1.0 × 1.0 × 1.3 × 1.0 × 1.0) = Base × 1.8 × 1.69 = Base × 3.04`

---

## Base Effort Table (Person-Days)

| Task Category | Simple | Medium | Complex | Very Complex |
|---|---|---|---|---|
| Discovery & Planning | 5–10 | 10–20 | 20–40 | 40–80 |
| Data Engineering | 10–20 | 20–50 | 50–120 | 120–250 |
| Prompt Engineering | 3–8 | 8–20 | 20–50 | 50–100 |
| Model Development / Fine-tuning | 5–15 | 15–40 | 40–100 | 100–200 |
| Agent Orchestration | 0 (N/A) | 10–25 | 25–60 | 60–150 |
| Integration & API Dev | 5–10 | 10–25 | 25–60 | 60–120 |
| Testing & Evaluation | 5–15 | 15–35 | 35–80 | 80–160 |
| Deployment & MLOps | 3–8 | 8–20 | 20–50 | 50–100 |
| Change Management | 3–5 | 5–15 | 15–30 | 30–60 |
| Project Management | 5–10 | 10–25 | 25–50 | 50–100 |
| **TOTAL RANGE (PD)** | **44–101** | **101–275** | **275–640** | **640–1,320** |

### Key Insight: Data Engineering is the Heaviest Lift
Data Engineering consumes **25–40%** of total effort (up to 80% of PoC budget). This is consistently the most underestimated cost in GenAI projects.

---

## Inventory Derivation Formula (Multi-Use-Case Projects)

For projects with multiple use cases:

```
Total Project Effort = Σ(Use Case Effort per use case)
                     + Platform Overhead (15–20%)
                     + Contingency (15–25%)
```

Where each use case effort = `Base Effort × Complexity Multiplier × Π(Adjustment Factors)`

### Shared Component Discount
Apply **15–30%** reduction on the 2nd and subsequent use cases that share infrastructure components (vector DB, auth, monitoring, LLM gateway, CI/CD pipeline). The first use case bears the full platform buildout cost.

### Duration Conversion
```
Duration (weeks) = Total Person-Days ÷ (Team Size × Focus Factor)
```
- **Focus Factor** = 0.75 (accounts for meetings, context-switching, overhead)
- **1 FTE-Week** = 5 productive person-days at 6 productive hours per day

---

## Quick-Reference Estimation Card

Use this for rapid sanity-checking against industry benchmarks:

| Scope | Duration | Effort (PD) | Budget Range |
|---|---|---|---|
| **Single PoC** | 4–8 weeks | 40–200 | $20K–$50K |
| **Single MVP** | 8–16 weeks | 200–600 | $50K–$150K |
| **Single Production System** | 16–32 weeks | 400–1,200 | $100K–$500K |
| **Multi-Use-Case Platform** | 6–18 months | 1,200–4,000+ | $500K–$2M+ |

**How to Use**: After calculating effort using the composite formula, compare against this card. If your estimate falls outside the expected range for the scope, investigate — either your complexity scoring is off, or the project scope doesn't match the label.

---

## Key Estimation Factors

- **Data Engineering** ("The Heaviest Lift"): 25–40% of total effort. Plan for data cleaning, chunking strategy design, embedding pipeline, and vector store optimization.
- **Model Customization Depth**: API-only (minimal effort) → fine-tuning (high) → training from scratch (extreme). The Adaptation Ladder (see `_psa/agents/solution-mapper/knowledge.md`) applies here.
- **Integration and Orchestration**: 15–30% for agentic systems connecting to CRM, ERP, ITSM. Legacy system integration adds 30–50% to integration estimates.
- **Testing and Validation**: Unlike binary pass/fail software testing, AI testing includes red-teaming, bias testing, custom evaluation pipelines. Budget 10–15% of total.
- **Infrastructure and Tokens**: GPU provisioning + ongoing token consumption. Production RAG systems cost **$500–$5,000/month** in API spend alone.

### Advanced Sizing Methodologies
- **Adapted Function Point Analysis (FPA)**: ILF now includes proprietary datasets and vector stores; EIF represents accessed foundation models
- **SNAP Method**: IFPUG SNAP for non-functional AI requirements (probabilistic algorithm complexity, response time targets)

---

## 9-Phase WBS Template

| Phase | Effort % | Key Deliverables |
|---|---|---|
| 1. Discovery & Strategy | 10–15% | Business requirements, data assessment, feasibility, architecture selection, KPIs, roadmap |
| 2. Data Engineering | 20–30% | Ingestion pipeline, cleaning, chunking, embedding generation, vector store setup, knowledge graph |
| 3. Prompt Engineering & Model Dev | 15–25% | Prompt templates, system prompts, RAG pipeline, model selection, fine-tuning, guardrails |
| 4. Agent Orchestration | 10–20% | Agent architecture, tool calling, memory management, multi-agent routing, HITL flows, error handling |
| 5. Integration & Development | 10–15% | APIs, auth, backend integration, frontend/UI, webhooks, third-party services |
| 6. Testing & Evaluation | 10–15% | Unit/integration testing, model evaluation, RAG evaluation, red-teaming, bias testing, UAT |
| 7. Deployment & MLOps | 5–10% | CI/CD, infrastructure, containerization, model serving, monitoring, drift detection |
| 8. Change Management | 5–10% | User training, documentation, runbooks, knowledge transfer, phased rollout |
| 9. Project Management | 8–12% | Sprint planning, stakeholder reporting, risk management, vendor management |

**Note**: Phase 4 (Agent Orchestration) is 0% for simple RAG-only projects. Reallocate its percentage to Phases 2–3 when agents are not in scope.

---

## Critical Estimation Assumptions

These assumptions underpin all estimates produced by this agent. Document them explicitly in every estimation output:

| Assumption | Value | Impact if Wrong |
|---|---|---|
| Productive hours per day | 6 hours (of 8) | ±25% effort variance |
| Sprint velocity | 60–80% of planned capacity | ±20% duration variance |
| Model training iterations | 3–5 minimum | Each iteration = 1–3 weeks |
| Contingency buffer | 15–25% for known unknowns | Under-buffered projects overrun by 40–60% |
| First-of-kind premium | +10% additional contingency | Novel implementations have high uncertainty |
| Annual MLOps overhead | 25–40% of initial deployment cost | Ongoing operational cost often omitted |
| Code review overhead | 10–15% of development effort | Quality gate cost |
| Documentation | 5–8% of total effort | Often deferred, causing knowledge loss |

---

## Five Fatal Estimation Assumptions for AI Projects

From 2026 arXiv research — avoid these common traps:

| # | Fatal Assumption | Reality |
|---|---|---|
| 1 | **Linear effort scaling** | AI effort does NOT scale linearly with scope — complexity compounds |
| 2 | **Repeatability from prior experience** | Each AI project has unique data/model challenges; past projects are imperfect guides |
| 3 | **Effort-duration fungibility** | Adding people does NOT proportionally reduce duration (Brooks's Law applies doubly to AI) |
| 4 | **Task decomposability** | AI tasks have deep dependencies that prevent parallel execution |
| 5 | **Deterministic completion criteria** | AI "done" is probabilistic, not binary — models improve asymptotically, not stepwise |

---

## Re-Estimation Checkpoints

Build re-estimation into every project phase. Given that 30% of GenAI projects are abandoned after PoC, phase-gate re-estimation is essential:

- **Post-Discovery**: Refine estimates with actual data quality assessment results
- **Post-PoC**: Update with real model performance data and integration complexity findings
- **Post-MVP**: Adjust production estimates based on actual sprint velocity and team ramp-up

---

## Cost Breakdown Categories

Every estimation output must include cost breakdown across these 5 categories:

| Category | Typical % of Total | Components |
|---|---|---|
| **Labor** | 60–75% | Development team, PM, QA, data engineering |
| **Infrastructure** | 10–20% | Cloud compute, GPU, storage, networking |
| **LLM API Spend** | 5–15% | Token consumption, embedding calls, fine-tuning compute |
| **Licenses** | 3–8% | Vector DB, monitoring tools, frameworks, enterprise connectors |
| **Training & Change Mgmt** | 3–5% | User training, documentation, knowledge transfer |
