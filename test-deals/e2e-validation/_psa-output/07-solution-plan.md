# Solution Plan — NovaPay Financial Services

**Client**: NovaPay Financial Services Ltd.
**Opportunity**: AI-Powered Financial Services Platform
**Version**: 1.0
**Date**: 2026-04-07
**Authors**: Solution Architect (PSA Agent)

---

## Section 1 — Executive Summary
<!-- Modified By: Agent -->

**Opportunity overview**: NovaPay Financial Services, a mid-size APAC fintech processing 2M+ daily transactions across 6 markets, seeks to deploy an AI-powered platform addressing three critical business needs: real-time fraud detection with sub-200ms latency, intelligent multilingual customer support achieving 70% Tier-1 deflection, and automated KYC/AML document processing with 99.5% extraction accuracy. The current 12% false positive rate in fraud detection creates significant operational cost and customer friction, while manual support and document processing limit scalability.

**Recommended solution**: We propose a unified AWS-native AI platform built on three pillars: (1) a real-time fraud detection engine using an ensemble ML model (gradient-boosted trees + neural anomaly detector) with SHAP/LIME explainability, orchestrated via Strands Agents on AWS Bedrock; (2) an Agentic RAG customer support chatbot powered by Claude 3.5 Sonnet with hybrid search over 5,000+ knowledge articles, supporting 5 languages including Bahasa, Thai, and Vietnamese; and (3) a document AI pipeline for KYC/AML automation with OCR, entity extraction, sanctions screening via Refinitiv World-Check, and automated SAR drafting. All three use cases share a common platform layer (Bedrock LLM, EKS orchestration, Okta SSO, audit logging) to maximize reuse and minimize cost.

**Key Metrics**:
- **Engagement duration**: 9 months (35 weeks)
- **Total effort**: 1,686 person-days (78 person-months)
- **Indicative cost range**: $870,000–$1,050,000
- **Team size**: 14 FTE (peak)

**Key Success Factors**: Early access to NovaPay historical transaction data for fraud model training; dedicated client Product Owner at 50%+ allocation; successful T24 TAFJ API integration validated in Sprint 0; multilingual corpus availability for Bahasa/Thai/Vietnamese fine-tuning; stable regulatory landscape through August 2026 EU AI Act deadline.

**Critical Dependencies**: NovaPay IT team provisions AWS environments within 10 business days of kickoff; Temenos T24 TAFJ API availability confirmed for required transaction types (ASM-002); GPU instance quota approved in ap-southeast-1 (ASM-010); Cohere embed-v4 and Rerank v3 available via Bedrock in Singapore region (ASM-009).

---

## Section 2 — Scope Statement
<!-- Modified By: Agent -->

### In-Scope

| ID | Scope Item | Category | Details | Modified By |
|----|-----------|----------|---------|-------------|
| IS-01 | Real-Time Fraud Detection Engine | Use Case 1 | ML inference pipeline processing 2M+ daily transactions at sub-200ms latency; ensemble model (XGBoost + neural anomaly detector); SHAP/LIME explainability; false positive rate target below 3% | Agent |
| IS-02 | Fraud Alerting & Operations Dashboard | Use Case 1 | Kafka-based alert routing (PagerDuty, email, SMS); fraud ops dashboard with case management; configurable threshold tuning | Agent |
| IS-03 | Intelligent Customer Support Chatbot | Use Case 2 | Agentic RAG chatbot with hybrid search over 5,000+ FAQs and 200+ product docs; intent classification; auto-escalation; conversation memory | Agent |
| IS-04 | Multilingual Support (5 Languages) | Use Case 2 | English, Mandarin, Bahasa Indonesia, Thai, Vietnamese; QLoRA fine-tuning for APAC financial domain vocabulary | Agent |
| IS-05 | KYC Document Processing Pipeline | Use Case 3 | Multi-format ingestion (PDF/JPEG/PNG/TIFF); OCR via Amazon Textract; entity extraction; document classification; HITL fallback below 95% confidence | Agent |
| IS-06 | AML Sanctions Screening | Use Case 3 | Refinitiv World-Check One API integration; entity matching; sanctions screening workflow | Agent |
| IS-07 | SAR Auto-Drafting | Use Case 3 | LLM-based SAR narrative generation grounded in regulatory templates and case evidence; compliance review workflow | Agent |
| IS-08 | Platform Infrastructure | Shared | AWS ap-southeast-1 deployment (multi-AZ); ap-northeast-1 DR; EKS orchestration; Amazon MSK Kafka; S3/RDS/Redis storage tiers | Agent |
| IS-09 | Enterprise LLM Platform | Shared | AWS Bedrock with Claude 3.5 Sonnet/Haiku; zero-data-retention; LiteLLM gateway; semantic caching | Agent |
| IS-10 | Identity & Access Management | Shared | Okta OIDC/SAML 2.0 SSO; RBAC with 5+ role levels; Okta group sync | Agent |
| IS-11 | Integration Layer | Shared | T24 TAFJ API adapter; Zendesk ticket CRUD; Salesforce CRM connector; API Gateway (OpenAPI 3.0) | Agent |
| IS-12 | MLOps & Observability | Shared | MLflow + SageMaker Model Registry; Langfuse tracing (self-hosted); SageMaker Clarify bias monitoring; drift detection | Agent |
| IS-13 | Compliance & Audit | Shared | Immutable audit logs (S3 Object Lock + RDS); MAS FEAT alignment; EU AI Act conformity assessment; SOC 2/ISO 27001 controls | Agent |
| IS-14 | Guardrails Architecture | Shared | 5-rail defense: Bedrock Guardrails (content + PII) + NeMo Guardrails (dialog + topic rails) + Lakera Guard (prompt injection) | Agent |
| IS-15 | Change Management & Training | Delivery | End-user training for fraud ops, support agents, compliance team; admin training; documentation; phased rollout | Agent |

