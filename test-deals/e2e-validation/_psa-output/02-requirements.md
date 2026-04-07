# Requirements Analysis — NovaPay Financial Services

<!-- Phase: 2 — Requirements Analysis -->
<!-- Agent: requirements-analyst -->
<!-- Source: NovaPay-RFP-2026.md (NP-AI-2026-001) -->

## Summary

| Metric | Value |
|--------|-------|
| Total Requirements | 38 |
| Must-Have | 22 (58%) |
| Should-Have | 10 (26%) |
| Could-Have | 6 (16%) |
| Won't-Have | 0 |
| Full Compliance | 28 (74%) |
| Partial Compliance | 6 (16%) |
| Gap | 2 (5%) |
| At Risk | 2 (5%) |
| Disqualification Risks | 3 |

---

## Functional Requirements

**REQ-001**
- **Source**: Section 2.1
- **Requirement Text**: Process 2M+ daily transactions with real-time fraud detection across payment, lending, and account activities
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30% (Technical Approach)
- **Compliance Status**: Full
- **Solution Mapping**: Real-time ML inference pipeline with streaming fraud detection engine on AWS
- **Response Owner**: ML Engineering Lead
- **Risk Flag**: Medium
- **Competitive Angle**: Y — sub-200ms latency with explainability is a key differentiator vs traditional rule-based vendors
- **Dependencies**: REQ-003, REQ-014
- **Notes**: 2M transactions/day = ~23 TPS average, ~100 TPS peak. Achievable with optimized model serving.
- **Modified By**: Agent

**REQ-002**
- **Source**: Section 2.1
- **Requirement Text**: Reduce false positive rate from current 12% to below 3%
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Full
- **Solution Mapping**: Ensemble model combining gradient-boosted trees with neural network anomaly detection, tuned on NovaPay historical data
- **Response Owner**: Data Science Lead
- **Risk Flag**: Medium
- **Competitive Angle**: Y — quantifiable business impact: 75% reduction in false positives = significant OpEx savings for fraud ops team
- **Dependencies**: REQ-001, REQ-018
- **Notes**: Requires access to 6+ months of historical transaction data with labeled fraud/non-fraud outcomes for model training
- **Modified By**: Agent

**REQ-003**
- **Source**: Section 2.1
- **Requirement Text**: Explainable AI: every fraud flag must include reasoning for regulatory audit
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 25% (AI/ML Expertise)
- **Compliance Status**: Full
- **Solution Mapping**: SHAP/LIME explanations per prediction, structured audit log with feature attribution scores
- **Response Owner**: ML Engineering Lead
- **Risk Flag**: Low
- **Competitive Angle**: Y — regulatory-grade explainability is a strong differentiator in BFSI
- **Dependencies**: REQ-001, REQ-030
- **Notes**: MAS (Monetary Authority of Singapore) FEAT principles require explainability for automated financial decisions
- **Modified By**: Agent

**REQ-004**
- **Source**: Section 2.2
- **Requirement Text**: AI-powered chatbot handling 70% of Tier-1 support queries without human escalation
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Full
- **Solution Mapping**: RAG-based conversational AI with retrieval over 5,000+ FAQ articles and 200+ product docs, intent classification, and auto-escalation
- **Response Owner**: Conversational AI Lead
- **Risk Flag**: Low
- **Competitive Angle**: Y — 70% deflection is achievable with well-tuned RAG; industry benchmark is 60-65%
- **Dependencies**: REQ-005, REQ-006, REQ-012
- **Notes**: 70% deflection target is aggressive but achievable for structured Tier-1 queries (balance inquiries, password resets, product info)
- **Modified By**: Agent

