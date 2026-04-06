# Industry Profile: BFSI (Banking, Financial Services & Insurance)

> Default assumptions for GenAI/Agentic AI opportunities in the BFSI vertical. All values are MEDIUM-confidence industry defaults — validate with the specific client.

---

## Data Maturity

| Dimension | Default Assumption | Confidence |
|-----------|-------------------|------------|
| Data maturity stage | Stage 3 (Operational) — most large BFSI orgs have data warehouses and some analytics maturity | MEDIUM |
| Data quality | Mixed — core transaction data is clean; unstructured docs (loan apps, claims, correspondence) need significant processing | MEDIUM |
| Data volume | High — millions of records, thousands of documents annually | MEDIUM |
| Data accessibility | Restricted — data silos across business lines; data governance teams control access; expect 2–4 week provisioning | MEDIUM |
| PII density | Very High — SSN, account numbers, income, health data (insurance); tokenization/anonymization required | HIGH |
| Real-time data needs | Common for fraud detection and trading; batch acceptable for document processing and reporting | MEDIUM |

---

## Compliance & Regulatory

| Requirement | Default | Confidence |
|-------------|---------|------------|
| Primary regulations | SOC 2 Type II, PCI-DSS (payments), GLBA (US), GDPR (EU/UK), RBI guidelines (India) | HIGH |
| EU AI Act classification | HIGH-RISK for creditworthiness assessment, insurance pricing, fraud detection; LIMITED-RISK for customer service chatbots | MEDIUM |
| Data residency | Required — data must stay within country/region; cross-border transfer restricted | HIGH |
| Model explainability | Mandatory for credit decisions (adverse action notices required by law) | HIGH |
| Audit requirements | Full audit trail required; model versioning and decision logging mandatory | HIGH |
| AI governance framework | ~60% of large BFSI have some framework; expect formal governance committee | MEDIUM |
| Bias testing | Required for lending, insurance, and hiring-adjacent AI; fair lending laws apply | HIGH |

---

## Deployment Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Cloud vs On-Prem | Hybrid — cloud for non-sensitive workloads; on-prem or private cloud for core banking data | MEDIUM |
| Preferred cloud providers | Azure (most common in large banks), AWS (insurance, fintech), some GCP | MEDIUM |
| Multi-cloud | Common — regulatory requirement for vendor diversification in some jurisdictions | MEDIUM |
| Container platform | Kubernetes (usually managed — AKS, EKS) | MEDIUM |
| CI/CD maturity | Generally mature — existing DevOps pipelines, but MLOps is newer | MEDIUM |

---

## Budget & Timeline

| Factor | Default | Confidence |
|--------|---------|------------|
| PoC budget range | $50K–$150K (larger than average due to compliance overhead) | MEDIUM |
| MVP budget range | $150K–$500K | MEDIUM |
| Production budget | $500K–$2M+ | MEDIUM |
| Timeline pressure | Budget-cycle driven (Q4 spend, fiscal year deadlines) | MEDIUM |
| Procurement cycle | 8–16 weeks for new vendor; 2–4 weeks for existing vendor | MEDIUM |
| Decision process | Multi-stakeholder: Business + IT + Risk + Compliance + Legal + Procurement | HIGH |

---

## Common GenAI Use Cases in BFSI

| Use Case | Complexity Tier | Pattern |
|----------|----------------|---------|
| Document processing (loan apps, claims) | Medium–Complex | RAG + Document AI |
| Customer service chatbot / virtual assistant | Medium | RAG + Single Agent |
| Fraud detection explanation generation | Complex | RAG + existing ML models |
| Regulatory reporting automation | Complex | Agents + document generation |
| KYC/AML document review | Complex | RAG + classification + HITL |
| Internal knowledge assistant (policy lookup) | Medium | RAG |
| Contract analysis and extraction | Medium–Complex | RAG + NER |
| Risk assessment narrative generation | Complex | RAG + fine-tuning |
| Email/correspondence triage and routing | Simple–Medium | Classification + agents |
| Code generation for legacy modernization | Medium | Code assistant |

---

## Integration Landscape

| System Category | Common Systems | Integration Complexity |
|----------------|---------------|----------------------|
| Core Banking | Temenos, Finacle, FIS, Jack Henry | Very High — legacy, batch-oriented |
| CRM | Salesforce Financial Services Cloud, Microsoft Dynamics | Medium — well-documented APIs |
| Document Management | OpenText, FileNet, SharePoint | Medium–High |
| Data Warehouse | Snowflake, Databricks, Teradata | Medium — modern SQL/API |
| Risk / Compliance | Archer, MetricStream, ServiceNow GRC | Medium |
| Payment Processing | SWIFT, FIS, ACI Worldwide | Very High — regulated, certified |
| Identity | Active Directory, Ping Identity, SailPoint | Medium |

---

## Team Structure Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Onshore preference | High — regulatory and client-facing roles must be onshore | HIGH |
| Offshore acceptance | Yes for development and testing, with caveats on data access | MEDIUM |
| Background checks | Required for all team members accessing production data | HIGH |
| Dedicated resources | Strongly preferred over shared/fractional resources | MEDIUM |
| Client-side PO availability | Usually available but time-constrained; multiple stakeholders across business lines | MEDIUM |
| Governance expectations | Formal steering committee, weekly status, monthly executive reporting | HIGH |

---

## BFSI-Specific Red Flags

- No Chief Data Officer or Data Governance function → data access will be a blocker
- Core banking modernization in progress → integration targets are moving
- Recent regulatory enforcement action → extremely conservative risk appetite
- Vendor consolidation mandate → may conflict with best-of-breed AI stack
- "AI Center of Excellence" exists but has no production deployments → potential organizational friction
- Insurance company with actuarial models → AI model explainability bar is very high