### Out-of-Scope

| ID | Exclusion | Rationale | Modified By |
|----|-----------|-----------|-------------|
| OS-01 | Voice channel integration (Phase 2) | Explicitly deferred to Phase 2 per RFP; separate scope and budget | Agent |
| OS-02 | Client-side AWS infrastructure provisioning | NovaPay IT team responsible for VPC, networking, and base AWS account setup | Agent |
| OS-03 | Ongoing model retraining beyond 4-week hypercare | Post-hypercare MLOps is steady-state operations; covered under annual run rate ($250K–$350K) | Agent |
| OS-04 | Third-party license procurement | NovaPay procures AWS, Cohere, Refinitiv, and Okta licenses directly; we provide specifications | Agent |
| OS-05 | Additional use cases discovered during delivery | New use cases go through change control; not included in current estimate | Agent |
| OS-06 | Legacy system migration or decommissioning | T24 and existing systems remain operational; we integrate alongside, not replace | Agent |
| OS-07 | Penetration testing by external firm | NovaPay to engage their preferred security testing vendor; we support with documentation | Agent |

### To Be Confirmed

| ID | Item | Pending Action | Decision Owner | Target Resolution | Modified By |
|----|------|---------------|----------------|-------------------|-------------|
| TBC-01 | T24 TAFJ API version compatibility | Validate API availability for required transaction types during Sprint 0 | NovaPay IT Lead | Week 2 | Agent |
| TBC-02 | Multilingual fine-tuning corpus availability | Assess Bahasa/Thai/Vietnamese financial domain training data; may require corpus development | NovaPay Data Steward | Week 4 | Agent |
| TBC-03 | GPU instance quota in ap-southeast-1 | Confirm g5.xlarge availability and request quota increase if needed | NovaPay Cloud Admin | Week 1 | Agent |
| TBC-04 | Cohere embed-v4 / Rerank v3 Bedrock availability | Verify model availability in ap-southeast-1 via AWS account team | SA + AWS TAM | Week 2 | Agent |
| TBC-05 | NovaPay acceptance of 75% offshore delivery model | Confirm comfort level with onshore/offshore distribution during discovery | NovaPay CTO | Week 3 | Agent |

> ⚠️ ASSUMPTION-DEPENDENT: ASM-001, ASM-002, ASM-004, ASM-009, ASM-010, ASM-019

---

## Section 3 — Solution Architecture Overview
<!-- Modified By: Agent -->
<!-- Reference: Phase 4 -->

> **Reference**: See Phase 4 output (`04-architecture.md`) for complete 6-layer architecture, 42 technology selections, and 6 Mermaid diagrams.

The solution follows a 6-layer reference architecture deployed on AWS ap-southeast-1 with Tokyo DR:

**Layer 1 — Infrastructure**: AWS EKS (multi-AZ), g5.xlarge GPU instances for fraud inference, Amazon MSK for event streaming, S3/RDS/Redis/Qdrant storage tiers. Singapore data residency enforced via region-locked services and DLP controls.

**Layer 2 — Data**: Three pipelines — fraud feature store (ElastiCache Redis with sub-10ms lookups), RAG embedding pipeline (Cohere embed-v4 + BGE-M3 multilingual → Qdrant hybrid search), and document ingestion (Amazon Textract OCR → entity extraction → classification).

**Layer 3 — Model**: AWS Bedrock with Claude 3.5 Sonnet (primary) and Haiku (routing/classification). Fraud ensemble: XGBoost + PyTorch anomaly detector on SageMaker endpoints. QLoRA fine-tuning for APAC languages. LiteLLM gateway for model routing and fallback.

**Layer 4 — Orchestration**: Strands Agents framework — ReAct fraud scoring agent, supervisor-worker chatbot agent, sequential document processing agent. Memory via Redis (short-term) + DynamoDB (long-term).

**Layer 5 — Application**: API Gateway (OpenAPI 3.0), MCP server for tool interoperability, Zendesk/Salesforce/T24 connectors, fraud ops dashboard, chatbot widget.

**Layer 6 — Security & Governance**: 5-rail guardrails (Bedrock + NeMo + Lakera), Okta SSO with RBAC, immutable audit logs, SageMaker Clarify bias monitoring, Langfuse observability, SOC 2/ISO 27001/EU AI Act/MAS FEAT compliance controls.

---

## Section 4 — Delivery Approach & Methodology
<!-- Modified By: Agent -->

