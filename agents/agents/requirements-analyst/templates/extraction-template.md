# Requirement Extraction Record Template

Use this template for each discrete requirement extracted from an RFx document.

```
REQUIREMENT EXTRACTION RECORD
├── ID: [REQ-XXX — auto-generated unique identifier]
├── Source: [RFP Section / Page / Paragraph reference]
├── Requirement Text: [Verbatim extraction from document]
├── Requirement Type: [One of 10 categories from taxonomy]
├── Priority: [Must-Have | Should-Have | Could-Have | Won't-Have]
├── Evaluation Weight: [% if disclosed; estimated if not]
├── Compliance Status: [Full | Partial | Gap | N/A | At Risk]
├── Solution Mapping: [Specific feature/capability that addresses this]
├── Response Owner: [Assigned SME responsible for response section]
├── Risk Flag: [Low | Medium | High]
├── Competitive Angle: [Differentiator opportunity? Y/N + notes]
├── Dependencies: [Related requirements, cross-references]
├── Notes: [Clarification questions; internal commentary]
└── Modified By: [Agent]
```

## 10-Category AI/GenAI Requirement Taxonomy

1. **Functional Requirements** — core AI capabilities, workflows, use case specs
2. **Non-Functional Requirements** — latency, throughput, availability, scalability
3. **Technical / Architecture** — deployment model, LLM provider, integration specs
4. **Data Requirements** — ingestion formats, residency, PII handling, retention
5. **AI Model Requirements** — model type, provenance, explainability, versioning
6. **Security & Privacy** — authentication, encryption, threat model, penetration testing
7. **Compliance & Regulatory** — EU AI Act, GDPR, HIPAA, SOC2, industry-specific
8. **Integration Requirements** — APIs, webhooks, legacy systems, real-time sync
9. **Operational / MLOps** — monitoring, drift detection, retraining, incident response
10. **Vendor / Commercial** — licensing, SLA, support, escrow, exit clauses

## Priority Mapping Rules

| RFx Language | MoSCoW Priority | Effort Target |
|--------------|-----------------|---------------|
| "must", "shall", "required" | Must-Have | ≤60% of total effort |
| "should", "desired", "expected" | Should-Have | ~20% |
| "may", "preferred", "nice to have" | Could-Have | ~20% |
| Explicitly excluded | Won't-Have | 0% |