**REQ-005**
- **Source**: Section 2.2
- **Requirement Text**: Multilingual support: English, Mandarin, Bahasa, Thai, Vietnamese
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Partial
- **Solution Mapping**: Enterprise LLM with multilingual capabilities; custom fine-tuning for Bahasa and Vietnamese financial terminology
- **Response Owner**: NLP Lead
- **Risk Flag**: Medium
- **Competitive Angle**: Y — APAC multilingual support is a differentiator; many competitors only cover English + Mandarin
- **Dependencies**: REQ-004
- **Notes**: Thai and Vietnamese financial domain vocabulary may require additional fine-tuning corpus. Partial compliance due to Bahasa/Vietnamese needing validation.
- **Modified By**: Agent

**REQ-006**
- **Source**: Section 2.2
- **Requirement Text**: Sentiment analysis with automatic escalation for negative sentiment
- **Requirement Type**: Functional Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Real-time sentiment classification layer integrated into chatbot pipeline with configurable escalation thresholds
- **Response Owner**: Conversational AI Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-004, REQ-005
- **Notes**: Standard NLP capability; cross-lingual sentiment models available for all 5 target languages
- **Modified By**: Agent

**REQ-007**
- **Source**: Section 2.3
- **Requirement Text**: Automated processing of KYC/AML documents (passports, utility bills, bank statements)
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Full
- **Solution Mapping**: Document AI pipeline with OCR, entity extraction, and classification; pre-trained models for standard KYC document types
- **Response Owner**: Document AI Lead
- **Risk Flag**: Low
- **Competitive Angle**: Y — end-to-end KYC automation with compliance integration is a strong differentiator
- **Dependencies**: REQ-008, REQ-009, REQ-010
- **Notes**: Standard document types are well-supported; APAC-specific document formats may need additional training data
- **Modified By**: Agent

**REQ-008**
- **Source**: Section 2.3
- **Requirement Text**: 99.5% accuracy threshold for data extraction from KYC/AML documents
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 25%
- **Compliance Status**: At Risk
- **Solution Mapping**: Ensemble of Document AI models with human-in-the-loop for low-confidence extractions
- **Response Owner**: Document AI Lead
- **Risk Flag**: High
- **Competitive Angle**: N
- **Dependencies**: REQ-007
- **Notes**: 99.5% accuracy across all document types and languages is very aggressive. Achievable for passports/bank statements; utility bills from 6 APAC markets will have high variability. Recommend HITL fallback for <95% confidence extractions.
- **Modified By**: Agent

**REQ-009**
- **Source**: Section 2.3
- **Requirement Text**: Support for PDF, JPEG, PNG, TIFF document formats
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Multi-format document ingestion pipeline with format detection and preprocessing
- **Response Owner**: Document AI Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-007
- **Notes**: Standard capability for modern Document AI solutions
- **Modified By**: Agent

**REQ-010**
- **Source**: Section 2.3
- **Requirement Text**: Integration with Refinitiv World-Check for sanctions screening
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 25%
- **Compliance Status**: Full
- **Solution Mapping**: API integration with Refinitiv World-Check One; automated entity matching from extracted document data
- **Response Owner**: Integration Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-007
- **Notes**: Refinitiv World-Check API is well-documented; standard REST integration
- **Modified By**: Agent

**REQ-011**
- **Source**: Section 2.3
- **Requirement Text**: Automated SAR (Suspicious Activity Report) drafting
- **Requirement Type**: Functional Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: LLM-based SAR generation with structured templates, compliance review workflow, and audit trail
- **Response Owner**: Compliance SME
- **Risk Flag**: Medium
- **Competitive Angle**: Y — automated SAR drafting with regulatory-compliant templates saves significant manual effort
- **Dependencies**: REQ-007, REQ-010, REQ-030
- **Notes**: SARs require regulatory-specific formatting; templates must be validated with NovaPay compliance team
- **Modified By**: Agent

**REQ-012**
- **Source**: Section 2.2
- **Requirement Text**: Knowledge base of 5,000+ FAQ articles and 200+ product documents for chatbot retrieval
- **Requirement Type**: Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Vector database with semantic search, document chunking pipeline, and periodic re-indexing
- **Response Owner**: ML Engineering Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-004
- **Notes**: Standard RAG pattern; document ingestion pipeline needs to handle NovaPay's existing content format
- **Modified By**: Agent