- **Methodology**: Agile/Scrum with AI-specific adaptations aligned to PMI-CPMAI lifecycle
- **Sprint cadence**: 2-week sprints across all workstreams
- **Phase-gate model**: Discovery → Design → Build → Test → Deploy → Hypercare — each gate includes re-estimation checkpoint per estimator methodology
- **Sprint 0**: Data landscape assessment, T24 API validation, AWS environment provisioning, infrastructure-as-code setup — de-risks critical technical assumptions before main development
- **Definition of Done for AI deliverables**: Code complete AND accuracy thresholds met AND guardrail pass rate above 99% AND latency targets verified AND bias test passed
- **Demo cadence**: End of each sprint; model evaluation reviews at phase gates with Technical Review Board
- **Time-boxed experimentation**: Model training iterations capped at 3–5 per model; if target metrics not achieved, escalate to Technical Review Board for architecture adjustment
- **Model tuning approach**: Iterative development with automated evaluation pipelines (DeepEval + RAGAS v0.4 for RAG; precision/recall/F1 for fraud); SageMaker Clarify for bias testing per iteration
- **Branching strategy**: GitFlow with feature branches per use case; model artifacts versioned in MLflow + SageMaker Model Registry; blue-green deployment for production releases
- **AI-specific risk mitigation**: Red-teaming sessions at Sprint 4, 8, and pre-UAT; prompt injection testing continuous; HITL fallback for document processing below 95% confidence; human approval gate for SAR submissions

---

## Section 5 — Work Breakdown Structure
<!-- Modified By: Agent -->
<!-- Reference: Phase 5 -->

> **Reference**: See Phase 5 output (`05-estimation.md`) for complete 9-phase WBS with L2 task breakdowns and effort allocations.

The engagement follows a 9-phase WBS totaling 1,686 person-days across 35 weeks:

- **Phase 1 — Discovery & Strategy (5%)**: Joint discovery across 3 use cases; data landscape assessment; architecture validation; compliance mapping; success criteria definition
- **Phase 2 — Data Engineering (22%)**: 3 data pipelines (fraud feature store, RAG embeddings, document ingestion); vector store setup; data quality validation
- **Phase 3 — Prompt Engineering & Model Dev (18%)**: System prompt architecture; RAG retrieval pipeline; fraud ensemble training; QLoRA fine-tuning; guardrails configuration
- **Phase 4 — Agent Orchestration (10%)**: Strands Agents setup; ReAct fraud agent; supervisor-worker chatbot; sequential document processor; memory management
- **Phase 5 — Integration & Development (12%)**: T24 TAFJ adapter; Zendesk/Salesforce connectors; Okta SSO; API Gateway; MCP server
- **Phase 6 — Testing & Evaluation (12%)**: ML evaluation; RAG evaluation; red-teaming; bias testing; performance testing; security testing; UAT
- **Phase 7 — Deployment & MLOps (7%)**: EKS multi-AZ deployment; CI/CD pipelines; model serving; Langfuse observability; drift detection
- **Phase 8 — Change Management (5%)**: End-user and admin training; documentation; phased rollout; adoption tracking
- **Phase 9 — Project Management (9%)**: Sprint planning; stakeholder reporting; vendor management; governance; handover

---

## Section 6 — Estimation Summary
<!-- Modified By: Agent -->
<!-- Reference: Phase 5 -->

> **Reference**: See Phase 5 output (`05-estimation.md`) for complete effort breakdown, complexity scoring, and pricing models.

**Estimation Methodology**: 7-dimension complexity scoring (avg 3.29 → Complex tier, 3.0x base multiplier) with 6 adjustment factors (4 at HIGH: Data Quality 1.3x, Integration 1.3x, Compliance 1.3x, Org Readiness 1.3x) yielding composite multiplier of 6.59x.

**Effort Summary**: Base effort 1,100–1,650 PD; SA-adjusted 1,405 PD; 20% contingency (281 PD); grand total 1,686 PD.

**Cost Breakdown**:

| Category | Amount |
|----------|--------|
| Labor | $720,000 |
| Infrastructure (AWS) | $130,000 |
| LLM API (Bedrock/Claude) | $75,000 |
| Licenses (Cohere, Refinitiv, tools) | $35,000 |
| Training & Change Management | $25,000 |
| **Total** | **$985,000** |

**Pricing Model (Recommended — Hybrid)**: Fixed Discovery ($120K) + T&M Delivery ($750K at blended $500/day) + Outcome Bonus ($115K at fraud FPR below 3% and chatbot deflection above 70%). Total range: $870K–$1.05M within client's $800K–$1.2M budget.

> ⚠️ ASSUMPTION-DEPENDENT: ASM-001, ASM-014, ASM-015, ASM-016, ASM-017

---

## Section 7 — Staffing Plan
<!-- Modified By: Agent -->
<!-- Reference: Phase 6 -->

> **Reference**: See Phase 6 output (`06-staffing.md`) for complete staffing matrix, rate card, and cost summary.

**Team Size**: 13.25 FTE (peak 14 during development phase). 11 roles across onshore and offshore delivery.

**Key Roles**: Solution Architect (0.75 FTE, onshore), Project Manager (1 FTE, onshore), Senior AI/ML Engineer (1.5 FTE, onshore), AI/ML Engineer (3 FTE, offshore), Data Engineer (1.5 FTE, offshore), Prompt Engineer (1.5 FTE, offshore), QA/AI Testing Specialist (1.5 FTE, offshore), DevOps/MLOps Engineer (1 FTE, offshore), BA/Product Owner (0.75 FTE, onshore), AI Ethics/Governance Lead (0.5 FTE, onshore), Change Management Lead (0.25 FTE, onshore).

