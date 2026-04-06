# Industry Profile: Energy & Utilities

> Default assumptions for GenAI/Agentic AI opportunities in the Energy & Utilities vertical. All values are MEDIUM-confidence industry defaults — validate with the specific client.

---

## Data Maturity

| Dimension | Default Assumption | Confidence |
|-----------|-------------------|------------|
| Data maturity stage | Stage 2–3 (Managed–Operational) — large utilities have SCADA historians and GIS data; renewable energy companies are more data-native; many utilities lag in analytics maturity | MEDIUM |
| Data quality | Mixed — SCADA/sensor data is high-volume but noisy (calibration issues, communication gaps); GIS and asset data often outdated; smart meter data (AMI) is generally clean and structured | MEDIUM |
| Data volume | High — millions of sensor readings per day, millions of smart meter records (15-min intervals), decades of historian data, large geospatial datasets | MEDIUM |
| Data accessibility | Very Restricted — OT networks are air-gapped or DMZ-separated; NERC CIP restricts access to bulk electric system data; expect 4–8 week provisioning with OT security review | HIGH |
| PII density | Low–Medium — customer account and usage data has some PII; operational/grid data is non-PII but classified as critical infrastructure information (CII) | MEDIUM |
| Real-time data needs | Critical for grid operations (SCADA, EMS, DMS) and outage response; batch acceptable for demand forecasting, vegetation management, and asset planning | HIGH |

---

## Compliance & Regulatory

| Requirement | Default | Confidence |
|-------------|---------|------------|
| Primary regulations | NERC CIP (North America — bulk electric system), FERC (US — wholesale markets), state PUC regulations (US), Ofgem (UK), CERC/SERC (India) | HIGH |
| OT security standards | NERC CIP-003 through CIP-013 (cybersecurity), IEC 62351 (power systems security), NIST SP 800-82 (ICS security) | HIGH |
| Environmental compliance | EPA (US), CPCB/SPCB (India), EU ETS (emissions trading), Clean Air Act reporting | MEDIUM |
| Nuclear-specific | NRC (US), AERB (India), 10 CFR Part 73 (physical security) — extremely restrictive; AI in nuclear requires separate evaluation | HIGH |
| Data residency | Required for critical infrastructure data; grid topology and SCADA data rarely allowed outside sovereign jurisdiction | HIGH |
| Model explainability | High for grid reliability decisions and market bidding; medium for operational optimization | MEDIUM |
| Audit requirements | NERC CIP audit cycle (every 3 years); PUC rate case filings require documentation of AI-influenced operational decisions | HIGH |
| AI governance framework | ~20% have formal AI governance; most utilities are early in AI adoption; existing NERC CIP compliance frameworks may be extended | MEDIUM |

---

## Deployment Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Cloud vs On-Prem | Strongly on-prem or private cloud for OT and grid-critical workloads; public cloud acceptable for customer-facing, corporate IT, and non-CIP analytics | HIGH |
| Preferred cloud providers | Azure (dominant via utility partnerships), AWS (growing in renewables and analytics), GCP (less common) | MEDIUM |
| Multi-cloud | Uncommon — utilities prefer single-provider standardization; edge computing important for remote substations and generation sites | MEDIUM |
| Container platform | Nascent — many utilities still run VMs and bare-metal servers for OT; Kubernetes adoption growing for IT/analytics workloads | MEDIUM |
| CI/CD maturity | Low — OT change management is highly manual and conservative (NERC CIP change control); IT side has basic CI/CD | MEDIUM |

---

## Budget & Timeline

| Factor | Default | Confidence |
|--------|---------|------------|
| PoC budget range | $75K–$200K (NERC CIP compliance review adds overhead; may require on-site deployment) | MEDIUM |
| MVP budget range | $200K–$600K | MEDIUM |
| Production budget | $750K–$3M+ (grid-scale deployment, edge infrastructure at substations, and NERC CIP compliance are cost drivers) | MEDIUM |
| Timeline pressure | Rate case driven — utilities must justify AI spend in regulatory filings; storm season readiness deadlines for outage management | MEDIUM |
| Procurement cycle | 12–20 weeks for new vendor (critical infrastructure vendor review, NERC CIP supply chain risk assessment CIP-013); 4–8 weeks for existing vendor | HIGH |
| Decision process | VP Grid Operations + VP T&D + CIO/CTO + CISO + Regulatory Affairs + Procurement; NERC CIP compliance officer has veto | HIGH |

