# WBS Template — GenAI / Agentic AI Projects

## 9-Phase Work Breakdown Structure

| Phase | Effort % | Effort (PD) | Key Deliverables | Modified By |
|-------|---------|-------------|------------------|-------------|
| **1. Discovery & Strategy** | 10–15% | ___ | Business requirements, data assessment, feasibility, architecture selection, KPIs, roadmap | Agent |
| **2. Data Engineering** | 20–30% | ___ | Ingestion pipeline, cleaning, chunking, embedding generation, vector store setup, knowledge graph | Agent |
| **3. Prompt Engineering & Model Dev** | 15–25% | ___ | Prompt templates, system prompts, RAG pipeline, model selection, fine-tuning, guardrails | Agent |
| **4. Agent Orchestration** | 10–20% | ___ | Agent architecture, tool calling, memory management, multi-agent routing, HITL flows, error handling | Agent |
| **5. Integration & Development** | 10–15% | ___ | APIs, auth, backend integration, frontend/UI, webhooks, third-party services | Agent |
| **6. Testing & Evaluation** | 10–15% | ___ | Unit/integration tests, model eval, RAG eval, red-teaming, bias testing, performance, UAT | Agent |
| **7. Deployment & MLOps** | 5–10% | ___ | CI/CD, infra provisioning, containerization, model serving, monitoring, drift detection, rollback | Agent |
| **8. Change Management** | 3–5% | ___ | Training, documentation, support model, user adoption, feedback loops | Agent |
| **9. Project Management** | 5–8% | ___ | Planning, tracking, reporting, risk management, stakeholder communication, governance | Agent |
| **TOTAL** | **100%** | **___** | | Agent |

## Phase 1 — Discovery & Strategy (L2 Breakdown)

- [ ] Business requirements and use case definition
- [ ] Data landscape assessment
- [ ] Technical feasibility analysis
- [ ] Architecture and technology selection
- [ ] Compliance and governance requirements
- [ ] Success criteria and KPI definition
- [ ] Estimation and roadmap planning
- [ ] Stakeholder sign-off

## Phase 2 — Data Engineering (L2 Breakdown)

- [ ] Data source identification and access
- [ ] Extraction and ingestion pipeline
- [ ] Cleaning and transformation
- [ ] Labeling and annotation (if applicable)
- [ ] Document processing and chunking (for RAG)
- [ ] Embedding generation and vector store setup
- [ ] Knowledge graph construction (if applicable)
- [ ] Data validation and pipeline automation

## Phase 3 — Prompt Engineering & Model Dev (L2 Breakdown)

- [ ] Prompt design and template development
- [ ] System prompt architecture
- [ ] Few-shot / chain-of-thought engineering
- [ ] RAG retrieval pipeline
- [ ] Model selection and benchmarking
- [ ] Fine-tuning (if applicable)
- [ ] Model optimization (quantization, distillation)
- [ ] Guardrails and safety layer implementation

## Phase 4 — Agent Orchestration (L2 Breakdown)

- [ ] Agent architecture design
- [ ] Tool / function calling implementation
- [ ] Memory and state management
- [ ] Multi-agent communication and routing
- [ ] Decision logic and workflow orchestration
- [ ] Human-in-the-loop escalation flows
- [ ] Error handling and fallback strategies

## Phase 5 — Integration & Development (L2 Breakdown)

- [ ] API development
- [ ] Authentication and authorization
- [ ] Backend system integration
- [ ] Frontend / UI development
- [ ] Webhook and event integration
- [ ] Third-party service integration

## Phase 6 — Testing & Evaluation (L2 Breakdown)

- [ ] Unit and integration testing
- [ ] Model evaluation (accuracy, relevance, faithfulness)
- [ ] RAG evaluation (retrieval precision, context relevance)
- [ ] Red-teaming and adversarial testing
- [ ] Bias and fairness testing
- [ ] Performance and load testing
- [ ] Security testing
- [ ] UAT and regression test suite

## Phase 7 — Deployment & MLOps (L2 Breakdown)

- [ ] CI/CD pipeline
- [ ] Infrastructure provisioning
- [ ] Containerization
- [ ] Model serving and scaling
- [ ] Monitoring and observability setup
- [ ] Drift detection and alerting
- [ ] Logging and audit trail
- [ ] Rollback and version management

## Phase 8 — Change Management (L2 Breakdown)

- [ ] End-user training program
- [ ] Documentation (user guides, admin guides, runbooks)
- [ ] Support model definition
- [ ] User adoption program
- [ ] Feedback loop setup

## Phase 9 — Project Management (L2 Breakdown)

- [ ] Project planning and sprint setup
- [ ] Progress tracking and reporting
- [ ] Risk management
- [ ] Stakeholder communication
- [ ] Governance and change control
- [ ] Retrospectives and continuous improvement

## Notes

- Phase 4 (Agent Orchestration) effort is 0% for non-agentic projects — redistribute to Phases 2–3
- Effort percentages should sum to 100% and align with the total PD from the effort table
- Each L2 task can be decomposed to L3 during sprint planning