**Onshore/Offshore**: Discovery 75/25 → Design 55/45 → Development 25/75 → Testing 35/65 → Deployment 45/55 → Hypercare 50/50.

**Ramp-Up**: 4 people at Discovery → 6 at Design → 14 at peak Development → gradual ramp-down through Deployment and Hypercare → 3 FTE steady-state.

**Client Resources Required**: Dedicated Product Owner (full-time Discovery, 50%+ ongoing), Fraud Operations SME (4 hrs/week), Customer Support SME (4 hrs/week), Compliance/AML Officer (2 hrs/week), IT/Infrastructure Team (on-call), Data Steward (4 hrs/week), Executive Sponsor (bi-weekly steering).

> ⚠️ ASSUMPTION-DEPENDENT: ASM-014, ASM-018, ASM-019, ASM-020

---

## Section 8 — Timeline & Milestones
<!-- Modified By: Agent -->

| ID | Milestone | Target Date | Dependencies | Status | Modified By |
|----|-----------|------------|-------------|--------|-------------|
| MS-01 | Project Kickoff | Week 1 (Q3 2026) | Contract signed; team mobilized; AWS environments requested | Planned | Agent |
| MS-02 | Discovery Complete / Architecture Approved | Week 4 | Data landscape assessed; T24 API validated; stakeholder sign-off | Planned | Agent |
| MS-03 | Data Pipelines Ready | Week 8 | Data access granted; Qdrant deployed; feature store operational | Planned | Agent |
| MS-04 | Fraud Model v1 Complete | Week 12 | Training data available (ASM-001); GPU quota confirmed (ASM-010) | Planned | Agent |
| MS-05 | Chatbot MVP with 3 Languages | Week 16 | RAG pipeline operational; EN/ZH/Bahasa fine-tuning complete | Planned | Agent |
| MS-06 | Integration Complete (All 3 UCs) | Week 20 | T24, Zendesk, Salesforce, Okta integrations tested end-to-end | Planned | Agent |
| MS-07 | UAT Start | Week 22 | Test environment ready; all 3 use cases functionally complete | Planned | Agent |
| MS-08 | UAT Sign-Off | Week 27 | Zero Critical defects; all Major defects resolved or accepted | Planned | Agent |
| MS-09 | Go-Live (Phased) | Week 29 | UAT sign-off; security review passed; go/no-go criteria met | Planned | Agent |
| MS-10 | Hypercare Complete / Handover | Week 35 | Exit criteria met; knowledge transfer complete; steady-state team in place | Planned | Agent |

**Critical Path**: Data access (Week 1) → Fraud feature store + model training (Weeks 2–12) → Integration testing (Weeks 13–20) → UAT (Weeks 22–27) → Go-Live (Week 29). The fraud detection use case is on the critical path due to its dependency on historical transaction data availability (ASM-001) and T24 API integration (ASM-002).

> ⚠️ ASSUMPTION-DEPENDENT: ASM-001, ASM-002, ASM-010

---

## Section 9 — Assumptions
<!-- Modified By: Agent -->

### Estimation Assumptions

| ID | Assumption | Confidence | Modified By |
|----|-----------|------------|-------------|
| EA-01 | 6 productive hours per 8-hour workday | High | Agent |
| EA-02 | Sprint velocity at 70% of planned capacity | High | Agent |
| EA-03 | Model training requires 3–5 iterations per model | Medium | Agent |
| EA-04 | 20% contingency buffer for known unknowns (ASM-016) | Medium | Agent |
| EA-05 | Code review overhead at 12% of development effort | High | Agent |
| EA-06 | Documentation at 6% of total effort | High | Agent |
| EA-07 | Shared component discount of 20–25% on UC2 and UC3 | High | Agent |
| EA-08 | Blended daily rate of $500 competitive for Singapore BFSI market (ASM-015) | High | Agent |
| EA-09 | Annual MLOps overhead of 30% ($250K–$350K) acceptable for steady-state (ASM-017) | Medium | Agent |

### Delivery Assumptions

| ID | Assumption | Confidence | Modified By |
|----|-----------|------------|-------------|
| DA-01 | NovaPay provides dedicated Product Owner at 50%+ allocation (ASM-014) | Medium | Agent |
| DA-02 | AWS environment access granted within 10 business days of kickoff | Medium | Agent |
| DA-03 | Sprint review attendance by NovaPay stakeholders at 80%+ | High | Agent |
| DA-04 | Formal change control process via Change Control Board | High | Agent |
| DA-05 | 2-week sprint cadence maintained throughout engagement | High | Agent |
| DA-06 | Maximum team attrition 10% per quarter without project impact | Medium | Agent |
| DA-07 | NovaPay accepts 75% offshore delivery model during development (ASM-019) | High | Agent |
| DA-08 | Named positions staffable within 4 weeks of deal closure (ASM-020) | Medium | Agent |
| DA-09 | Offshore team members with BFSI AI experience available (ASM-018) | Medium | Agent |

### Technical Assumptions

