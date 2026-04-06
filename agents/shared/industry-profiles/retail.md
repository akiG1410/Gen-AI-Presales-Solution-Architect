# Industry Profile: Retail & E-Commerce

> Default assumptions for GenAI/Agentic AI opportunities in the Retail vertical. All values are MEDIUM-confidence industry defaults — validate with the specific client.

---

## Data Maturity

| Dimension | Default Assumption | Confidence |
|-----------|-------------------|------------|
| Data maturity stage | Stage 3–4 (Operational–Quantitative) — large retailers have mature data warehouses and analytics; D2C/e-commerce brands are often data-native | MEDIUM |
| Data quality | Generally good for transactional data (orders, inventory, pricing); customer behavioral data (clickstream, browsing) can be noisy; product catalog data quality varies widely | MEDIUM |
| Data volume | Very High — millions of SKUs, billions of transactions, petabytes of clickstream and behavioral data annually | MEDIUM |
| Data accessibility | Moderate — data is spread across POS, e-commerce, CDP, and ERP systems; API-accessible in modern stacks, siloed in legacy | MEDIUM |
| PII density | High — customer PII (addresses, payment history, preferences), loyalty program data; PCI-DSS scope for payment data | HIGH |
| Real-time data needs | Critical for personalization, pricing, and inventory; batch acceptable for demand forecasting, assortment planning, and reporting | MEDIUM |

---

## Compliance & Regulatory

| Requirement | Default | Confidence |
|-------------|---------|------------|
| Primary regulations | PCI-DSS (global — payment card data), CCPA/CPRA (California), GDPR (EU/UK), DPDPA (India), LGPD (Brazil) | HIGH |
| AI-specific regulations | FTC Act Section 5 (US — deceptive AI-generated content), EU AI Act (LIMITED-RISK for recommendation engines, chatbots) | MEDIUM |
| Data residency | Generally flexible — most retailers accept multi-region cloud; EU retailers require EU data residency for customer PII | MEDIUM |
| Model explainability | Low–Medium — not legally required for most retail AI; increasing consumer demand for recommendation transparency | LOW |
| Audit requirements | PCI-DSS audit for payment-adjacent AI; SOC 2 for SaaS integrations; internal audit for pricing algorithms | MEDIUM |
| AI governance framework | ~30% of large retailers have formal AI governance; most treat AI as an extension of existing analytics governance | MEDIUM |
| Content labeling | Emerging — FTC guidance on AI-generated product descriptions and reviews; EU Digital Services Act disclosure requirements | LOW |

---

## Deployment Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Cloud vs On-Prem | Cloud-first — retail is one of the most cloud-adopted verticals; on-prem only for POS/edge and legacy ERP | HIGH |
| Preferred cloud providers | AWS (dominant in e-commerce), GCP (analytics/BigQuery), Azure (retailers with Microsoft ERP stack) | MEDIUM |
| Multi-cloud | Common in large omnichannel retailers — e-commerce on AWS, analytics on GCP, ERP on Azure | MEDIUM |
| Container platform | Kubernetes (EKS/GKE) for microservices; serverless (Lambda) common for event-driven workloads | MEDIUM |
| CI/CD maturity | Medium–High — e-commerce teams deploy frequently; merchandising/ERP side is more conservative | MEDIUM |

---

## Budget & Timeline

| Factor | Default | Confidence |
|--------|---------|------------|
| PoC budget range | $30K–$100K (lower compliance overhead than regulated industries) | MEDIUM |
| MVP budget range | $100K–$350K | MEDIUM |
| Production budget | $350K–$1.5M+ | MEDIUM |
| Timeline pressure | High — seasonal deadlines (Black Friday, holiday season, back-to-school); Q2–Q3 build for Q4 peak | HIGH |
| Procurement cycle | 4–8 weeks for new vendor; 1–2 weeks for existing vendor or marketplace app | MEDIUM |
| Decision process | VP E-Commerce/Digital + VP Merchandising + CTO/CIO + Procurement; faster than regulated industries | MEDIUM |

---

## Common GenAI Use Cases in Retail

| Use Case | Complexity Tier | Pattern |
|----------|----------------|---------|
| Personalized product recommendations | Medium–Complex | Embeddings + collaborative filtering + RAG |
| Customer service chatbot / virtual shopping assistant | Medium | RAG + single agent |
| Product description and catalog content generation | Simple–Medium | LLM + template generation |
| Dynamic pricing optimization | Complex | ML models + agents + real-time data |
| Inventory demand forecasting | Medium–Complex | Time-series ML + agentic alerts |
| Visual search and style matching | Complex | Vision AI + embeddings + similarity search |
| Supply chain disruption prediction | Complex | Multi-agent workflows + external data RAG |
| Customer review summarization and insights | Simple–Medium | LLM summarization + sentiment analysis |
| Loss prevention and shrinkage analytics | Medium–Complex | Vision AI + anomaly detection |
| Marketing content generation (email, social, ads) | Simple–Medium | LLM + brand voice fine-tuning |

---

## Integration Landscape

| System Category | Common Systems | Integration Complexity |
|----------------|---------------|----------------------|
| E-Commerce Platform | Shopify Plus, Magento/Adobe Commerce, Salesforce Commerce Cloud, BigCommerce | Medium — well-documented APIs |
| ERP / Merchandising | SAP Retail, Oracle Retail, Microsoft Dynamics 365 Commerce | High — legacy batch interfaces |
| POS Systems | Square, Toast, NCR Voyix, Oracle MICROS | Medium–High — real-time sync needed |
| CDP / Customer Data | Segment, Treasure Data, Tealium, Salesforce Data Cloud, Adobe Real-Time CDP | Medium — modern event-driven APIs |
| Marketing Automation | Klaviyo, Braze, Salesforce Marketing Cloud, Adobe Marketo | Medium — API + webhook |
| Inventory / WMS | Manhattan Associates, Blue Yonder, Oracle WMS | Medium–High |
| Search / Discovery | Algolia, Coveo, Bloomreach, Elasticsearch | Low–Medium — well-documented APIs |

---

## Team Structure Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Onshore preference | Medium — less restrictive than regulated industries; onshore preferred for strategic roles | MEDIUM |
| Offshore acceptance | High acceptance for development, testing, and content generation workloads | MEDIUM |
| Background checks | Standard corporate background check; PCI-DSS scope requires additional screening for payment data access | MEDIUM |
| Dedicated resources | Flexible — retailers are comfortable with fractional/shared resources for smaller projects | MEDIUM |
| Client-side PO availability | VP Digital or Head of E-Commerce; generally more accessible than clinical/financial stakeholders | MEDIUM |
| Governance expectations | Agile-style standup and sprint reviews; lighter governance than regulated industries; seasonal crunch periods | MEDIUM |

---

## Retail-Specific Red Flags

- No first-party customer data strategy (relying entirely on third-party cookies/data) → personalization AI has no foundation
- Expecting real-time personalization without a CDP or unified customer profile → data infrastructure gap
- Legacy ERP with no API layer and no modernization plan → integration costs will exceed AI project budget
- No product taxonomy or catalog data governance → recommendation and search AI will produce poor results
- Peak season launch target with insufficient lead time (< 3 months to Black Friday) → timeline risk
- PCI-DSS scope creep — wanting AI to touch raw payment card data directly → compliance and liability concern
