# Component Mapping — NovaPay Financial Services

<!-- Phase: 3 — Solution Mapping -->
<!-- Agent: solution-mapper -->

## Requirements-to-Components Mapping

| ID | Req Cluster | Use Case | AI Pattern | Framework | Key Components | Architecture Layer | Shared? | Rationale | Modified By |
|----|-------------|----------|-----------|-----------|---------------|-------------------|---------|-----------|-------------|
| CM-01 | REQ-001, REQ-002, REQ-014 | Fraud Detection | Single Agent + Tools | Strands Agents | Real-time ML inference pipeline, feature store (Redis), gradient-boosted ensemble + neural anomaly detector, streaming fraud engine | Model, Infrastructure | N | Sub-200ms latency requires optimized model serving with GPU inference and in-memory feature store; single agent orchestrates scoring, threshold evaluation, and alert dispatch — multi-agent overhead not justified for synchronous scoring path | Agent |
| CM-02 | REQ-003 | Fraud Detection | Prompt Engineering | N/A | SHAP/LIME explainability module, feature attribution logger, structured explanation formatter | Application, Security | N | Explainability is a post-inference enrichment step — no RAG or agent needed; SHAP/LIME runs on existing model output to produce feature attribution scores for regulatory audit | Agent |
| CM-03 | REQ-016 | Fraud Detection | Prompt Engineering | N/A | Kafka alert producer, notification routing engine (PagerDuty, email, SMS), fraud ops dashboard | Application, Infrastructure | N | Event-driven alerting is a standard pub/sub pattern; no AI pattern needed beyond threshold-based detection triggers from CM-01 | Agent |
| CM-04 | REQ-004, REQ-012 | Customer Support | Hybrid (RAG + Agents) | Strands Agents | Advanced RAG pipeline (hybrid search + reranking), vector DB (5,000+ FAQs + 200+ product docs), intent classifier, conversation manager, auto-escalation engine | Orchestration, Data | N | 70% Tier-1 deflection requires knowledge-grounded conversational AI; agent decides when to retrieve, which KB namespace to query, and when to escalate — Agentic RAG pattern | Agent |
| CM-05 | REQ-005 | Customer Support | Fine-Tuning | N/A | Multilingual embedding model (BGE-M3), language-specific fine-tuning adapters (QLoRA) for Bahasa/Thai/Vietnamese financial terminology | Model, Data | N | EN/ZH well-supported by base models; Bahasa/Thai/Vietnamese financial domain vocabulary requires fine-tuning to achieve acceptable retrieval accuracy — RAG alone hits a ceiling on domain-specific APAC language terms | Agent |
| CM-06 | REQ-006 | Customer Support | Prompt Engineering | N/A | Cross-lingual sentiment classifier, escalation threshold engine, priority routing module | Application | N | Sentiment analysis is standard NLP classification; configurable thresholds trigger escalation to human agents — no complex AI pattern needed | Agent |
| CM-07 | REQ-007, REQ-008, REQ-009 | Document Processing | Single Agent + Tools | Strands Agents | Document AI pipeline (OCR + entity extraction + classification), multi-format ingestion (PDF/JPEG/PNG/TIFF), HITL fallback queue for low-confidence extractions | Orchestration, Data | N | KYC document processing requires multi-step workflow: format detection → OCR → entity extraction → classification → validation; single agent with tools handles the sequential pipeline with HITL for <95% confidence | Agent |
| CM-08 | REQ-010 | Document Processing | Prompt Engineering | N/A | Refinitiv World-Check One API connector, entity matching engine, sanctions screening workflow | Application | N | Standard REST API integration; extracted entity data from CM-07 is matched against World-Check — no AI pattern needed for the integration layer itself | Agent |
| CM-09 | REQ-011 | Document Processing | RAG | Strands Agents | LLM-based SAR generator, regulatory template library, compliance review workflow, SAR audit trail | Orchestration, Application | N | SAR drafting benefits from RAG over compliance regulation knowledge base + structured template generation; LLM generates narrative sections grounded in regulatory requirements and case evidence | Agent |
| CM-10 | REQ-018 | Integration | Prompt Engineering | N/A | T24 TAFJ API adapter, Kafka event bridge for real-time transaction streaming, T24 data transformer | Infrastructure, Data | N | Temenos T24 integration is API/event-driven — no AI pattern; complexity lies in T24 API variability across versions, not in AI pattern selection | Agent |
| CM-11 | REQ-019, REQ-025 | Platform | Prompt Engineering | N/A | Okta OIDC/SAML 2.0 connector, RBAC engine (5+ roles), Okta group sync | Security | Y | Identity and access management is shared across all three use cases; single Okta integration serves fraud ops, support agents, and compliance reviewers | Agent |
| CM-12 | REQ-022, REQ-023 | Platform | Prompt Engineering | N/A | API Gateway (OpenAPI 3.0), Amazon MSK Kafka integration, rate limiting, API versioning | Infrastructure, Application | Y | API gateway and event streaming are foundational platform components shared across all use cases | Agent |
| CM-13 | REQ-026, REQ-027 | Platform | Prompt Engineering | N/A | AWS Bedrock (Anthropic Claude) enterprise deployment, zero-data-retention configuration, private model endpoints | Model | Y | Enterprise LLM platform is shared across chatbot (CM-04), SAR drafting (CM-09), and explainability formatting; single Bedrock deployment with data privacy guarantees | Agent |
| CM-14 | REQ-017, REQ-032 | Compliance | Prompt Engineering | N/A | Immutable audit log service, decision capture with model version tracking, tamper-proof storage, MAS inspection query interface | Security, Data | Y | Audit trail is a shared compliance component across fraud detection decisions, document processing decisions, and chatbot escalation decisions | Agent |
| CM-15 | REQ-020, REQ-021, REQ-031 | Infrastructure | Prompt Engineering | N/A | AWS ap-southeast-1 deployment, data classification engine, geo-fencing policy enforcement, DLP controls | Infrastructure, Security | Y | Cloud infrastructure and data residency controls are foundational; shared across all use cases with Singapore PII residency enforcement | Agent |
| CM-16 | REQ-028, REQ-029, REQ-035 | MLOps | Prompt Engineering | N/A | MLflow model registry, SageMaker Model Registry, CI/CD pipeline for model deployment, SageMaker Clarify bias monitoring, fairness dashboard | Security, Infrastructure | Y | MLOps infrastructure (model versioning, bias monitoring, CI/CD) is shared across fraud detection and document AI models | Agent |
| CM-17 | REQ-030, REQ-033 | Compliance | Prompt Engineering | N/A | SOC 2 Type II compliance controls, ISO 27001 ISMS, EU AI Act risk classification framework, conformity assessment documentation | Security | Y | Security certifications and regulatory compliance framework are organization-wide; shared across all use cases | Agent |
| CM-18 | REQ-024, REQ-034 | Customer Support | Prompt Engineering | N/A | Zendesk API connector (ticket CRUD, status sync), Salesforce CRM connector (customer context, case management), bidirectional sync engine | Application | N | Standard CRM/helpdesk integration using pre-built API connectors; serves customer support chatbot use case | Agent |