| ID | Assumption | Confidence | Modified By |
|----|-----------|------------|-------------|
| TA-01 | NovaPay has 6+ months labeled historical transaction data for fraud training (ASM-001) | Medium | Agent |
| TA-02 | Temenos T24 version supports TAFJ APIs for real-time streaming (ASM-002) | Medium | Agent |
| TA-03 | NovaPay's Kafka cluster accommodates additional AI pipeline topics (ASM-003) | High | Agent |
| TA-04 | Sufficient financial domain training data for 5-language fine-tuning (ASM-004) | Medium | Agent |
| TA-05 | AWS GPU instance quota available in ap-southeast-1 (ASM-005, ASM-010) | Medium | Agent |
| TA-06 | Strands Agents SDK production-ready for Singapore Bedrock region (ASM-007) | High | Agent |
| TA-07 | Qdrant on EKS meets latency requirements for hybrid search (ASM-008) | High | Agent |
| TA-08 | Cohere embed-v4 and Rerank v3 available via Bedrock in ap-southeast-1 (ASM-009) | Medium | Agent |
| TA-09 | Langfuse self-hosted on EKS meets data residency requirements (ASM-011) | High | Agent |
| TA-10 | NeMo Guardrails supports multilingual dialog rails for APAC languages (ASM-012) | Medium | Agent |
| TA-11 | AWS PrivateLink for Bedrock available in ap-southeast-1 (ASM-013) | High | Agent |

### General Assumptions

| ID | Assumption | Confidence | Modified By |
|----|-----------|------------|-------------|
| GA-01 | Scope fixed with change control; changes beyond 10% trigger re-estimation | High | Agent |
| GA-02 | No major organizational restructuring at NovaPay during 9-month engagement | Medium | Agent |
| GA-03 | Stable regulatory environment; EU AI Act high-risk obligations timeline August 2026 | Medium | Agent |
| GA-04 | English as primary working language; all documentation in English | High | Agent |
| GA-05 | Minimum 4-hour daily overlap between onshore (Singapore) and offshore (India/SEA) teams | High | Agent |
| GA-06 | Client references from comparable BFSI AI engagements available (ASM-006) | Low | Agent |

---

## Section 10 — Dependencies
<!-- Modified By: Agent -->

| ID | Dependency | Type | Owner | Due Date | Status | Modified By |
|----|-----------|------|-------|----------|--------|-------------|
| DEP-01 | NovaPay AWS environment provisioning (VPC, subnets, security groups) | External | NovaPay IT Lead | Week 1 | Open | Agent |
| DEP-02 | Historical transaction data access (6+ months labeled fraud/non-fraud) | External | NovaPay Data Steward | Week 2 | Open | Agent |
| DEP-03 | T24 TAFJ API credentials and documentation | External | NovaPay IT Lead | Week 2 | Open | Agent |
| DEP-04 | Zendesk API access and sandbox environment | External | NovaPay Support Lead | Week 3 | Open | Agent |
| DEP-05 | Salesforce CRM API access and sandbox | External | NovaPay CRM Admin | Week 3 | Open | Agent |
| DEP-06 | Okta tenant configuration for SSO integration | External | NovaPay Identity Team | Week 4 | Open | Agent |
| DEP-07 | GPU instance quota approval in ap-southeast-1 | External | NovaPay Cloud Admin | Week 1 | Open | Agent |
| DEP-08 | KYC document corpus (sample set for pipeline development) | External | NovaPay Compliance | Week 3 | Open | Agent |
| DEP-09 | Refinitiv World-Check One API license and credentials | Third-Party | NovaPay Procurement | Week 4 | Open | Agent |
| DEP-10 | Cohere embed-v4 / Rerank v3 Bedrock availability confirmation | Third-Party | SA + AWS TAM | Week 2 | Open | Agent |
| DEP-11 | Named team mobilization (SA, PM, Senior AI/ML, Ethics Lead) | Internal | Delivery Manager | Week -2 | Open | Agent |
| DEP-12 | Offshore team allocation (AI/ML, Data Eng, QA, DevOps) | Internal | Resource Manager | Week 0 | Open | Agent |
| DEP-13 | Security review and penetration testing scheduling | External | NovaPay CISO | Week 20 | Open | Agent |
| DEP-14 | UAT participant availability (fraud ops, support agents, compliance) | External | NovaPay PO | Week 22 | Open | Agent |
| DEP-15 | Executive sponsor availability for bi-weekly steering | External | NovaPay CTO | Ongoing | Open | Agent |

---

## Section 11 — Risk Register
<!-- Modified By: Agent -->

