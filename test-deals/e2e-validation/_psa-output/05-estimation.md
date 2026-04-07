# Effort Estimation — NovaPay Financial Services

<!-- Phase: 5 — Estimation -->
<!-- Agent: estimator -->

**Engagement**: NovaPay Financial Services — AI-Powered Financial Services Platform
**Date**: 2026-04-07
**SA**: Solution Architect (PSA Agent)
**Status**: Draft
**Complexity Tier**: Complex (3.29 avg)
**Total Effort**: 1,686 Person-Days

## Quick Reference

| Scope | Duration | Effort Range | Budget Range | This Deal |
|-------|----------|-------------|-------------|-----------|
| Single PoC | 4–8 weeks | 40–200 PD | $20K–$50K | |
| Single MVP | 8–16 weeks | 200–600 PD | $50K–$150K | |
| Single Production | 16–32 weeks | 400–1,200 PD | $100K–$500K | |
| Multi-UC Platform | 6–18 months | 1,200–4,000+ PD | $500K–$2M+ | ✓ |

## Complexity Scoring

| Dimension | Score | Tier | Rationale | Modified By |
|-----------|-------|------|-----------|-------------|
| Data Sources | 3 | Complex | T24 real-time transactions, 5,000+ FAQ/product docs, KYC document corpus (PDF/JPEG/PNG/TIFF), CRM data from Zendesk+Salesforce; ETL required for 3 distinct data pipelines | Agent |
| Model Approach | 3 | Complex | Gradient-boosted ensemble + neural anomaly detector for fraud, Advanced RAG with hybrid search for chatbot, QLoRA multilingual fine-tuning, document AI OCR+classification pipeline | Agent |
| Integration | 3 | Complex | Temenos T24 TAFJ APIs, Zendesk ticket CRUD, Salesforce CRM connector, Okta SSO (OIDC/SAML 2.0) with RBAC, Amazon MSK Kafka, Refinitiv World-Check One API | Agent |
| Compliance | 4 | Very Complex | MAS FEAT principles, SOC 2 Type II, ISO 27001, EU AI Act (fraud detection = HIGH-RISK), PDPA Singapore data residency, SHAP/LIME explainability mandates | Agent |
| Evaluation | 3 | Complex | ML model evaluation (precision/recall/F1), RAG evaluation (DeepEval + RAGAS v0.4), red-teaming, bias testing (SageMaker Clarify), regulatory audit trail validation | Agent |
| User Impact | 4 | Very Complex | Customer-facing chatbot serving 5,000+ end users across 5 languages, fraud detection processing 2M+ daily transactions, KYC automation for compliance team | Agent |
| Autonomy | 3 | Complex | Supervised autonomy with 5-rail guardrails (Bedrock + NeMo); HITL fallback for document processing below 95% confidence; human approval for SAR submissions | Agent |

**Average Score**: 3.29
**Overall Tier**: Complex
**Base Complexity Multiplier**: 3.0×

## Adjustment Multipliers

| Factor | Level | Multiplier | Rationale | Modified By |
|--------|-------|------------|-----------|-------------|
| Data Quality | High | 1.3 | T24 historical transaction data quality unverified (ASM-001); multilingual financial corpus for Bahasa/Thai/Vietnamese requires development (ASM-004) | Agent |
| Integration Complexity | High | 1.3 | 6+ enterprise systems including legacy T24 with version-dependent TAFJ APIs (ASM-002); bidirectional sync with Zendesk and Salesforce | Agent |
| Compliance Requirements | High | 1.3 | Multi-framework regulatory compliance: MAS FEAT + SOC 2 Type II + ISO 27001 + EU AI Act HIGH-RISK classification + PDPA data residency | Agent |
| Team Experience | Nominal | 1.0 | Experienced consulting team with BFSI AI delivery track record; comparable deployments for APAC banking clients | Agent |
| Technology Maturity | Nominal | 1.0 | Primarily proven AWS services (Bedrock, EKS, MSK, SageMaker); Strands Agents production-validated for Singapore region (ASM-007) | Agent |
| Org Readiness | High | 1.3 | NovaPay has mature tech infrastructure but this is their first major AI platform initiative; limited MLOps maturity; no existing vector DB or model serving infrastructure | Agent |