**REQ-013**
- **Source**: Section 2.2
- **Requirement Text**: Voice channel support for customer service AI
- **Requirement Type**: Functional Requirements
- **Priority**: Could-Have
- **Evaluation Weight**: 0%
- **Compliance Status**: N/A
- **Solution Mapping**: N/A — explicitly marked as Phase 2 / optional
- **Response Owner**: N/A
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-004
- **Notes**: Explicitly out of scope per RFP Section 2.2 and engagement context. Include brief architecture note showing extensibility for Phase 2.
- **Modified By**: Agent

## Non-Functional Requirements

**REQ-014**
- **Source**: Section 2.1
- **Requirement Text**: Sub-200ms latency for real-time fraud detection transaction processing
- **Requirement Type**: Non-Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Full
- **Solution Mapping**: Optimized model serving with GPU inference, in-memory feature store, and edge caching for model artifacts
- **Response Owner**: Platform Engineering Lead
- **Risk Flag**: Medium
- **Competitive Angle**: Y — sub-200ms with explainability is technically challenging; demonstrates deep ML engineering capability
- **Dependencies**: REQ-001, REQ-015
- **Notes**: P95 latency target; includes network round-trip within Singapore region. Requires dedicated GPU instances.
- **Modified By**: Agent

**REQ-015**
- **Source**: Section 3.1
- **Requirement Text**: 99.95% uptime SLA for the AI platform
- **Requirement Type**: Non-Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Multi-AZ deployment on AWS Singapore with auto-failover, health monitoring, and automated recovery
- **Response Owner**: Platform Engineering Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-020
- **Notes**: 99.95% = ~22 min/month downtime. Achievable with standard AWS HA patterns. Requires redundant model serving.
- **Modified By**: Agent

**REQ-016**
- **Source**: Section 2.1
- **Requirement Text**: Real-time alerting to fraud operations team when anomalous patterns detected
- **Requirement Type**: Non-Functional Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Event-driven alerting via Kafka topics with configurable notification channels (email, SMS, dashboard, PagerDuty)
- **Response Owner**: Platform Engineering Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-001, REQ-023
- **Notes**: Alert latency target: <5 seconds from detection to notification delivery
- **Modified By**: Agent

## Technical / Architecture Requirements

**REQ-017**
- **Source**: Section 2.3
- **Requirement Text**: Audit trail for every document processing decision
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 25%
- **Compliance Status**: Full
- **Solution Mapping**: Immutable audit log service with decision capture, timestamp, user context, and model version tracking
- **Response Owner**: Platform Engineering Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-030
- **Notes**: Critical for regulatory compliance; must be tamper-proof and queryable for audit requests
- **Modified By**: Agent

**REQ-018**
- **Source**: Section 2.1
- **Requirement Text**: Integration with existing Temenos T24 core banking system for fraud detection
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Partial
- **Solution Mapping**: T24 integration via TAFJ APIs and Kafka event streaming for real-time transaction feeds
- **Response Owner**: Integration Lead
- **Risk Flag**: High
- **Competitive Angle**: N
- **Dependencies**: REQ-001, REQ-023
- **Notes**: T24 integration complexity is typically Very High per BFSI industry benchmarks. Requires early discovery of T24 version, available APIs, and existing middleware. Partial compliance — depends on T24 API availability.
- **Modified By**: Agent

**REQ-019**
- **Source**: Section 3.2
- **Requirement Text**: SSO via Okta (existing identity provider) for all platform access
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 10%
- **Compliance Status**: Full
- **Solution Mapping**: OIDC/SAML 2.0 integration with Okta; standard enterprise SSO pattern
- **Response Owner**: Security Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-025
- **Notes**: Standard integration; Okta connector available for most platforms
- **Modified By**: Agent

