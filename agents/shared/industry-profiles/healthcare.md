# Industry Profile: Healthcare & Life Sciences

> Default assumptions for GenAI/Agentic AI opportunities in the Healthcare vertical. All values are MEDIUM-confidence industry defaults — validate with the specific client.

---

## Data Maturity

| Dimension | Default Assumption | Confidence |
|-----------|-------------------|------------|
| Data maturity stage | Stage 2–3 (Managed–Operational) — large hospital systems have EHR data lakes; smaller providers lag significantly | MEDIUM |
| Data quality | Mixed — structured EHR data (vitals, labs, prescriptions) is generally clean; clinical notes, scanned documents, and imaging metadata require significant NLP/OCR processing | MEDIUM |
| Data volume | High — millions of patient encounters, imaging studies (DICOM files can be GBs each), and claims records annually | MEDIUM |
| Data accessibility | Very Restricted — PHI access requires IRB/ethics board approval, BAA execution, and role-based access controls; expect 4–8 week provisioning | HIGH |
| PII density | Extreme — PHI (diagnoses, medications, genomics), SSN, insurance details; de-identification or synthetic data generation often required for development | HIGH |
| Real-time data needs | Critical for patient monitoring and clinical decision support; batch acceptable for claims processing, population health analytics, and research | MEDIUM |

---

## Compliance & Regulatory

| Requirement | Default | Confidence |
|-------------|---------|------------|
| Primary regulations | HIPAA (US), DISHA/DPDPA (India), GDPR (EU/UK), PIPEDA (Canada) | HIGH |
| Clinical AI regulations | FDA SaMD framework (US) for diagnostic/treatment AI; CE marking under MDR (EU); CDSCO (India) | HIGH |
| Hospital accreditation | NABH (India), Joint Commission (US), CQC (UK) — accreditation standards affect IT change management | MEDIUM |
| Data residency | Required — PHI must stay within jurisdiction; cross-border transfer prohibited without explicit consent and regulatory approval | HIGH |
| Model explainability | Mandatory for clinical decision support; advisory AI must show reasoning chain for clinician review | HIGH |
| Audit requirements | Full audit trail required; HIPAA requires access logging for all PHI interactions; model versioning mandatory | HIGH |
| AI governance framework | ~40% of large health systems have formal AI governance; expect clinical informatics committee review | MEDIUM |
| Bias testing | Required for diagnostic AI (racial/demographic bias in imaging and risk scoring is a known concern) | HIGH |

---

## Deployment Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Cloud vs On-Prem | On-prem or sovereign cloud strongly preferred for PHI workloads; cloud acceptable for de-identified analytics and administrative AI | HIGH |
| Preferred cloud providers | Azure (dominant in large health systems via Microsoft Health), AWS (HealthLake), GCP (Healthcare API) — all with HIPAA BAA | MEDIUM |
| Multi-cloud | Less common — most health systems standardize on one provider with BAA | MEDIUM |
| Container platform | Kubernetes (managed) for cloud; VMware/on-prem virtualization still common for clinical systems | MEDIUM |
| CI/CD maturity | Low–Medium — clinical software has strict change management; MLOps is nascent; expect FDA-aligned validation for clinical AI | MEDIUM |

---

## Budget & Timeline

| Factor | Default | Confidence |
|--------|---------|------------|
| PoC budget range | $75K–$200K (higher due to IRB approval, BAA execution, and de-identification overhead) | MEDIUM |
| MVP budget range | $200K–$600K | MEDIUM |
| Production budget | $600K–$2.5M+ (clinical AI requires validation studies, adding 3–6 months) | MEDIUM |
| Timeline pressure | Grant-cycle driven (NIH/research) or fiscal-year driven (hospital operations); FDA pathway adds 6–12 months | MEDIUM |
| Procurement cycle | 12–20 weeks for new vendor (BAA, security review, clinical review); 4–6 weeks for existing vendor | MEDIUM |
| Decision process | Multi-stakeholder: CMIO/CISO + IT + Clinical Informatics + Compliance + Legal + Procurement; physician champion often required | HIGH |

---

## Common GenAI Use Cases in Healthcare

| Use Case | Complexity Tier | Pattern |
|----------|----------------|---------|
| Clinical documentation (ambient AI / scribe) | Medium | Speech-to-text + LLM summarization |
| Diagnostic imaging assistance (radiology, pathology) | Complex | Vision AI + classification + HITL |
| Patient triage and routing | Medium | RAG + classification + agents |
| Drug interaction and contraindication checking | Medium–Complex | RAG + knowledge graph |
| Claims processing and denial management | Medium | RAG + document AI + agents |
| Clinical trial matching | Complex | RAG + NER + multi-agent workflows |
| Prior authorization automation | Medium–Complex | Agents + document generation + RPA |
| Remote patient monitoring analytics | Complex | Streaming ML + alerting agents |
| Internal knowledge assistant (clinical protocols, formulary) | Medium | RAG |
| Patient communication generation (discharge summaries, instructions) | Simple–Medium | LLM + template generation |

---

## Integration Landscape

| System Category | Common Systems | Integration Complexity |
|----------------|---------------|----------------------|
| EHR / EMR | Epic, Cerner (Oracle Health), MEDITECH, Allscripts | Very High — HL7 FHIR improving but legacy HL7v2 still dominant |
| Imaging (PACS/RIS) | Philips IntelliSpace, GE Centricity, Sectra, Fujifilm Synapse | High — DICOM standard but large data volumes |
| Revenue Cycle | Waystar, Availity, Change Healthcare, Optum | Medium–High |
| Lab Information Systems | Sunquest, Orchard, Beaker (Epic) | High — HL7 interfaces |
| Pharmacy | Epic Willow, BD Pyxis, Omnicell | High — safety-critical |
| Population Health | Arcadia, Innovaccer, Health Catalyst | Medium — modern APIs |
| Identity / Access | Active Directory, Imprivata (clinical SSO) | Medium |

---

## Team Structure Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Onshore preference | Very High — all PHI-touching roles must be onshore with background checks | HIGH |
| Offshore acceptance | Limited to de-identified data workloads and non-PHI development; requires explicit BAA coverage | HIGH |
| Background checks | Mandatory — OIG exclusion list check, criminal background, drug screening common | HIGH |
| Dedicated resources | Strongly preferred; clinical domain expertise (nurses, physicians as SMEs) often required | HIGH |
| Client-side PO availability | CMIO or clinical informatics lead; typically time-constrained with clinical duties | MEDIUM |
| Governance expectations | Clinical AI governance committee, weekly status, IRB reporting for research-adjacent projects | HIGH |

---

## Healthcare-Specific Red Flags

- No IRB or clinical ethics board pathway for AI evaluation → clinical AI deployment will be blocked
- Expecting FDA-regulated clinical decisions (diagnosis, treatment) from PoC → regulatory timeline misalignment
- No willingness to execute BAA (Business Associate Agreement) → cannot legally process PHI
- EHR system is pre-FHIR (HL7v2 only) with no integration engine → data extraction will be extremely costly
- No physician champion or CMIO sponsorship → clinical adoption will fail regardless of technical quality
- Recent HIPAA enforcement action or OCR investigation → extremely conservative risk appetite, slow approvals
- Expecting real-time clinical decision support without existing data pipeline from EHR → foundational infrastructure gap
