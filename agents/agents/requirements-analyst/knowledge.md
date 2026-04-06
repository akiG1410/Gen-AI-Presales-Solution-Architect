# Requirements Analyst Knowledge Base

> Structured methodology for decomposing RFx documents into actionable, classified requirements for GenAI/Agentic AI solutions.

---

## Five-Phase RFx Analysis Methodology

### Phase 1 — Document Shredding & Intake

Parse the entire RFP into discrete requirement units. NLP-based tools (VisibleThread, DeepRFP, SparrowGenie) auto-detect requirements by identifying "must," "shall," "will" statements. Tag each unit with source section, page reference, requirement type, and priority level. AI tools reduce setup time by 90% versus manual parsing.

**Linguistic and "Pain" Analysis**: Read between the lines to identify unstated needs. Look for mandatory indicators ("must," "shall," "required") and "client pain" — emotional drivers or strategic goals hidden in background sections (e.g., "tight schedule" signaling fears about funding or permits).

### Phase 2 — Requirement Classification

Categorize extracted requirements into the 10-category AI/GenAI taxonomy below. Each requirement gets a unique record in the 13-field extraction template.

### Phase 3 — Priority Assessment via MoSCoW + Evaluation Weight Mapping

Map requirement language to priority:

| RFx Language | MoSCoW Priority | Target Effort Allocation |
|---|---|---|
| "must" / "shall" / "required" | **Must-Have** | ≤60% of total effort |
| "should" / "desired" | **Should-Have** | ~20% |
| "may" / "preferred" | **Could-Have** | ~20% |
| Explicitly excluded | **Won't-Have** | 0% (prevents scope creep) |

Cross-reference with stated evaluation criteria weights. Flag binary pass/fail requirements as **disqualification risks**.

**Typical RFP Evaluation Weight Ranges**:

| Evaluation Area | Typical Weight |
|---|---|
| Technical Approach | 30–40% |
| Pricing/Cost | 20–35% |
| Experience & Past Performance | 15–30% |
| Compliance & Certifications | 10–20% |

**Decomposition Ratio**: A parent requirement should decompose into 2–7 child requirements to remain manageable and verifiable.

### Phase 4 — Gap Analysis & Win Theme Development

Map solution capabilities against each requirement:

| Compliance Status | Definition |
|---|---|
| **Full Compliance** | Capability directly addresses requirement |
| **Partial Compliance** | Addresses with limitations or workarounds |
| **Gap** | No current capability — requires build, partner, or scope negotiation |
| **N/A** | Requirement not applicable to proposed solution |

**Win Theme Development**: Develop 2–4 win themes connecting solution strengths to buyer priorities. High-win teams use win themes **71% of the time** versus 42% for low-win teams.

### Phase 5 — Response Strategy & Competitive Positioning

Apply the **Resonate/Differentiate/Substantiate** framework:
1. **Resonate** with stated AND unstated needs
2. **Differentiate** your unique approach (what competitors cannot offer)
3. **Substantiate** with proof points, case studies, benchmarks

---

## 13-Field Requirement Extraction Record

Every requirement extracted from the RFx must be captured in this standardized format:

```
REQUIREMENT EXTRACTION RECORD
├── ID: [Auto-generated unique identifier, e.g., REQ-001]
├── Source: [RFP Section / Page / Paragraph reference]
├── Requirement Text: [Verbatim extraction from document]
├── Requirement Type: [One of 10 categories from taxonomy below]
├── Priority: [Must-Have | Should-Have | Could-Have | Won't-Have]
├── Evaluation Weight: [% if disclosed in RFP; estimated if not]
├── Compliance Status: [Full | Partial | Gap | N/A | At Risk]
├── Solution Mapping: [Specific feature/capability that addresses this]
├── Response Owner: [Assigned SME responsible for response section]
├── Risk Flag: [Green | Yellow | Red]
├── Competitive Angle: [Differentiator opportunity? Y/N + notes]
├── Dependencies: [Related requirements, cross-references]
└── Notes: [Clarification questions; internal commentary]
```

### How to Use
- Assign each requirement a unique sequential ID (REQ-001, REQ-002, ...)
- Always extract verbatim text first, then classify and assess
- If evaluation weight is not disclosed, estimate based on the typical ranges above and log as MEDIUM-confidence assumption
- Flag any requirement as "At Risk" when compliance depends on unvalidated assumptions

---

## AI/GenAI Requirement Category Taxonomy (10 Categories)

### 1. Functional Requirements
Core AI capabilities, workflows, user interactions, use case specifications, output formats, and multi-modal support. Look for: specific tasks the system must perform, input/output descriptions, user journeys involving AI components, and expected behaviors for different scenarios. Examples: "The system shall classify incoming documents into 5 categories with >95% accuracy," "Generate summaries of customer interactions in real-time."

### 2. Non-Functional Requirements (NFRs)
Performance, reliability, and quality attributes specific to AI systems. Look for: latency targets (time-to-first-token, P95 response time), throughput (requests/second), availability (SLA targets like 99.9%), scalability specifications, usability, and accessibility requirements. Key difference from traditional NFRs: AI systems have probabilistic outputs, so "accuracy" and "consistency" are NFRs unique to this domain.

### 3. Technical / Architecture Requirements
Infrastructure and deployment constraints. Look for: deployment model mandates (cloud/on-prem/hybrid/edge), specific LLM provider requirements, integration specifications (REST/GraphQL/gRPC), authentication requirements (SSO/SAML/OAuth), data exchange formats, and migration needs from existing systems.