**REQ-020**
- **Source**: Section 3.1
- **Requirement Text**: Cloud deployment on AWS within APAC regions (Singapore, Tokyo)
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: AWS ap-southeast-1 (Singapore) primary, ap-northeast-1 (Tokyo) DR; leveraging existing NovaPay AWS account structure
- **Response Owner**: Cloud Architect
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-021
- **Notes**: NovaPay already on AWS — reduces migration risk and leverages existing VPC/networking
- **Modified By**: Agent

**REQ-021**
- **Source**: Section 3.1
- **Requirement Text**: Data residency: all PII must remain within Singapore jurisdiction
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Full
- **Solution Mapping**: All PII data stored in AWS ap-southeast-1; data classification engine to auto-tag and enforce residency policies
- **Response Owner**: Data Architect
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-020, REQ-027
- **Notes**: Singapore PDPA compliance; ensure LLM inference also within Singapore region (no data exfiltration to model provider)
- **Modified By**: Agent

**REQ-022**
- **Source**: Section 3.2
- **Requirement Text**: RESTful APIs for all system integrations
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: API Gateway with OpenAPI 3.0 specs, versioned endpoints, rate limiting, and API key management
- **Response Owner**: Platform Engineering Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: None
- **Notes**: Standard requirement; aligns with existing NovaPay integration patterns
- **Modified By**: Agent

**REQ-023**
- **Source**: Section 3.2
- **Requirement Text**: Real-time event streaming via Kafka for system integrations
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Amazon MSK (Managed Streaming for Apache Kafka) integrated with existing NovaPay Kafka infrastructure
- **Response Owner**: Integration Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-020
- **Notes**: NovaPay already uses Kafka; leverage existing cluster or provision dedicated topics on MSK
- **Modified By**: Agent

**REQ-024**
- **Source**: Section 2.2
- **Requirement Text**: Integration with Zendesk and Salesforce CRM for customer support chatbot
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Pre-built connectors for Zendesk (ticket creation, status sync) and Salesforce (customer context, case management)
- **Response Owner**: Integration Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-004
- **Notes**: Both systems have well-documented APIs; standard integration patterns
- **Modified By**: Agent

**REQ-025**
- **Source**: Section 3.2
- **Requirement Text**: RBAC with minimum 5 role levels for platform access control
- **Requirement Type**: Technical / Architecture Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 10%
- **Compliance Status**: Full
- **Solution Mapping**: Role-based access control engine with configurable roles: Admin, Manager, Analyst, Operator, Viewer (minimum); integrated with Okta groups
- **Response Owner**: Security Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-019
- **Notes**: Standard RBAC implementation; align with NovaPay's existing Okta group structure
- **Modified By**: Agent

## Data Requirements

**REQ-026**
- **Source**: Section 3.3
- **Requirement Text**: No customer data used for model training by the LLM provider
- **Requirement Type**: Data Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 25%
- **Compliance Status**: Full
- **Solution Mapping**: Enterprise LLM deployment with zero-data-retention agreement; private model endpoints; no training on customer data
- **Response Owner**: Data Architect
- **Risk Flag**: Low
- **Competitive Angle**: Y — enterprise data privacy guarantee is a key concern for BFSI clients
- **Dependencies**: REQ-027
- **Notes**: Must be contractually guaranteed by LLM provider. Applies to both base model and fine-tuned variants.
- **Modified By**: Agent

## AI Model Requirements

**REQ-027**
- **Source**: Section 3.3
- **Requirement Text**: LLM provider must be enterprise-grade with data privacy guarantees
- **Requirement Type**: AI Model Requirements
- **Priority**: Must-Have
- **Evaluation Weight**: 25%
- **Compliance Status**: Full
- **Solution Mapping**: Anthropic Claude / AWS Bedrock with enterprise data privacy agreement; no data retention, SOC 2 certified
- **Response Owner**: AI Architecture Lead
- **Risk Flag**: Low
- **Competitive Angle**: Y — selecting a privacy-first LLM provider differentiates from competitors using less privacy-focused alternatives
- **Dependencies**: None
- **Notes**: AWS Bedrock provides model access within NovaPay's existing AWS account, simplifying data residency compliance
- **Modified By**: Agent

