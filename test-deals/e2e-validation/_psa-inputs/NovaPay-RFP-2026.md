# Request for Proposal: AI-Powered Financial Services Platform
## NovaPay Financial Services Ltd.
### RFP Reference: NP-AI-2026-001

## 1. Company Overview
NovaPay Financial Services is a mid-size fintech company processing 2M+ transactions daily across payment processing, lending, and digital banking. Headquartered in Singapore with operations in 6 APAC markets. 850 employees, $180M annual revenue.

## 2. Project Objectives
NovaPay seeks to deploy an enterprise AI platform covering three primary use cases:

### 2.1 Real-Time Fraud Detection
- Process 2M+ daily transactions with sub-200ms latency
- Detect anomalous patterns across payment, lending, and account activities
- Reduce false positive rate from current 12% to below 3%
- Must integrate with existing Temenos T24 core banking system
- Real-time alerting to fraud operations team
- Explainable AI: every flag must include reasoning for regulatory audit

### 2.2 Intelligent Customer Support
- AI-powered chatbot handling 70% of Tier-1 support queries without human escalation
- Multilingual support: English, Mandarin, Bahasa, Thai, Vietnamese
- Integration with Zendesk and Salesforce CRM
- Sentiment analysis with automatic escalation for negative sentiment
- Knowledge base of 5,000+ FAQ articles and 200+ product documents
- Voice channel support (Phase 2 — optional in this RFP)

### 2.3 Document Processing & Compliance
- Automated processing of KYC/AML documents (passports, utility bills, bank statements)
- 99.5% accuracy threshold for data extraction
- Support for PDF, JPEG, PNG, TIFF formats
- Integration with Refinitiv World-Check for sanctions screening
- Automated SAR (Suspicious Activity Report) drafting
- Audit trail for every document decision

## 3. Technical Requirements

### 3.1 Infrastructure
- Cloud deployment on AWS (existing cloud provider)
- Must operate within APAC regions (Singapore, Tokyo)
- SOC 2 Type II and ISO 27001 compliance required
- Data residency: all PII must remain within Singapore jurisdiction
- 99.95% uptime SLA

### 3.2 Integration
- RESTful APIs for all system integrations
- Real-time event streaming (Kafka preferred)
- SSO via Okta (existing identity provider)
- RBAC with minimum 5 role levels

### 3.3 AI/ML Specific
- LLM provider must be enterprise-grade with data privacy guarantees
- No customer data used for model training
- Model versioning and rollback capability
- Bias detection and fairness monitoring
- EU AI Act compliance (NovaPay has EU-based customers)

## 4. Evaluation Criteria
| Criterion | Weight |
|-----------|--------|
| Technical Approach | 30% |
| AI/ML Expertise | 25% |
| Cost & Commercial | 20% |
| Implementation Timeline | 15% |
| References & Track Record | 10% |

## 5. Submission Requirements
- Detailed technical solution architecture
- Effort estimation with WBS
- Staffing plan with named key resources
- Implementation timeline with milestones
- Pricing (T&M with fixed-price option for Phase 1)
- Three comparable client references

## 6. Timeline
- RFP Response Due: 4 weeks from issuance
- Vendor Shortlist: 2 weeks after submission
- Presentations: 1 week after shortlist
- Contract Award: Q3 2026 target

## 7. Budget
Indicative budget range: $800K - $1.2M for Phase 1 (all 3 use cases to MVP)
Ongoing support and optimization: separate annual contract
