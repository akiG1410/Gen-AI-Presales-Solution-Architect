# Effort Table Template

## Complexity Scoring (per use case)

**Use Case**: ___  
**Complexity Tier**: ___ (Simple / Medium / Complex / Very Complex)

| Dimension | Simple (1) | Medium (2) | Complex (3) | Very Complex (4) | Score | Modified By |
|-----------|-----------|------------|-------------|-----------------|-------|-------------|
| Data Sources | 1–2 structured, clean | 3–5 sources, some unstructured | 5–10+ mixed, ETL required | 10+ heterogeneous, real-time | ___ | Agent |
| Model Approach | Pre-trained API + prompts | RAG with vector DB; basic FT | Custom FT, multi-model pipeline | Multi-agent, custom training | ___ | Agent |
| Integration | Single API, no auth | 2–3 systems, basic auth | Enterprise (SSO, RBAC, audit) | Full enterprise mesh, legacy | ___ | Agent |
| Compliance | None or minimal | Basic data privacy, logging | GDPR, HIPAA, SOC2 | Regulated + Responsible AI | ___ | Agent |
| Evaluation | Simple accuracy threshold | Multiple metrics, human review | Red-teaming, bias, regression | Continuous eval, safety cert | ___ | Agent |
| User Impact | Internal team, <50 users | Department, 50–500 users | Cross-org, 500–5,000 users | Customer-facing, 5,000+ | ___ | Agent |
| Autonomy | HITL always | Human approval on key actions | Supervised with guardrails | High autonomy + monitoring | ___ | Agent |
| **Average** | | | | | **___** | Agent |

**Tier Assignment**: Avg 1.0–1.5 = Simple | 1.6–2.5 = Medium | 2.6–3.5 = Complex | 3.6–4.0 = Very Complex

---

## Base Effort Lookup (Person-Days)

| ID | Task Category | Simple | Medium | Complex | Very Complex | **This Project** | Modified By |
|----|---------------|--------|--------|---------|-------------|-----------------|-------------|
| EFF-01 | Discovery & Planning | 5–10 | 10–20 | 20–40 | 40–80 | ___ | Agent |
| EFF-02 | Data Engineering | 10–20 | 20–50 | 50–120 | 120–250 | ___ | Agent |
| EFF-03 | Prompt Engineering | 3–8 | 8–20 | 20–50 | 50–100 | ___ | Agent |
| EFF-04 | Model Dev / Fine-tuning | 5–15 | 15–40 | 40–100 | 100–200 | ___ | Agent |
| EFF-05 | Agent Orchestration | 0 (N/A) | 10–25 | 25–60 | 60–150 | ___ | Agent |
| EFF-06 | Integration & API Dev | 5–10 | 10–25 | 25–60 | 60–120 | ___ | Agent |
| EFF-07 | Testing & Evaluation | 5–15 | 15–35 | 35–80 | 80–160 | ___ | Agent |
| EFF-08 | Deployment & MLOps | 3–8 | 8–20 | 20–50 | 50–100 | ___ | Agent |
| EFF-09 | Change Management | 3–5 | 5–15 | 15–30 | 30–60 | ___ | Agent |
| EFF-10 | Project Management | 5–10 | 10–25 | 25–50 | 50–100 | ___ | Agent |
| | **TOTAL** | **44–101** | **101–275** | **275–640** | **640–1,320** | **___** | Agent |

---

## Adjustment Multipliers

**Base Complexity Multiplier**: ___ (Simple=1.0× | Medium=1.8× | Complex=3.0× | Very Complex=5.0×)

| Factor | Low (0.8×) | Nominal (1.0×) | High (1.3×) | Very High (1.6×) | **Applied** | Modified By |
|--------|-----------|---------------|-------------|-----------------|------------|-------------|
| Data Quality | Clean, labeled | Mostly clean | Significant cleaning | Unstructured, scattered | ___ | Agent |
| Integration Complexity | Standalone | 2–3 standard | Enterprise layer | Legacy, real-time sync | ___ | Agent |
| Compliance Requirements | None | Basic privacy | Regulated (GDPR, SOC2) | Highly regulated (HIPAA) | ___ | Agent |
| Team Experience | Expert in domain + tech | Solid experience | Some AI experience | New to AI/GenAI | ___ | Agent |
| Technology Maturity | Proven stack | Mostly proven | Emerging, some risks | Cutting-edge, high risk | ___ | Agent |
| Org Readiness | AI-mature, good data ops | Some AI experience | Limited AI maturity | First AI project | ___ | Agent |

**Product of Adjustment Factors**: ___

---

## Composite Calculation

```
Total Effort = Base Effort × Complexity Multiplier × Π(Adjustment Factors)
             = ___ PD × ___× ___ 
             = ___ Person-Days
```

**Contingency (___ %)**:  ___ PD
**Grand Total**: ___ Person-Days

---

## Budget Constraint

**Client Budget**: $___ (if disclosed)
**Budget Fit**: Green / Amber / Red
**Estimated Cost**: $___
**Fit Ratio**: ___%
**Notes**: ___

---

## Pricing Models

### Time & Materials (T&M)

| Item | Details |
|------|---------|
| Blended Rate | $___ /hr |
| Estimated Hours | ___ |
| Estimated Total | $___ |
| Cap / Not-to-Exceed | $___ (if applicable) |
| Rate Card Reference | ___ |

### Fixed Price

| Item | Details |
|------|---------|
| Total Fixed Price | $___ |
| Payment Milestones | ___ |
| Scope Change Mechanism | ___ |
| Risk Premium Included | ___% |

### Outcome-Based

| Item | Details |
|------|---------|
| Success Metrics | ___ |
| Base Fee | $___ |
| Performance Bonus | $___ (triggered at ___) |
| Measurement Method | ___ |
| Measurement Period | ___ |

### Hybrid

| Item | Details |
|------|---------|
| Fixed Component | $___ (covers ___) |
| T&M Component | $___ estimate (covers ___) |
| Outcome Component | $___ (covers ___) |
| Total Estimated Range | $___–$___ |