**Adjustment Product**: 2.20
**Composite Multiplier**: 6.59

## Effort Breakdown

| ID | Task Category | Min PD | Max PD | SA Override PD | Phase % | Notes | Modified By |
|----|---------------|--------|--------|----------------|---------|-------|-------------|
| EFF-01 | Discovery & Planning | 55 | 85 | | 5% | Joint discovery across 3 use cases; data landscape assessment; architecture validation with NovaPay IT | Agent |
| EFF-02 | Data Engineering | 280 | 420 | | 22% | 3 pipelines: fraud feature store (Redis), RAG embeddings/chunking (Qdrant + Cohere), OCR/document ingestion (Textract) | Agent |
| EFF-03 | Prompt Engineering | 100 | 150 | | 10% | System prompts for Claude 3.5 Sonnet/Haiku, RAG prompt chains with reranking, guardrail configuration (Bedrock + NeMo) | Agent |
| EFF-04 | Model Dev / Fine-tuning | 140 | 210 | | 13% | Fraud ensemble (XGBoost + PyTorch anomaly detector), QLoRA fine-tuning for Bahasa/Thai/Vietnamese, document classification model | Agent |
| EFF-05 | Agent Orchestration | 100 | 150 | | 10% | Strands Agents: ReAct fraud scoring agent, supervisor-worker support chatbot, sequential document processing pipeline | Agent |
| EFF-06 | Integration & API Dev | 120 | 180 | | 12% | T24 TAFJ adapter, Zendesk/Salesforce bidirectional sync, Okta SSO/RBAC, MSK Kafka event bridge, Refinitiv World-Check | Agent |
| EFF-07 | Testing & Evaluation | 120 | 180 | | 12% | ML eval (fraud precision/recall), RAG eval (DeepEval + RAGAS), red-teaming, bias testing (SageMaker Clarify), UAT across 3 UCs | Agent |
| EFF-08 | Deployment & MLOps | 70 | 105 | | 7% | EKS multi-AZ deployment, CI/CD pipelines (MLflow + SageMaker Registry), Langfuse monitoring, drift detection | Agent |
| EFF-09 | Change Management | 40 | 60 | | 4% | Training programs for fraud ops, support agents, and compliance team; documentation; phased rollout plan | Agent |
| EFF-10 | Project Management | 75 | 110 | | 8% | 9-month engagement: sprint planning, stakeholder reporting, vendor management, risk tracking, governance | Agent |

**Base Effort Total**: 1,100–1,650 PD
**SA Adjusted Total**: 1,405 PD
**Contingency**: 20%
**Contingency PD**: 281 PD
**Grand Total**: 1,686 PD

## WBS

### Phase 1: Discovery & Strategy (5%)

- Business requirements validation and use case prioritization
- Data landscape assessment across T24, document corpus, and FAQ knowledge base
- Technical feasibility analysis for sub-200ms fraud detection latency
- Architecture and technology selection validation with NovaPay IT
- Compliance requirements mapping (MAS FEAT, EU AI Act, SOC 2, PDPA)
- Success criteria and KPI definition per use case
- Estimation refinement and roadmap planning
- Stakeholder sign-off and project charter

### Phase 2: Data Engineering (22%)

- T24 transaction data extraction and feature engineering pipeline
- Fraud detection feature store setup (ElastiCache Redis)
- FAQ and product document chunking strategy design and implementation
- Embedding generation pipeline (Cohere embed-v4 + BGE-M3 for multilingual)
- Vector store setup and optimization (Qdrant on EKS)
- KYC document ingestion pipeline (PDF, JPEG, PNG, TIFF via Amazon Textract)
- Data validation, quality checks, and pipeline automation
- Knowledge base population (5,000+ FAQs, 200+ product docs)