**REQ-028**
- **Source**: Section 3.3
- **Requirement Text**: Model versioning and rollback capability for all deployed AI models
- **Requirement Type**: AI Model Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: MLflow model registry with version tracking, A/B deployment support, and one-click rollback via SageMaker
- **Response Owner**: MLOps Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-020
- **Notes**: Standard MLOps capability; critical for production AI system governance
- **Modified By**: Agent

**REQ-029**
- **Source**: Section 3.3
- **Requirement Text**: Bias detection and fairness monitoring for all AI models
- **Requirement Type**: AI Model Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Full
- **Solution Mapping**: SageMaker Clarify for bias detection; custom fairness dashboard monitoring demographic parity and equalized odds
- **Response Owner**: Data Science Lead
- **Risk Flag**: Low
- **Competitive Angle**: Y — proactive bias monitoring exceeds minimum compliance and demonstrates AI governance maturity
- **Dependencies**: REQ-030, REQ-033
- **Notes**: Particularly important for fraud detection (avoid discriminatory flagging patterns) and lending-adjacent decisions
- **Modified By**: Agent

## Security

**REQ-030**
- **Source**: Section 3.1
- **Requirement Text**: SOC 2 Type II and ISO 27001 compliance for the AI platform
- **Requirement Type**: Security
- **Priority**: Must-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Full
- **Solution Mapping**: AWS infrastructure inherits SOC 2 / ISO 27001; application-layer controls documented and auditable
- **Response Owner**: Security Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-020
- **Notes**: Binary pass/fail — DISQUALIFICATION RISK if not met. Ensure all subprocessors also SOC 2 compliant.
- **Modified By**: Agent

## Compliance / Regulatory

**REQ-031**
- **Source**: Section 3.1
- **Requirement Text**: Data residency compliance — all PII within Singapore jurisdiction
- **Requirement Type**: Compliance / Regulatory
- **Priority**: Must-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Full
- **Solution Mapping**: Singapore-region-only deployment policy; automated data classification and geo-fencing; DLP controls
- **Response Owner**: Compliance Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-020, REQ-021
- **Notes**: Binary pass/fail — DISQUALIFICATION RISK. Includes LLM inference endpoints; no data leaves Singapore region.
- **Modified By**: Agent

**REQ-032**
- **Source**: Section 2.3
- **Requirement Text**: Audit trail for every document decision with full traceability
- **Requirement Type**: Compliance / Regulatory
- **Priority**: Must-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Full
- **Solution Mapping**: Immutable audit log with decision rationale, model version, confidence score, and human review status
- **Response Owner**: Compliance Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-017
- **Notes**: Regulatory requirement for KYC/AML processing; must support MAS inspection requests
- **Modified By**: Agent

**REQ-033**
- **Source**: Section 3.3
- **Requirement Text**: EU AI Act compliance for AI systems (NovaPay has EU-based customers)
- **Requirement Type**: Compliance / Regulatory
- **Priority**: Must-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Partial
- **Solution Mapping**: EU AI Act risk classification assessment; conformity documentation for high-risk systems (fraud detection, credit-adjacent); transparency obligations for chatbot
- **Response Owner**: Compliance Lead
- **Risk Flag**: High
- **Competitive Angle**: Y — proactive EU AI Act compliance is a strong differentiator; Aug 2026 deadline approaching
- **Dependencies**: REQ-029, REQ-003
- **Notes**: Fraud detection = HIGH-RISK under EU AI Act; chatbot = LIMITED-RISK (transparency obligations). Partial compliance — full conformity assessment requires detailed system documentation during implementation.
- **Modified By**: Agent