---

## Common GenAI Use Cases in Energy & Utilities

| Use Case | Complexity Tier | Pattern |
|----------|----------------|---------|
| Predictive grid maintenance (transformers, lines, switchgear) | Medium–Complex | Time-series ML + alerting agents |
| Energy demand forecasting | Medium | Time-series ML + weather data integration |
| Outage prediction and automated response coordination | Complex | Multi-agent workflows + GIS + weather data |
| Renewable energy output optimization (solar/wind) | Medium–Complex | ML forecasting + optimization agents |
| Smart meter analytics and anomaly detection (theft, faults) | Medium | Streaming ML + classification |
| Vegetation management (drone/satellite + vision AI) | Complex | Vision AI + GIS + work order agents |
| Emissions monitoring and reporting automation | Medium | RAG + data pipeline + report generation |
| Asset performance management | Medium–Complex | Time-series ML + digital twin + agents |
| Customer service and billing inquiry automation | Medium | RAG + single agent |
| Field crew dispatch and work order optimization | Medium | Agents + route optimization + RAG (asset knowledge) |

---

## Integration Landscape

| System Category | Common Systems | Integration Complexity |
|----------------|---------------|----------------------|
| SCADA / EMS / DMS | GE Digital (formerly Alstom), Schneider Electric (ADMS), Siemens Spectrum Power, ABB Ability, OSIsoft PI (AVEVA) | Very High — real-time, safety-critical, NERC CIP scope |
| DERMS (Distributed Energy) | Schneider Electric EcoStruxure, GE GridOS DERMS, AutoGrid | High — emerging standards, rapid evolution |
| GIS | Esri ArcGIS (dominant), Smallworld (GE), Oracle Utilities NMS | High — large geospatial datasets |
| Asset Management (EAM) | IBM Maximo, SAP PM, Oracle Utilities WAM | Medium–High |
| CIS / Billing | Oracle Utilities CCB, SAP IS-U, Hansen (now Milestone), Cayenta | High — legacy, complex rate structures |
| OMS (Outage Management) | Oracle Utilities NMS, Schneider Electric OMS, GE PowerOn | High — real-time, GIS-integrated |
| ADMS | Schneider Electric ADMS, GE GridOS, Survalent | Very High — grid-critical, real-time |

---

## Team Structure Preferences

| Factor | Default | Confidence |
|--------|---------|------------|
| Onshore preference | Very High — NERC CIP requires personnel risk assessment for BES cyber system access; all OT-touching roles must be background-checked and often US-based | HIGH |
| Offshore acceptance | Very limited — acceptable only for non-CIP IT development and analytics on de-identified data | HIGH |
| Background checks | Mandatory and extensive — NERC CIP personnel risk assessment (PRA), criminal background, sometimes MARSEC (maritime) for coastal facilities | HIGH |
| Dedicated resources | Strongly preferred — utility operations require deep domain knowledge (power systems engineering, grid operations) | HIGH |
| Client-side PO availability | VP Grid Operations or Director of T&D; heavily constrained by operational responsibilities; storm season availability drops significantly | MEDIUM |
| Governance expectations | Formal program governance; NERC CIP change management board; PUC regulatory reporting; seasonal readiness reviews | HIGH |

---

## Energy & Utilities-Specific Red Flags

- No NERC CIP compliance program or equivalent regulatory framework → cannot deploy AI on grid-critical systems
- Expecting public cloud deployment for SCADA/EMS/DMS workloads → architecture incompatible with critical infrastructure requirements
- No SCADA historian or time-series data platform → predictive maintenance and grid analytics have no data foundation
- Nuclear facility without separate AI evaluation pathway → regulatory complexity is an order of magnitude higher
- No GIS system or outdated asset records → vegetation management and outage prediction AI will produce unreliable results
- Expecting AI-driven autonomous grid control without human-in-the-loop → regulatory and safety showstopper
- Rate case filing deadline imminent with no prior PUC engagement on AI spend → budget approval risk