### Phase 3: Prompt Engineering & Model Dev (18%)

- System prompt architecture for Claude 3.5 Sonnet (primary) and Haiku (routing)
- RAG retrieval pipeline with hybrid search (dense + sparse) and Cohere Rerank v3
- Fraud detection ensemble model training (XGBoost + PyTorch anomaly detector)
- QLoRA fine-tuning for Bahasa, Thai, Vietnamese financial domain vocabulary
- Document classification and entity extraction model development
- SHAP/LIME explainability module integration for fraud scoring
- Guardrails configuration: Bedrock Guardrails (content + PII) + NeMo Guardrails (dialog + topic)
- Prompt testing and optimization across 5 languages

### Phase 4: Agent Orchestration (10%)

- Strands Agents framework setup and tool registration
- ReAct fraud scoring agent: threshold evaluation, alert dispatch, explainability
- Supervisor-worker customer support agent: intent routing, KB retrieval, escalation
- Sequential document processing agent: format detection, OCR, extraction, classification, validation
- LiteLLM gateway configuration for model routing and fallback
- Memory management (Redis short-term + DynamoDB long-term)
- HITL escalation flows for low-confidence document extractions

### Phase 5: Integration & Development (12%)

- T24 TAFJ API adapter for real-time transaction streaming
- Zendesk API connector (ticket CRUD, status sync, bidirectional)
- Salesforce CRM connector (customer context, case management)
- Okta OIDC/SAML 2.0 integration with RBAC (5+ role levels)
- API Gateway (OpenAPI 3.0) with rate limiting and versioning
- MCP server implementation for tool interoperability

### Phase 6: Testing & Evaluation (12%)

- Unit and integration testing across all 3 use cases
- Fraud model evaluation: precision, recall, F1, false positive rate target below 3%
- RAG evaluation: retrieval precision, context relevance, answer faithfulness (DeepEval + RAGAS v0.4)
- Red-teaming and adversarial testing for chatbot and guardrails
- Bias and fairness testing (SageMaker Clarify) for fraud detection across demographics
- Performance and load testing: sub-200ms fraud latency, chatbot concurrent users
- Security testing: penetration testing, OWASP top 10, data leakage assessment
- UAT with NovaPay fraud ops, support agents, and compliance team

### Phase 7: Deployment & MLOps (7%)

- EKS multi-AZ deployment in ap-southeast-1 (primary) and ap-northeast-1 (DR)
- CI/CD pipeline setup (MLflow model registry + SageMaker Model Registry)
- Model serving infrastructure with auto-scaling and GPU node pools
- Langfuse observability setup (self-hosted on EKS for data residency)
- Drift detection and alerting configuration
- S3 Object Lock audit log archival and RDS audit table setup
- Rollback procedures and blue-green deployment strategy

### Phase 8: Change Management (5%)

- End-user training: fraud ops team (alert triage), support agents (chatbot handoff), compliance team (SAR review)
- Administrator training: model retraining workflows, guardrail tuning, RBAC management
- Documentation: user guides, admin guides, API documentation, runbooks
- Phased rollout plan: fraud detection (week 1-2), chatbot (week 3-4), document processing (week 5-6)
- Feedback loop setup and adoption tracking dashboards

### Phase 9: Project Management (9%)

- Project planning, sprint setup, and backlog configuration
- Bi-weekly stakeholder reporting and executive steering committee
- Risk management and issue escalation framework
- Vendor management (AWS, Anthropic, Cohere, Refinitiv)
- Governance, change control, and scope management
- Retrospectives and continuous improvement
- Handover to NovaPay operations team

## Estimation Assumptions