| ID | Risk Description | Category | P | I | Score | Mitigation Strategy | Owner | Status | Modified By |
|----|-----------------|----------|---|---|-------|-------------------|-------|--------|-------------|
| R01 | LLM hallucination producing incorrect fraud assessments or chatbot responses | Technical | 4 | 5 | 20 | RAG grounding with verified knowledge base; 5-rail guardrails (Bedrock + NeMo + Lakera); confidence thresholds; HITL for high-stakes decisions | SA | Active | Agent |
| R02 | Insufficient or poor quality historical transaction data for fraud model training (ASM-001) | Data | 4 | 4 | 16 | Data quality audit in Sprint 0; data profiling and cleaning pipeline; synthetic data augmentation if gaps found; early escalation if <6 months data available | Data Eng Lead | Active | Agent |
| R03 | Prompt injection or adversarial attacks on chatbot and document processing agents | Technical | 3 | 5 | 15 | Lakera Guard prompt firewall; NeMo dialog rails; input/output validation; red-teaming at Sprint 4, 8, and pre-UAT; OWASP LLM Top 10 testing | SA | Active | Agent |
| R04 | Excessive agency — AI agents taking actions beyond authorized scope | Technical | 3 | 5 | 15 | Strict tool whitelisting per agent; action scope boundaries; human approval gate for SAR submissions and high-value fraud alerts; audit logging of all agent actions | SA | Active | Agent |
| R05 | Algorithmic bias in fraud detection affecting protected demographic groups | Regulatory | 3 | 5 | 15 | SageMaker Clarify bias testing per training iteration; fairness metrics (demographic parity, equalized odds); diverse training data validation; Ethics Lead review at phase gates | Ethics Lead | Active | Agent |
| R06 | T24 TAFJ API incompatibility or gaps for required transaction types (ASM-002) | Technical | 3 | 4 | 12 | API validation spike in Sprint 0; fallback to batch ETL if real-time APIs unavailable; +30–50% integration effort buffer if gaps found | SA | Active | Agent |
| R07 | Scope creep from AI experimentation and new use case discovery | Delivery | 4 | 3 | 12 | Fixed sprint scope; formal Change Control Board; time-boxed experimentation (max 2 sprints per model); TBC items tracked with resolution dates | PM | Active | Agent |
| R08 | Key personnel attrition during 9-month engagement | Organizational | 3 | 4 | 12 | Knowledge documentation; cross-training (minimum 2-deep on critical roles); offshore bench availability; 30-day notice period in contracts | PM | Active | Agent |
| R09 | Model performance degradation due to data or concept drift post-deployment | Technical | 3 | 4 | 12 | Automated drift detection (SageMaker Model Monitor); scheduled retraining pipeline; A/B testing for model updates; Langfuse performance dashboards | MLOps Lead | Active | Agent |
| R10 | Latency exceeding sub-200ms requirement for fraud detection | Technical | 3 | 4 | 12 | Performance benchmarking in Sprint 0; dedicated GPU instances (g5.xlarge); Redis feature store with sub-10ms lookups; model optimization (quantization, pruning) | SA | Active | Agent |
| R11 | Underestimation of data engineering effort across 3 pipelines | Delivery | 4 | 3 | 12 | 22% WBS allocation for data engineering (above industry average); phase-gate validation; re-estimation at design gate | PM | Active | Agent |
| R12 | Client data access delays blocking development sprints | Delivery | 3 | 4 | 12 | Early data access request in discovery; parallel workstreams (infrastructure setup while waiting for data); synthetic data fallback for development | PM | Active | Agent |
| R13 | EU AI Act non-compliance for high-risk fraud detection system | Regulatory | 2 | 5 | 10 | Risk classification in scope statement; Ethics Lead from Day 1; conformity assessment pathway; SHAP/LIME explainability; human oversight design; August 2026 deadline tracked | Ethics Lead | Active | Agent |
| R14 | Low user adoption of AI-powered tools by fraud ops and support teams | Organizational | 3 | 3 | 9 | Change management program; champion network within NovaPay; phased rollout with quick wins; end-user training; feedback loops; adoption tracking dashboards | Change Lead | Active | Agent |
| R15 | Cloud/LLM API cost overrun beyond infrastructure budget ($130K + $75K) | Delivery | 3 | 3 | 9 | Cost monitoring and alerting (AWS Cost Explorer + Bedrock usage tracking); semantic caching to reduce LLM calls; model optimization (Haiku for routing, Sonnet for complex tasks); token budgets per use case | MLOps Lead | Active | Agent |
| R16 | Multilingual fine-tuning corpus insufficient for Bahasa/Thai/Vietnamese (ASM-004) | Data | 3 | 3 | 9 | Early assessment in Sprint 0; multilingual benchmark testing; fallback to prompt-based translation if fine-tuning data unavailable; +4–6 week buffer if corpus development required | AI/ML Lead | Active | Agent |
| R17 | Vendor lock-in to AWS Bedrock / Anthropic Claude | Technical | 2 | 3 | 6 | LiteLLM gateway abstraction layer; multi-provider testing (Claude + fallback models); model-agnostic prompt design; API Gateway versioning | SA | Active | Agent |
| R18 | NovaPay organizational resistance to 75% offshore delivery model (ASM-019) | Organizational | 2 | 3 | 6 | Transparent onshore/offshore distribution per phase; must-onshore roles for client-facing activities; regular on-site visits; strong communication cadence | PM | Active | Agent |

---

## Section 12 — RACI Matrix
<!-- Modified By: Agent -->

### Discovery Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|-----------|----------|------------|----|----|-------|------------|-----------|-------------|
| Business Requirements | A | C | I | I | I | I | I | R | C | R | Agent |
| Technical Feasibility | A | R | C | C | I | I | I | I | C | I | Agent |
| Data Landscape Assessment | A | C | I | R | I | I | I | I | I | C | Agent |
| AI Risk Classification | A | C | I | I | I | I | I | I | R | C | Agent |

### Design Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|-----------|----------|------------|----|----|-------|------------|-----------|-------------|
| Solution Architecture | A | R | C | C | C | I | C | I | C | I | Agent |
| Data Architecture | A | C | I | R | I | I | I | I | I | C | Agent |
| Test Strategy | A | I | C | I | I | R | I | I | C | I | Agent |

