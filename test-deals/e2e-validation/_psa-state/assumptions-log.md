# Assumptions Log

| ID | Phase | Assumption | Confidence | Impact | Source | Status |
|----|-------|-----------|------------|--------|--------|--------|
| ASM-001 | 2 | NovaPay has 6+ months of labeled historical transaction data for fraud model training | MEDIUM | High | RFP Section 2.1 | OPEN |
| ASM-002 | 2 | Temenos T24 version supports TAFJ APIs for real-time transaction streaming | MEDIUM | High | RFP Section 2.1 | OPEN |
| ASM-003 | 2 | NovaPay's existing Kafka cluster can accommodate additional AI pipeline topics | HIGH | Low | RFP Section 3.2 | OPEN |
| ASM-004 | 2 | All 5 target languages have sufficient financial domain training data for chatbot fine-tuning | MEDIUM | Medium | RFP Section 2.2 | OPEN |
| ASM-005 | 2 | NovaPay's AWS account has GPU instance quota for ML inference workloads | MEDIUM | Medium | RFP Section 3.1 | OPEN |
| ASM-006 | 2 | Client references from comparable BFSI engagements are available | LOW | High | RFP Section 5 | OPEN |
| ASM-007 | 3 | Strands Agents SDK is production-ready for Singapore Bedrock region deployment | HIGH | Medium | Solution Mapper | OPEN |
| ASM-008 | 3 | Qdrant on EKS can meet latency requirements for hybrid search with 5,000+ documents | HIGH | Low | Solution Mapper | OPEN |
| ASM-009 | 3 | Cohere embed-v4 and Rerank v3 are available via Bedrock in ap-southeast-1 | MEDIUM | Medium | Solution Mapper | OPEN |
| ASM-010 | 4 | AWS g5.xlarge GPU instances available in ap-southeast-1 with sufficient quota | MEDIUM | High | Architect | OPEN |
| ASM-011 | 4 | Langfuse self-hosted deployment on EKS meets data residency requirements | HIGH | Medium | Architect | OPEN |
| ASM-012 | 4 | NeMo Guardrails Colang DSL supports multilingual dialog rails for APAC languages | MEDIUM | Medium | Architect | OPEN |
| ASM-013 | 4 | AWS PrivateLink for Bedrock available in ap-southeast-1 region | HIGH | Low | Architect | OPEN |
| ASM-014 | 5 | NovaPay can provide dedicated Product Owner at 50%+ allocation throughout engagement | MEDIUM | High | Estimator | OPEN |
| ASM-015 | 5 | Blended daily rate of $500 is competitive for Singapore market BFSI AI engagements | HIGH | Medium | Estimator | OPEN |
| ASM-016 | 5 | 20% contingency buffer sufficient given 4 HIGH-rated adjustment factors | MEDIUM | High | Estimator | OPEN |
| ASM-017 | 5 | Annual MLOps overhead of 30% ($250K–$350K) is acceptable to NovaPay for steady-state operations | MEDIUM | Medium | Estimator | OPEN |
| ASM-018 | 6 | Offshore team members (India/SEA) available with BFSI AI experience for project start | MEDIUM | High | Staffing Planner | OPEN |
| ASM-019 | 6 | NovaPay accepts 75% offshore delivery model during development phases | HIGH | Medium | Staffing Planner | OPEN |
| ASM-020 | 6 | Named positions (SA, PM, Senior AI/ML, Ethics Lead) can be staffed within 4 weeks of deal closure | MEDIUM | High | Staffing Planner | OPEN |