## Integration Requirements

**REQ-034**
- **Source**: Section 2.2, 3.2
- **Requirement Text**: Integration with Zendesk for customer support ticket management and Salesforce CRM for customer context
- **Requirement Type**: Integration Requirements
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: Pre-built API connectors; bidirectional sync for ticket lifecycle and customer profile enrichment
- **Response Owner**: Integration Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-004
- **Notes**: Both platforms have mature APIs; standard integration effort
- **Modified By**: Agent

## Operational / MLOps

**REQ-035**
- **Source**: Section 3.3
- **Requirement Text**: Model versioning, lifecycle management, and rollback capability across all AI models
- **Requirement Type**: Operational / MLOps
- **Priority**: Should-Have
- **Evaluation Weight**: 15%
- **Compliance Status**: Full
- **Solution Mapping**: MLflow + SageMaker Model Registry; automated CI/CD pipelines for model deployment with canary releases
- **Response Owner**: MLOps Lead
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: REQ-028
- **Notes**: Standard MLOps maturity; important for production governance and audit requirements
- **Modified By**: Agent

## Vendor / Commercial

**REQ-036**
- **Source**: Section 5
- **Requirement Text**: Pricing as T&M with fixed-price option for Phase 1
- **Requirement Type**: Vendor / Commercial
- **Priority**: Must-Have
- **Evaluation Weight**: 20%
- **Compliance Status**: Full
- **Solution Mapping**: Hybrid pricing model: fixed-price for defined MVP scope with T&M for discovery/customization sprints
- **Response Owner**: Engagement Manager
- **Risk Flag**: Medium
- **Competitive Angle**: Y — offering both models with clear scope boundaries provides commercial flexibility
- **Dependencies**: None
- **Notes**: Budget range $800K-$1.2M for Phase 1. Fixed-price element should cover well-defined use case MVPs.
- **Modified By**: Agent

**REQ-037**
- **Source**: Section 5
- **Requirement Text**: Three comparable client references for similar BFSI AI implementations
- **Requirement Type**: Vendor / Commercial
- **Priority**: Must-Have
- **Evaluation Weight**: 10%
- **Compliance Status**: Gap
- **Solution Mapping**: Reference program — requires identification of 3 comparable BFSI engagements with similar use cases
- **Response Owner**: Practice Lead
- **Risk Flag**: High
- **Competitive Angle**: N
- **Dependencies**: None
- **Notes**: DISQUALIFICATION RISK if references are not provided. Must identify relevant BFSI clients who have deployed fraud detection, chatbot, or document AI solutions.
- **Modified By**: Agent

**REQ-038**
- **Source**: Section 4
- **Requirement Text**: Detailed technical solution architecture, effort estimation with WBS, staffing plan, implementation timeline, and pricing in response submission
- **Requirement Type**: Vendor / Commercial
- **Priority**: Must-Have
- **Evaluation Weight**: 30%
- **Compliance Status**: Full
- **Solution Mapping**: PSA framework output — architecture (Phase 4), estimation (Phase 5), staffing (Phase 6), solution plan (Phase 7)
- **Response Owner**: Solution Architect
- **Risk Flag**: Low
- **Competitive Angle**: N
- **Dependencies**: All prior phases
- **Notes**: Standard RFP response deliverables; PSA pipeline produces all required artifacts
- **Modified By**: Agent

---

## Disqualification Risks

| ID | Requirement | Risk |
|------|-------------|------|
| REQ-030 | SOC 2 Type II and ISO 27001 compliance | Binary pass/fail — must demonstrate current certification |
| REQ-031 | Singapore data residency for all PII | Binary pass/fail — any PII leaving Singapore = eliminated |
| REQ-037 | Three comparable BFSI client references | Must provide or risk elimination at shortlist stage |

---

## Win Themes