### Development Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|-----------|----------|------------|----|----|-------|------------|-----------|-------------|
| Data Pipeline | A | C | I | R | I | I | I | I | I | I | Agent |
| Model Dev / Fine-tuning | A | C | R | I | C | I | I | I | I | I | Agent |
| Prompt Engineering | A | C | C | I | R | I | I | I | I | I | Agent |
| Agent Workflow | A | C | R | I | C | I | I | I | C | I | Agent |

### Testing Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|-----------|----------|------------|----|----|-------|------------|-----------|-------------|
| Model Evaluation | A | I | C | I | I | R | I | I | I | I | Agent |
| Bias / Fairness Testing | I | I | C | I | I | C | I | I | R | A | Agent |
| UAT | A | I | I | I | I | C | I | R | I | R | Agent |

### Deployment Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|-----------|----------|------------|----|----|-------|------------|-----------|-------------|
| Production Deployment | A | C | I | I | I | I | R | I | I | I | Agent |
| Go-Live Sign-Off | R | I | I | I | I | I | I | I | I | A | Agent |

### Hypercare Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|-----------|----------|------------|----|----|-------|------------|-----------|-------------|
| Incident Resolution | A | I | R | I | I | I | R | I | I | I | Agent |
| Knowledge Transfer | A | R | R | R | R | R | R | R | R | I | Agent |

---

## Section 13 — Governance Model
<!-- Modified By: Agent -->

### Steering Committee
- **Frequency**: Bi-weekly
- **Attendees**: NovaPay CTO, Head of Digital Banking (Executive Sponsors), Project Manager, Solution Architect
- **Purpose**: Strategic direction, budget approval, escalation resolution, milestone sign-off
- **Decision Authority**: Budget adjustments >10%, scope disputes, go-live authorization

### Project Working Group
- **Frequency**: Weekly
- **Attendees**: PM, SA, Senior AI/ML Engineer, BA/PO, NovaPay PO, NovaPay IT Lead
- **Purpose**: Sprint progress review, blocker resolution, dependency tracking, risk monitoring
- **Decision Authority**: Sprint scope adjustments, technical trade-offs within approved architecture

### Technical Review Board
- **Frequency**: At phase gates (minimum 4 reviews) + as-needed for architecture decisions
- **Attendees**: SA, Senior AI/ML Engineer, MLOps Lead, Ethics Lead, NovaPay IT Lead
- **Purpose**: Architecture decision records, model evaluation reviews, technology selection validation, technical debt assessment
- **Decision Authority**: Model selection/swap, architecture changes (with client PO acknowledgment)

### Change Control Board
- **Frequency**: As needed (triggered by scope change requests)
- **Attendees**: PM, SA, NovaPay PO, Executive Sponsor (for changes >10% scope)
- **Purpose**: Scope change impact assessment, timeline adjustment, budget re-estimation
- **Decision Authority**: Scope changes, timeline changes, budget adjustments

### Escalation Matrix

| Tier | Escalation Path | Trigger |
|------|----------------|---------|
| Tier 1 | Project Manager | Operational issues, team blockers, sprint-level risks |
| Tier 2 | Solution Architect / Delivery Lead | Technical blockers, cross-team conflicts, missed milestones, dependency at-risk |
| Tier 3 | Steering Committee | Budget overruns, scope disputes, strategic decisions, critical risks (score >= 16) |

### Reporting

| Report | Frequency | Audience | Content |
|--------|-----------|----------|---------|
| Sprint Status | Bi-weekly | Working Group | Velocity, burndown, blockers, risks, dependency status |
| Executive Dashboard | Monthly | Steering Committee | Milestones, budget burn rate, key risks, decisions needed |
| Model Performance Report | Per iteration / phase gate | Technical Review Board | Accuracy, latency, cost metrics, drift indicators, bias test results |

---

## Section 14 — Acceptance Criteria
<!-- Modified By: Agent -->

### Functional Acceptance

| ID | Use Case | Test Scenario | Threshold | Modified By |
|----|----------|--------------|-----------|-------------|
| FA-01 | Fraud Detection | Process real-time transaction and return fraud score | Response within 200ms P95; score includes explainability factors | Agent |
| FA-02 | Fraud Detection | Flag known fraud pattern from test dataset | True positive rate above 97% on labeled test set | Agent |
| FA-03 | Fraud Detection | Generate SHAP explanation for flagged transaction | Explanation includes top-5 contributing features with attribution scores | Agent |
| FA-04 | Customer Support | Answer Tier-1 FAQ query in English | Correct answer grounded in knowledge base; response within 3 seconds | Agent |
| FA-05 | Customer Support | Handle multilingual query (Bahasa/Thai/Vietnamese) | Correct response in user's language; equivalent quality to English | Agent |
| FA-06 | Customer Support | Escalate complex query to human agent | Correct escalation with full context handoff to Zendesk ticket | Agent |
| FA-07 | Document Processing | Extract entities from KYC document (PDF) | Extraction accuracy above 99% for standard fields (name, ID number, address) | Agent |
| FA-08 | Document Processing | Process non-standard document format (TIFF scan) | OCR accuracy above 95%; HITL triggered if below confidence threshold | Agent |
| FA-09 | Document Processing | Screen extracted entity against sanctions list | Correct match/no-match via Refinitiv World-Check; false positive rate below 5% | Agent |
| FA-10 | Document Processing | Generate SAR draft from case evidence | Narrative sections populated per regulatory template; compliance review workflow triggered | Agent |

