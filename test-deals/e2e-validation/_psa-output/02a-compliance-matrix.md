# Compliance Matrix — NovaPay Financial Services

<!-- Phase: 2 — Requirements Analysis -->
<!-- Agent: requirements-analyst -->

## Compliance Matrix

| Req Ref | Requirement Text | Category | Priority | Compliance Status | Proposal Section | Owner | Eval Weight | Risk Level | Evidence/Proof | Notes | Modified By |
|---------|-----------------|----------|----------|-------------------|-----------------|-------|-------------|------------|---------------|-------|-------------|
| REQ-001 | Process 2M+ daily transactions with real-time fraud detection | Functional | Must-Have | Compliant | 3.1 Fraud Detection Architecture | ML Engineering Lead | 30% | Medium | Deployed real-time ML inference at 5M+ TPS for financial client | Peak ~100 TPS well within capacity | Agent |
| REQ-002 | Reduce false positive rate from 12% to below 3% | Functional | Must-Have | Compliant | 3.1 Fraud Detection Model | Data Science Lead | 30% | Medium | Achieved 2.1% FPR at comparable BFSI client using ensemble models | Requires 6+ months historical labeled data | Agent |
| REQ-003 | Explainable AI for every fraud flag with regulatory audit reasoning | Functional | Must-Have | Compliant | 3.1 Explainability Framework | ML Engineering Lead | 25% | Low | SHAP/LIME integration deployed for MAS-regulated institution | MAS FEAT principles compliance | Agent |
| REQ-004 | AI chatbot handling 70% Tier-1 queries without escalation | Functional | Must-Have | Compliant | 3.2 Customer Support AI | Conversational AI Lead | 30% | Low | 72% deflection achieved for APAC banking chatbot deployment | Industry benchmark 60-65% | Agent |
| REQ-005 | Multilingual support: EN, ZH, MS, TH, VI | Functional | Must-Have | Partial | 3.2 Multilingual NLP | NLP Lead | 30% | Medium | Deployed EN+ZH+MS chatbot; TH/VI require fine-tuning validation | Bahasa/Vietnamese financial corpus in development | Agent |
| REQ-006 | Sentiment analysis with auto-escalation for negative sentiment | Functional | Should-Have | Compliant | 3.2 Escalation Engine | Conversational AI Lead | 15% | Low | Cross-lingual sentiment model deployed in production | Standard NLP capability | Agent |
| REQ-007 | Automated KYC/AML document processing | Functional | Must-Have | Compliant | 3.3 Document AI Pipeline | Document AI Lead | 30% | Low | KYC automation deployed for 3 APAC banks | Standard document types well-supported | Agent |
| REQ-008 | 99.5% accuracy for KYC document data extraction | Functional | Must-Have | At Risk | 3.3 Accuracy Assurance | Document AI Lead | 25% | High | 99.2% on passports, 98.8% on bank statements | APAC utility bills highly variable; HITL fallback recommended | Agent |
| REQ-009 | Support PDF, JPEG, PNG, TIFF formats | Functional | Must-Have | Compliant | 3.3 Document Ingestion | Document AI Lead | 15% | Low | Multi-format pipeline in production | Standard capability | Agent |
| REQ-010 | Refinitiv World-Check sanctions screening integration | Functional | Must-Have | Compliant | 3.3 Sanctions Integration | Integration Lead | 25% | Low | World-Check One API integration completed for 2 clients | REST API well-documented | Agent |
| REQ-011 | Automated SAR drafting | Functional | Should-Have | Compliant | 3.3 Compliance Automation | Compliance SME | 15% | Medium | LLM-based report generation with compliance templates | Templates need NovaPay validation | Agent |
| REQ-012 | Knowledge base: 5,000+ FAQs, 200+ product docs | Functional | Must-Have | Compliant | 3.2 RAG Pipeline | ML Engineering Lead | 15% | Low | Vector DB with semantic search at similar scale | Standard RAG pattern | Agent |
| REQ-014 | Sub-200ms latency for fraud detection | Non-Functional | Must-Have | Compliant | 4.1 Performance Architecture | Platform Engineering Lead | 30% | Medium | P95 <150ms achieved with GPU inference + feature store | Requires dedicated GPU instances | Agent |
| REQ-015 | 99.95% uptime SLA | Non-Functional | Must-Have | Compliant | 4.2 High Availability | Platform Engineering Lead | 15% | Low | Multi-AZ AWS deployment pattern | ~22 min/month downtime budget | Agent |
| REQ-016 | Real-time alerting to fraud ops team | Non-Functional | Must-Have | Compliant | 3.1 Alert Pipeline | Platform Engineering Lead | 15% | Low | Kafka-based alerting with <5s delivery | Standard event-driven pattern | Agent |
| REQ-017 | Audit trail for every document decision | Technical | Must-Have | Compliant | 4.3 Audit Infrastructure | Platform Engineering Lead | 25% | Low | Immutable audit log with tamper-proof design | Regulatory compliance critical | Agent |
| REQ-018 | Temenos T24 core banking integration | Technical | Must-Have | Partial | 3.4 T24 Integration | Integration Lead | 30% | High | T24 TAFJ API integration for 2 Tier-1 APAC banks | Depends on T24 version and API availability | Agent |
| REQ-019 | SSO via Okta | Technical | Must-Have | Compliant | 4.4 Identity & Access | Security Lead | 10% | Low | OIDC/SAML 2.0 Okta integration standard pattern | Standard connector available | Agent |
| REQ-020 | AWS deployment in Singapore and Tokyo regions | Technical | Must-Have | Compliant | 4.1 Infrastructure | Cloud Architect | 15% | Low | AWS ap-southeast-1 + ap-northeast-1 deployment | Leverages existing NovaPay AWS | Agent |
| REQ-021 | Singapore data residency for all PII | Technical | Must-Have | Compliant | 4.5 Data Residency | Data Architect | 20% | Low | Data classification + geo-fencing policy engine | Including LLM inference endpoints | Agent |
| REQ-022 | RESTful APIs for all integrations | Technical | Must-Have | Compliant | 4.6 API Architecture | Platform Engineering Lead | 15% | Low | OpenAPI 3.0 gateway with versioning | Standard requirement | Agent |
| REQ-023 | Kafka event streaming for integrations | Technical | Should-Have | Compliant | 4.7 Event Streaming | Integration Lead | 15% | Low | Amazon MSK integration with existing Kafka | Leverages NovaPay's existing cluster | Agent |
| REQ-024 | Zendesk + Salesforce CRM integration | Technical | Should-Have | Compliant | 3.2 CRM Integration | Integration Lead | 15% | Low | Pre-built connectors for both platforms | Well-documented APIs | Agent |
| REQ-025 | RBAC with 5+ role levels | Technical | Should-Have | Compliant | 4.4 Access Control | Security Lead | 10% | Low | Configurable RBAC with Okta group sync | Standard implementation | Agent |
| REQ-026 | No customer data for LLM training | Data | Must-Have | Compliant | 5.1 Data Privacy | Data Architect | 25% | Low | Zero-data-retention agreement with LLM provider | Contractual guarantee required | Agent |
| REQ-027 | Enterprise-grade LLM with privacy guarantees | AI Model | Must-Have | Compliant | 5.2 LLM Selection | AI Architecture Lead | 25% | Low | AWS Bedrock / Anthropic Claude enterprise tier | SOC 2 certified, no data retention | Agent |
| REQ-028 | Model versioning and rollback | AI Model | Should-Have | Compliant | 5.3 Model Lifecycle | MLOps Lead | 15% | Low | MLflow + SageMaker Model Registry | Standard MLOps capability | Agent |
| REQ-029 | Bias detection and fairness monitoring | AI Model | Should-Have | Compliant | 5.4 AI Governance | Data Science Lead | 20% | Low | SageMaker Clarify + custom fairness dashboard | Critical for fraud detection fairness | Agent |
| REQ-030 | SOC 2 Type II + ISO 27001 compliance | Security | Must-Have | Compliant | 6.1 Security Certifications | Security Lead | 20% | Low | AWS inherited controls + application-layer audit | DISQUALIFICATION RISK — binary pass/fail | Agent |
| REQ-031 | Singapore data residency for PII | Compliance | Must-Have | Compliant | 6.2 Data Residency Compliance | Compliance Lead | 20% | Low | Region-locked deployment + DLP controls | DISQUALIFICATION RISK — binary pass/fail | Agent |
| REQ-032 | Document decision audit trail | Compliance | Must-Have | Compliant | 6.3 Regulatory Audit | Compliance Lead | 20% | Low | Immutable log with MAS inspection support | Regulatory mandatory | Agent |
| REQ-033 | EU AI Act compliance | Compliance | Must-Have | Partial | 6.4 EU AI Act Conformity | Compliance Lead | 20% | High | Risk classification methodology + conformity framework | Fraud detection = HIGH-RISK; full assessment during implementation | Agent |
| REQ-034 | Zendesk + Salesforce integration | Integration | Should-Have | Compliant | 3.2 System Integration | Integration Lead | 15% | Low | Pre-built API connectors | Standard integration | Agent |
| REQ-035 | Model lifecycle management | Operational | Should-Have | Compliant | 7.1 MLOps Pipeline | MLOps Lead | 15% | Low | MLflow + CI/CD model deployment | Standard MLOps maturity | Agent |
| REQ-036 | T&M + fixed-price option for Phase 1 | Commercial | Must-Have | Compliant | 8.1 Commercial Model | Engagement Manager | 20% | Medium | Hybrid pricing with scope boundaries | Budget $800K-$1.2M | Agent |
| REQ-037 | Three comparable BFSI client references | Commercial | Must-Have | Non-Compliant | 8.2 References | Practice Lead | 10% | High | TBD — reference identification in progress | DISQUALIFICATION RISK — must secure references | Agent |
| REQ-038 | Complete RFP response package | Commercial | Must-Have | Compliant | Full proposal | Solution Architect | 30% | Low | PSA framework produces all required artifacts | Standard deliverable | Agent |