## Shared Component Identification

| ID | Component | Used By (Use Cases) | Discount Eligible | Est. Savings | Modified By |
|----|-----------|--------------------|--------------------|-------------|-------------|
| SC-01 | LLM Platform (AWS Bedrock / Claude) | Fraud Detection, Customer Support, Document Processing | Y | 25% | Agent |
| SC-02 | API Gateway + Event Streaming (MSK) | Fraud Detection, Customer Support, Document Processing | Y | 25% | Agent |
| SC-03 | Identity & Access (Okta SSO + RBAC) | Fraud Detection, Customer Support, Document Processing | Y | 20% | Agent |
| SC-04 | Immutable Audit Log Service | Fraud Detection, Customer Support, Document Processing | Y | 25% | Agent |
| SC-05 | AWS Infrastructure (Singapore region + DR) | Fraud Detection, Customer Support, Document Processing | Y | 30% | Agent |
| SC-06 | MLOps Pipeline (MLflow + SageMaker) | Fraud Detection, Document Processing | Y | 20% | Agent |
| SC-07 | Compliance Framework (SOC 2 + EU AI Act) | Fraud Detection, Customer Support, Document Processing | Y | 20% | Agent |
| SC-08 | Vector Database | Customer Support, Document Processing | Y | 25% | Agent |

**Rule**: Apply 15–30% shared component discount on subsequent use cases sharing infrastructure (vector DB, auth, monitoring).

**Shared component strategy**: Fraud Detection bears full platform buildout cost as the highest-priority use case. Customer Support (2nd use case) receives 20–25% discount on shared infrastructure. Document Processing (3rd use case) receives 25–30% discount. Total estimated savings: ~$150K–$200K across Phase 1 through component reuse.

## Technology Constraints Acknowledged

| Constraint | Source | Impact on Selection |
|------------|--------|-------------------|
| AWS cloud mandate | Client — existing AWS infrastructure | Framework selection → Strands Agents (AWS-native); LLM → AWS Bedrock; compute → SageMaker/EC2; vector DB → OpenSearch or Qdrant on EKS |
| Singapore data residency for all PII | Regulatory — PDPA + client requirement | All services deployed in ap-southeast-1; LLM inference via Bedrock in Singapore region; no cross-region data transfer for PII |
| Temenos T24 core banking integration | Client — existing core banking system | T24 TAFJ API integration required; Kafka event bridge for real-time transaction feeds; T24 version discovery critical |
| SOC 2 Type II + ISO 27001 | Regulatory — client requirement | All platform components must support audit controls; subprocessors must be SOC 2 compliant |
| No customer data for LLM training | Client — data privacy requirement | Zero-data-retention LLM provider (Bedrock/Claude enterprise); fine-tuning only on anonymized/synthetic data |
| EU AI Act compliance | Regulatory — EU customers | Fraud detection classified HIGH-RISK; conformity assessment required; explainability and human oversight mandatory |
| Existing Kafka infrastructure | Client — NovaPay already uses Kafka | Leverage Amazon MSK or existing cluster for event streaming; avoid introducing competing messaging systems |
| Okta SSO | Client — existing identity provider | OIDC/SAML 2.0 integration; RBAC via Okta group sync |
| Zendesk + Salesforce CRM | Client — existing support/CRM stack | Pre-built API connectors; bidirectional sync for ticket lifecycle |