### Model Performance Thresholds

| ID | Metric | Target | Modified By |
|----|--------|--------|-------------|
| MP-01 | Fraud detection precision | Above 97% on test set | Agent |
| MP-02 | Fraud detection false positive rate | Below 3% (from current 12%) | Agent |
| MP-03 | Fraud detection latency (P95) | Below 200ms | Agent |
| MP-04 | Chatbot Tier-1 deflection rate | Above 70% | Agent |
| MP-05 | RAG retrieval precision (top-5) | Above 80% (RAGAS evaluation) | Agent |
| MP-06 | Chatbot response faithfulness | Above 90% (DeepEval) | Agent |
| MP-07 | KYC extraction accuracy | Above 99% for standard fields | Agent |
| MP-08 | Document classification accuracy | Above 95% across document types | Agent |
| MP-09 | Chatbot throughput | Above 50 concurrent sessions | Agent |

### NFR Validation

| ID | Metric | Target | Modified By |
|----|--------|--------|-------------|
| NF-01 | System availability | 99.95% SLA (multi-AZ) | Agent |
| NF-02 | Fraud detection response time P99 | Below 500ms | Agent |
| NF-03 | Chatbot response time P95 | Below 3 seconds | Agent |
| NF-04 | Security scan results | Zero critical/high vulnerabilities (OWASP Top 10 + LLM Top 10) | Agent |
| NF-05 | Data residency compliance | All PII processing in ap-southeast-1; zero cross-region transfers | Agent |
| NF-06 | Scalability | Handle 10x projected peak load (1,000 TPS fraud; 500 concurrent chat) | Agent |

### UAT Process

- **Duration**: 4 weeks (Weeks 22–27, with 2-week buffer)
- **Participants**: NovaPay PO, fraud operations team (5 users), customer support agents (10 users), compliance team (3 users), QA specialists
- **Defect Classification**: Critical (blocks go-live, no workaround) / Major (impacts functionality, workaround exists) / Minor (cosmetic, no business impact)
- **Sign-off Procedure**: Written sign-off from NovaPay PO + CTO; defect resolution report; performance test results attached

### Go/No-Go Criteria

| ID | Criterion | Category | Modified By |
|----|----------|----------|-------------|
| GNG-01 | UAT sign-off received from NovaPay PO and CTO | Process | Agent |
| GNG-02 | Zero open Critical defects; 3 or fewer open Major with documented workarounds | Quality | Agent |
| GNG-03 | All model performance thresholds met (MP-01 through MP-09) | Performance | Agent |
| GNG-04 | Security review passed; zero critical/high vulnerabilities | Security | Agent |
| GNG-05 | Runbooks and monitoring dashboards operational | Operations | Agent |
| GNG-06 | Rollback procedure tested and documented | Operations | Agent |
| GNG-07 | Ethics/compliance review completed; EU AI Act conformity assessment for fraud detection | Compliance | Agent |
| GNG-08 | End-user training completed for all 3 user groups | Readiness | Agent |

### Hypercare Exit Criteria

| ID | Criterion | Modified By |
|----|----------|-------------|
| HE-01 | Zero open Critical defects for 14 consecutive days | Agent |
| HE-02 | 2 or fewer open Major defects with active mitigation plans | Agent |
| HE-03 | All model performance thresholds sustained for 14 consecutive days | Agent |
| HE-04 | Knowledge transfer completed per checklist; NovaPay team can operate independently | Agent |
| HE-05 | All documentation delivered: user guides, admin guides, API docs, runbooks, architecture docs | Agent |
| HE-06 | Steady-state support team (3 FTE) transitioned and operational | Agent |

---

## EU AI Act Compliance Integration

| SP Section | Touchpoint | Status | Modified By |
|------------|-----------|--------|-------------|
| Section 2 — Scope | Fraud detection classified HIGH-RISK (automated financial decision-making); chatbot classified LIMITED-RISK (transparency obligation); document processing classified LIMITED-RISK | Addressed | Agent |
| Section 3 — Architecture | 5-rail guardrails documented; HITL for document processing below 95% confidence; human approval for SAR submissions; SHAP/LIME explainability for fraud decisions | Addressed | Agent |
| Section 9 — Assumptions | EU AI Act high-risk obligations effective August 2026; GA-03 tracks stable regulatory timeline; project delivery aligns with compliance deadline | Addressed | Agent |
| Section 11 — Risk Register | R05 (algorithmic bias) and R13 (EU AI Act non-compliance) with specific mitigation strategies and Ethics Lead ownership | Addressed | Agent |
| Section 7 — Staffing | AI Ethics/Governance Lead (0.5 FTE) included from Day 1; onshore role for client-facing compliance activities | Addressed | Agent |
| Section 14 — Acceptance | Bias/fairness testing (SageMaker Clarify) in acceptance criteria; GNG-07 requires conformity assessment completion | Addressed | Agent |
| Section 13 — Governance | Technical Review Board includes Ethics Lead; conformity assessment pathway for high-risk fraud detection system; phase-gate ethics reviews | Addressed | Agent |