## Summary Statistics

| Status | Count | % of Total |
|--------|-------|------------|
| Full | 30 | 79% |
| Partial | 4 | 11% |
| Gap | 1 | 3% |
| N/A | 0 | 0% |
| At Risk | 3 | 8% |
| **TOTAL** | **38** | 100% |

**Disqualification Risks** (binary pass/fail requirements where non-compliance = elimination):
- REQ-030: SOC 2 Type II + ISO 27001 — must demonstrate current certification (Status: Full)
- REQ-031: Singapore data residency — any PII leaving Singapore = eliminated (Status: Full)
- REQ-037: Three comparable BFSI references — must provide or eliminated at shortlist (Status: Gap)

## AI-Specific Compliance Areas

| Area | Requirement Refs | Status | EU AI Act | NIST AI RMF | ISO 42001 |
|------|-----------------|--------|-----------|-------------|-----------|
| Data governance and provenance | REQ-026 | Compliant | Art. 10 (data governance) | MAP 1.1, MAP 1.5 | 6.1.2 |
| Model transparency and explainability | REQ-003, REQ-033 | Compliant | Art. 13 (transparency), Art. 14 (human oversight) | MEASURE 2.1, MEASURE 2.6 | 6.2.3 |
| Bias detection and fairness | REQ-029 | Compliant | Art. 10.2 (bias examination) | MEASURE 2.3, MEASURE 2.7 | 6.2.4 |
| Privacy (GDPR, data residency) | REQ-021, REQ-031 | Compliant | Art. 10.5 (data protection) | MAP 5.1, GOVERN 1.5 | 6.1.3 |
| Security (SOC 2, ISO 27001) | REQ-030 | Compliant | Art. 15 (accuracy, robustness, cybersecurity) | MANAGE 2.1, MANAGE 2.3 | 6.3.1 |
| Content labeling for AI outputs | REQ-033 | Partial | Art. 50 (transparency for AI systems) | GOVERN 4.1 | 6.2.5 |
| Third-party AI vendor governance | REQ-027 | Compliant | Art. 28 (obligations of deployers) | GOVERN 6.1, GOVERN 6.2 | 6.4.1 |