| Assumption | Value | Impact if Wrong |
|------------|-------|-----------------|
| Productive hours per day | 6 hours (of 8) | ±25% effort variance |
| Sprint velocity | 70% of planned capacity | ±20% duration variance |
| Model training iterations | 3–5 minimum per model | Each iteration adds 1–3 weeks |
| Contingency buffer | 20% for known unknowns | Under-buffered projects overrun by 40–60% |
| First-of-kind premium | Included in contingency | NovaPay first AI platform adds uncertainty |
| Annual MLOps overhead | 30% of initial deployment cost | ~$250K–$350K annual run rate post go-live |
| Code review overhead | 12% of development effort | Quality gate cost embedded in phase estimates |
| Documentation effort | 6% of total effort | Included in Change Management phase |
| Shared component discount | 20–25% on UC2 and UC3 | Applied to platform infrastructure (vector DB, auth, monitoring, LLM gateway) |
| T24 API availability | TAFJ APIs functional for required transactions | +30–50% integration effort if API gaps found (ASM-002) |
| Multilingual corpus readiness | Fine-tuning data available within 4 weeks | +4–6 weeks if corpus development required (ASM-004) |

## Duration Conversion

**Total Effort**: 1686 PD
**Team Size**: 13
**Focus Factor**: 0.75
**Duration Days**: 173
**Duration Weeks**: 35
**Duration Months**: 9

## Budget Constraint

**Client Budget**: $1,000,000
**Budget Fit**: Green
**Estimated Cost**: $985,000
**Fit Ratio**: 99%
**Notes**: Midpoint of $800K–$1.2M client range; includes labor ($720K), infrastructure ($130K), LLM API ($75K), licenses ($35K), and training ($25K)

## Pricing Models

**Selected Model**: Hybrid

### T&M (Time & Materials)

| Item | Details |
|------|---------|
| Model | T&M with Not-to-Exceed Cap |
| Blended Rate | $500/day |
| Estimated Days | 1,686 PD |
| Estimated Total | $843,000 |
| Cap / Not-to-Exceed | $1,050,000 |
| Rate Card | See staffing plan (06-staffing.md) for role-level rates |
| When to Use | Client wants flexibility; scope may evolve during discovery; suitable if T24 integration complexity is uncertain |

### Fixed Price

| Item | Details |
|------|---------|
| Model | Fixed Price with Milestone Payments |
| Total Fixed Price | $985,000 |
| Payment Milestones | 6 milestones: Discovery (10%), Data Engineering (25%), Model Dev (20%), Integration (20%), Testing/Deployment (15%), Go-Live (10%) |
| Scope Change Mechanism | Change request process with impact assessment; changes beyond 10% scope trigger re-estimation |
| Risk Premium | 15% included in fixed price |
| When to Use | Client wants budget certainty; recommended only after discovery phase validates scope assumptions |

### Outcome-Based

| Item | Details |
|------|---------|
| Model | Outcome-Based with Performance Bonus |
| Base Fee | $750,000 |
| Performance Bonus | $150,000 triggered at target KPIs |
| Success Metrics | Fraud FPR below 3%, chatbot deflection above 70%, KYC extraction accuracy above 99% |
| Measurement Period | 6 months post go-live |
| Measurement Method | Production metrics dashboards (Langfuse + SageMaker Clarify) |
| When to Use | Client values measurable outcomes; requires clear KPI baseline and measurement infrastructure |

### Hybrid (Recommended)

| Item | Details |
|------|---------|
| Model | Hybrid: Fixed Discovery + T&M Delivery + Outcome Bonus |
| Fixed Component | $120,000 (Discovery and Strategy phase — de-risks scope) |
| T&M Component | $750,000 estimated (Development phases at blended $500/day) |
| Outcome Component | $115,000 (Performance bonus at fraud FPR below 3% and chatbot deflection above 70%) |
| Total Estimated Range | $870,000–$1,050,000 |
| When to Use | Balanced risk sharing; fixed discovery de-risks scope; T&M provides flexibility; outcome bonus aligns incentives |