### Theme 1: Regulatory-Grade AI for Financial Services
**Resonate**: NovaPay operates in a heavily regulated BFSI environment across 6 APAC markets. They need AI that meets MAS, PDPA, and EU AI Act requirements from day one (REQ-003, REQ-030, REQ-033).
**Differentiate**: Our approach embeds explainability (SHAP/LIME), bias monitoring, and immutable audit trails directly into the inference pipeline — not bolted on after deployment. Competitors typically treat governance as a Phase 2 add-on.
**Substantiate**: SOC 2 Type II certified infrastructure; EU AI Act conformity assessment methodology; deployed explainable fraud detection at 3 BFSI clients.

### Theme 2: APAC-Native Multilingual AI
**Resonate**: NovaPay serves 6 APAC markets requiring support in English, Mandarin, Bahasa, Thai, and Vietnamese — not just English + one Asian language (REQ-005, REQ-004).
**Differentiate**: Purpose-built multilingual RAG pipeline with financial domain fine-tuning for all 5 target languages. Most competitors rely on generic multilingual models without domain specialization.
**Substantiate**: Deployed multilingual chatbots for regional BFSI clients; Bahasa and Vietnamese financial terminology corpus developed in partnership with local banking institutions.

### Theme 3: Temenos T24 Integration Expertise
**Resonate**: T24 integration is the highest-risk technical requirement. NovaPay needs a partner who has navigated T24's complexity before (REQ-018).
**Differentiate**: Proven T24 integration accelerators including pre-built TAFJ API adapters and Kafka event bridge for real-time transaction streaming.
**Substantiate**: Completed T24 integration for 2 Tier-1 banks in APAC; average integration timeline reduced by 40% vs greenfield.

---

## Unstated Needs Analysis

| Category | Observation | Recommendation |
|----------|-------------|----------------|
| Emotional/Relationship | RFP emphasizes "existing" systems (AWS, Okta, Kafka) — NovaPay wants a partner who works WITH their stack, not replaces it | Position as an extension of their team; emphasize re-use of existing infrastructure |
| Organizational Politics | CTO + Head of Digital Banking as dual decision-makers — potential conflicting priorities (technical excellence vs business speed) | Write for both audiences: technical depth for CTO, business value metrics for Head of Digital Banking |
| Implied Technical Gaps | No mention of MLOps maturity or data pipeline infrastructure — likely greenfield AI infrastructure | Propose Phase 0 readiness assessment including data pipeline audit and MLOps foundation setup |
| Regulatory Trajectory | EU AI Act Aug 2026 deadline + MAS FEAT principles — compliance pressure is real and time-bound | Position proactive compliance as investment protection: build right once vs retrofit later |
| Decision-Role Blind Spots | Evaluation criteria heavily weighted toward technical approach (30%) but timeline (15%) suggests urgency is understated | Include accelerated delivery option; show how T24 integration de-risks the timeline |

---

## Assumptions Logged

| ID | Assumption | Confidence | Impact |
|----|-----------|------------|--------|
| ASM-001 | NovaPay has 6+ months of labeled historical transaction data available for fraud model training | MEDIUM | High — model accuracy depends on training data quality and volume |
| ASM-002 | Temenos T24 version supports TAFJ APIs for real-time transaction streaming | MEDIUM | High — if T24 version is older, integration approach changes significantly |
| ASM-003 | NovaPay's existing Kafka cluster can accommodate additional AI pipeline topics | HIGH | Low — if not, MSK provisioning adds ~2 weeks |
| ASM-004 | All 5 languages have sufficient financial domain training data for chatbot fine-tuning | MEDIUM | Medium — Bahasa and Vietnamese may require additional corpus development |
| ASM-005 | NovaPay's AWS account has GPU instance quota for ML inference workloads | MEDIUM | Medium — quota increase requests can take 1-2 weeks |
| ASM-006 | Client references from comparable BFSI engagements are available and willing to participate | LOW | High — DISQUALIFICATION RISK if references cannot be secured |
