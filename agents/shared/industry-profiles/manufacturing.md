# Industry Profile: Manufacturing

> Default assumptions for GenAI/Agentic AI opportunities in the Manufacturing vertical. All values are MEDIUM-confidence industry defaults — validate with the specific client.

---

## Data Maturity

| Dimension | Default Assumption | Confidence |
|-----------|-------------------|------------|
| Data maturity stage | Stage 2–3 (Managed–Operational) — large manufacturers have historian databases and some analytics; OT data is often siloed from IT systems | MEDIUM |
| Data quality | Highly variable — sensor/IoT data is voluminous but noisy (calibration drift, missing values); ERP data is structured but often stale; engineering documents (CAD, specs) are unstructured | MEDIUM |
| Data volume | Very High — millions of sensor readings per day per plant; years of historian data; large CAD/PLM file repositories | MEDIUM |
| Data accessibility | Very Restricted — OT networks are typically air-gapped or DMZ-separated from IT; data extraction requires OT team coordination and security review | HIGH |
| PII density | Low — primarily operational and equipment data; employee safety records and some HR data are exceptions | MEDIUM |
| Real-time data needs | Critical for quality inspection and predictive maintenance; batch acceptable for supply chain planning, reporting, and design optimization | MEDIUM |

---

## Compliance & Regulatory

| Requirement | Default | Confidence |
|-------------|---------|------------|
| Primary regulations | ISO 9001 (quality management), ISO 27001 (information security), ISO 55001 (asset management) | HIGH |
| OT security standards | IEC 62443 (industrial cybersecurity), NIST SP 800-82 (ICS security — US) | HIGH |
| Industry-specific | ITAR (US — defense manufacturing, export controls), AS9100 (aerospace), IATF 16949 (automotive), GMP/FDA 21 CFR Part 11 (pharma manufacturing) | MEDIUM |
| Data residency | Moderate — less restrictive than BFSI/healthcare; defense manufacturing (ITAR) requires US-only data and personnel | MEDIUM |
| Model explainability | Medium — required for safety-critical quality decisions; less critical for scheduling and supply chain optimization | MEDIUM |
| Audit requirements | ISO audit trails for quality-affecting AI decisions; FDA-regulated manufacturers require validation protocols (IQ/OQ/PQ) | MEDIUM |
| AI governance framework | ~25% of large manufacturers have formal AI governance; most treat AI under existing quality management systems | MEDIUM |

---

## Deployment Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Cloud vs On-Prem | Hybrid — edge/on-prem for plant floor (latency, air-gap requirements); cloud for supply chain, ERP-adjacent, and cross-plant analytics | HIGH |
| Preferred cloud providers | Azure (dominant via manufacturing partnerships), AWS (IoT Greengrass, SageMaker), GCP (less common) | MEDIUM |
| Multi-cloud | Uncommon — most manufacturers standardize; edge computing platforms (AWS Outposts, Azure Stack) bridge cloud-to-plant | MEDIUM |
| Container platform | Docker on edge devices; Kubernetes (managed) for cloud workloads; many plants still run VMs or bare-metal SCADA servers | MEDIUM |
| CI/CD maturity | Low–Medium — IT side has basic CI/CD; OT side follows change management processes (MOC — Management of Change) with manual approvals | MEDIUM |

---

## Budget & Timeline

| Factor | Default | Confidence |
|--------|---------|------------|
| PoC budget range | $50K–$150K (single plant/line; may require on-site sensor installation) | MEDIUM |
| MVP budget range | $150K–$500K (multi-line or multi-plant pilot) | MEDIUM |
| Production budget | $500K–$3M+ (enterprise rollout across plants; edge infrastructure costs significant) | MEDIUM |
| Timeline pressure | Production-cycle driven — implementations scheduled around planned shutdowns and maintenance windows | MEDIUM |
| Procurement cycle | 8–16 weeks for new vendor; longer for ITAR/defense (DFARS compliance verification) | MEDIUM |
| Decision process | VP Manufacturing/Operations + VP Engineering + CIO/CTO + Plant Manager + EHS (safety); OT security team has veto power | HIGH |

---

## Common GenAI Use Cases in Manufacturing

| Use Case | Complexity Tier | Pattern |
|----------|----------------|---------|
| Predictive maintenance | Medium–Complex | Time-series ML + alerting agents |
| Quality inspection (visual defect detection) | Complex | Vision AI + classification + edge inference |
| Supply chain disruption prediction | Complex | Multi-agent workflows + external data RAG |
| Digital twin simulation and optimization | Complex | Physics-informed ML + generative simulation |
| Production scheduling optimization | Medium–Complex | Agents + constraint optimization |
| Technical documentation generation (SOPs, work instructions) | Medium | RAG + LLM generation |
| Safety incident analysis and prediction | Medium–Complex | NLP classification + RAG + trend analysis |
| Generative design and topology optimization | Complex | Generative AI + CAD integration |
| Inventory and spare parts optimization | Medium | ML forecasting + agents |
| Energy consumption optimization | Medium | Sensor ML + optimization agents |

---

## Integration Landscape

| System Category | Common Systems | Integration Complexity |
|----------------|---------------|----------------------|
| ERP | SAP S/4HANA, Oracle Cloud Manufacturing, Microsoft Dynamics 365 Supply Chain | High — complex data models |
| MES / MOM | Siemens Opcenter, Rockwell Plex, AVEVA, GE Proficy | Very High — plant-specific configs |
| SCADA / Historian | Siemens WinCC, Rockwell FactoryTalk, OSIsoft PI (AVEVA), Ignition | Very High — OT security constraints |
| PLM / CAD | Siemens Teamcenter, PTC Windchill, Dassault 3DEXPERIENCE | High — large binary files, proprietary formats |
| IoT Platforms | Siemens MindSphere, PTC ThingWorx, Azure IoT Hub, AWS IoT Greengrass | Medium — modern APIs but edge complexity |
| Quality Management | ETQ Reliance, MasterControl, Siemens Opcenter Quality | Medium |
| CMMS / EAM | IBM Maximo, SAP PM, Fiix, UpKeep | Medium — well-documented APIs |

---

## Team Structure Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Onshore preference | High for OT-touching roles — plant access requires on-site presence and safety training | HIGH |
| Offshore acceptance | Acceptable for cloud/IT development, analytics, and documentation workloads; restricted for OT and ITAR-scoped work | MEDIUM |
| Background checks | Standard corporate; ITAR projects require US citizenship verification and DFARS compliance | MEDIUM |
| Dedicated resources | Preferred for plant-floor implementations; domain expertise (manufacturing engineers, reliability engineers) critical | HIGH |
| Client-side PO availability | Plant manager or VP Operations; availability constrained by production priorities | MEDIUM |
| Governance expectations | Stage-gate reviews aligned with plant shutdown schedules; safety review (HAZOP/FMEA) for AI affecting physical processes | HIGH |

---

## Manufacturing-Specific Red Flags

- No OT/IT bridge strategy or Purdue model segmentation plan → AI cannot access plant floor data
- Expecting cloud-only deployment for real-time plant floor use cases in air-gapped environments → architecture mismatch
- No historian or time-series database for equipment data → predictive maintenance has no data foundation
- ITAR-controlled manufacturing with offshore team expectations → regulatory violation risk
- No digital twin or 3D model baseline → generative design and simulation use cases are premature
- Plant floor still running legacy PLCs with no IoT gateway → sensor data extraction will require significant infrastructure investment
- "AI Center of Excellence" exists in IT but has no OT stakeholder representation → plant adoption will be blocked