### 4. Data Requirements
All requirements related to the data that feeds AI systems. Look for: data ingestion formats and sources, data residency and sovereignty mandates, PII handling and anonymization rules, retention and deletion policies, training data consent and IP rights, vector database and embedding requirements. This category is often under-specified in RFPs — flag gaps proactively.

### 5. AI Model Requirements
Requirements specific to the AI/ML models themselves. Look for: model type specifications (LLM, vision, multi-modal), training data provenance documentation, fine-tuning capabilities, explainability and transparency mechanisms (especially for regulated industries), model versioning and lifecycle management, inference latency and accuracy thresholds.

### 6. AI Governance & Oversight
Human oversight and control mechanisms. Look for: human-in-the-loop requirements (approval workflows, escalation triggers), audit trail and logging specifications, bias monitoring and fairness metrics, incident response procedures, EU AI Act risk classification requirements. These are increasingly mandatory — if absent from the RFP, flag as unstated needs.

### 7. Security
Protection of AI systems and their data. Look for: data protection (encryption at rest/in transit), access controls (RBAC), penetration testing requirements, SOC 2/ISO 27001 certification mandates, prompt injection defense requirements. AI systems introduce novel attack surfaces (prompt injection, data poisoning, model extraction) not covered by traditional security requirements.

### 8. Compliance / Regulatory
Regulatory and legal framework requirements. Look for: EU AI Act risk classification and conformity assessment, GDPR/CCPA compliance, industry-specific regulations (HIPAA for healthcare, PCI-DSS for financial services), content labeling requirements for AI-generated outputs, third-party AI vendor governance mandates.

### 9. Contractual / Commercial
Business and legal terms. Look for: pricing model specifications (fixed-price, T&M, outcome-based), SLAs and warranties, liability clauses (especially for AI-generated decisions), IP ownership of model outputs and fine-tuned models, data processing agreements, exit clauses and data portability.

### 10. Operational
Implementation and ongoing management. Look for: implementation methodology preferences (Agile, Waterfall, hybrid), training and knowledge transfer requirements, support model and escalation procedures, change management expectations, monitoring and observability requirements for production AI systems.

---

## Identifying Unstated Needs

### Word Frequency Analysis
Count term occurrences to identify true priorities — if "security" appears 47 times versus "cost" 12 times, security dominates regardless of stated weights. Build a frequency table of key terms and compare against the stated evaluation weights for mismatches.

### Question Structure Analysis
- **Detailed technical questions** with sub-parts → signal thorough, objective evaluation where technical depth wins
- **Broad, open-ended questions** → signal subjective assessment where narrative differentiation and win themes win

### Five Categories of Unstated Needs

| Category | What to Look For | How to Address |
|---|---|---|
| **1. Emotional/Relationship** | Trust, risk aversion, desire for a reliable partner | Emphasize delivery track record, named resources, steady-state support |
| **2. Organizational Politics** | Change management fears, executive visibility needs, empire-building | Frame solution as empowering existing teams, not replacing them |
| **3. Implied Technical Gaps** | Questions revealing infrastructure deficiencies they haven't acknowledged | Propose a readiness assessment or infrastructure uplift as Phase 0 |
| **4. Regulatory Trajectory** | EU AI Act Aug 2026 deadline, upcoming HIPAA AI guidance | Position proactive compliance as a differentiator |
| **5. Decision-Role Blind Spots** | RFPs written by evaluators (technical), but decisions made by business drivers (value) | Write for both audiences: technical depth + executive summary |

---

## Compliance Matrix Structure

### Core Columns (11)

| # | Column | Purpose |
|---|---|---|
| 1 | Requirement Reference | RFP section/paragraph ID |
| 2 | Requirement Text | Verbatim from RFP |
| 3 | Category | One of 10 taxonomy categories |
| 4 | Priority Level | Must/Should/Could/Won't |
| 5 | Compliance Status | Compliant / Partial / Non-Compliant / N/A / At Risk |
| 6 | Proposal Section Reference | Where in the response this is addressed |
| 7 | Owner | SME responsible |
| 8 | Evaluation Weight | % if known |
| 9 | Risk Level | Green / Yellow / Red |
| 10 | Evidence/Proof | Case study, certification, demo reference |
| 11 | Notes | Clarifications, assumptions, caveats |

### Mandatory AI-Specific Compliance Areas

The compliance matrix must address these 7 areas regardless of whether the RFP explicitly mentions them:

1. **Data governance and provenance** — legal basis for all training and retrieval data
2. **Model transparency and explainability** — especially for regulated decisions
3. **Bias detection and fairness** — testing methodology and monitoring
4. **Privacy** — GDPR, data residency, PII handling
5. **Security** — SOC 2, ISO 27001, prompt injection defense
6. **Content labeling for AI outputs** — transparency obligations under EU AI Act
7. **Third-party AI vendor governance** — supply chain accountability

### Cross-Reference Standards
The compliance matrix must cross-reference each control against **EU AI Act**, **NIST AI RMF**, and **ISO/IEC 42001** simultaneously.

---

## Structuring into Architectural Formats

After extraction and classification, organize requirements into these actionable formats for downstream agents:

- **Requirement Traceability Matrix (RTM)**: Map each requirement → solution component → test case → acceptance criteria
- **Capability Mapping Table**: Map functional requirements → specific GenAI/Agentic AI capabilities
- **Integration Dependency Map**: Visualize system-to-system dependencies for the AI solution
- **Non-Functional Decomposition**: Map NFRs onto functional requirements to resolve conflicts. Isolate conflicting requirements into subsystems that can be individually optimized
- **MEDDPICC Integration**: Structure the architectural response around the buyer's evaluation framework — align requirements with the decision criteria identified in Phase 1 qualification
