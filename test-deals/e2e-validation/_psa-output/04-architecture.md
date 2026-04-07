# Solution Architecture — NovaPay Financial Services

<!-- Phase: 4 — Architecture Design -->
<!-- Agent: architect -->

| Field | Value |
|-------|-------|
| Engagement | NovaPay Financial Services — AI-Powered Financial Services Platform |
| Date | 2026-04-07 |
| SA | Solution Architect (PSA Agent) |
| Status | Draft |
| Cloud Platform | AWS (ap-southeast-1 primary, ap-northeast-1 DR) |
| Architecture Pattern | Hybrid: Agentic RAG + Single Agent + Tools + Fine-Tuning |

## Executive Summary

This architecture delivers NovaPay's three AI use cases — real-time fraud detection, intelligent customer support, and KYC/AML document processing — on a unified AWS-native platform. The design follows a 6-layer reference model (Infrastructure → Data → Model → Orchestration → Application → Security & Governance) with shared platform components across use cases to maximize reuse and minimize operational overhead.

Key architectural decisions: AWS Bedrock with Anthropic Claude as the enterprise LLM (Singapore region deployment for data residency); Strands Agents as the orchestration framework (AWS-native, serverless-first); Qdrant on EKS for vector search (cost-optimized, production-grade); Advanced RAG with hybrid search and cross-encoder reranking for the customer support knowledge base; and a 5-rail guardrails architecture using AWS Bedrock Guardrails + NeMo Guardrails for defense-in-depth.

The architecture prioritizes sub-200ms fraud detection latency through dedicated GPU inference with Redis feature store, achieves 99.95% uptime via multi-AZ deployment with automated failover, and enforces Singapore data residency through region-locked services with DLP controls. All components are auditable, explainable, and aligned with SOC 2 Type II, ISO 27001, EU AI Act, and MAS FEAT requirements.

---

## Layer 1 — Infrastructure

### Narrative

NovaPay's existing AWS footprint in Singapore (ap-southeast-1) is the foundation. The architecture leverages AWS-native services to minimize operational overhead and maximize integration with NovaPay's existing VPC, networking, and identity infrastructure. Tokyo (ap-northeast-1) serves as the disaster recovery region for business continuity.

Compute is tiered: GPU instances (p4d.24xlarge or g5.xlarge) for real-time fraud model inference with sub-200ms latency requirements, and standard compute (EKS on c6i/m6i instances) for the chatbot, document processing, and platform services. Amazon MSK provides managed Kafka compatible with NovaPay's existing event streaming infrastructure.

Storage follows a tiered model: S3 for document storage and model artifacts, RDS PostgreSQL for transactional data and audit logs, ElastiCache Redis for the fraud detection feature store, and EKS-hosted Qdrant for vector embeddings.

### Technology Selections

| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |
|----|-----------|---------------------|-----------|------------------------|-------------|
| TECH-01 | Cloud Platform | AWS (ap-southeast-1 + ap-northeast-1) | Client mandate; existing AWS infrastructure; Singapore data residency | Azure, GCP | Agent |
| TECH-02 | GPU Compute | AWS g5.xlarge (NVIDIA A10G) | Cost-effective GPU inference for fraud detection; sub-200ms latency achievable at ~100 TPS peak | p4d.24xlarge (overkill for volume), Inferentia2 (limited model support) | Agent |
| TECH-03 | Container Orchestration | Amazon EKS | Kubernetes-native; portable; supports GPU node pools and auto-scaling | ECS (less portable), Lambda (cold start issues for ML) | Agent |
| TECH-04 | Event Streaming | Amazon MSK | Managed Kafka compatible with NovaPay's existing Kafka infrastructure | Self-managed Kafka (operational overhead), Kinesis (different API) | Agent |
| TECH-05 | Object Storage | Amazon S3 | Document storage, model artifacts, audit log archives; S3 Object Lock for tamper-proof compliance | EFS (unnecessary for blob storage) | Agent |
| TECH-06 | Relational Database | Amazon RDS PostgreSQL | Transactional data, audit logs, configuration; existing NovaPay database skills | DynamoDB (not suited for complex queries), Aurora (cost premium) | Agent |
| TECH-07 | In-Memory Cache | Amazon ElastiCache Redis | Fraud detection feature store; sub-millisecond lookups for transaction context | Memcached (no persistence), DynamoDB DAX (DynamoDB-only) | Agent |

### Diagram

```mermaid
graph TB
    subgraph SG["AWS ap-southeast-1 (Singapore)"]
        subgraph EKS["Amazon EKS Cluster"]
            GPU["GPU Node Pool<br/>g5.xlarge"]
            CPU["CPU Node Pool<br/>c6i/m6i"]
        end
        MSK["Amazon MSK<br/>(Kafka)"]
        S3["Amazon S3<br/>(Documents + Models)"]
        RDS["RDS PostgreSQL<br/>(Audit + Config)"]
        REDIS["ElastiCache Redis<br/>(Feature Store)"]
    end
    subgraph TK["AWS ap-northeast-1 (Tokyo DR)"]
        DR["DR Standby"]
    end
    SG --> |"Cross-region replication"| TK
    EKS --> MSK
    EKS --> S3
    EKS --> RDS
    EKS --> REDIS
```

---

## Layer 2 — Data

### Narrative

The data layer handles three distinct data flows: (1) real-time transaction features for fraud detection stored in Redis with sub-millisecond access, (2) knowledge base embeddings for the customer support RAG pipeline stored in Qdrant, and (3) document ingestion and processing artifacts stored in S3 with metadata in PostgreSQL.

Vector search uses Qdrant deployed on EKS — chosen over Pinecone (cost at scale) and pgvector (performance ceiling at 5,000+ documents). Qdrant's Rust-based engine provides memory efficiency and advanced metadata filtering needed for namespace isolation across use cases (support KB vs compliance regulations vs product docs).

Embeddings use Cohere embed-v4 via AWS Bedrock for highest MTEB accuracy (65.2) with multimodal support, critical for document processing. BGE-M3 is the fallback for multilingual retrieval across the 5 APAC languages, deployed on EKS for self-hosted cost optimization.

The RAG pipeline uses Advanced RAG as the production baseline: hybrid search (BM25 + vector via Reciprocal Rank Fusion), cross-encoder reranking (top-50 → top-5), and Anthropic's contextual retrieval for pre-summarized chunks. This achieves the +15–30% retrieval accuracy over basic RAG needed for the 70% Tier-1 deflection target.

### Technology Selections

| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |
|----|-----------|---------------------|-----------|------------------------|-------------|
| TECH-08 | Vector Database | Qdrant (self-hosted on EKS) | Cost-optimized for 5,000+ FAQ + 200+ doc scale; advanced metadata filtering for namespace isolation; Rust-based memory efficiency | Pinecone (managed but higher cost), pgvector (performance ceiling), OpenSearch (overkill) | Agent |
| TECH-09 | Primary Embedding Model | Cohere embed-v4 (via Bedrock) | Highest MTEB score (65.2); multimodal support for document processing; 128K context window | OpenAI text-embedding-3-large (lower MTEB), Titan Embeddings (lower accuracy) | Agent |
| TECH-10 | Multilingual Embedding | BGE-M3 (self-hosted on EKS) | 100+ language support including all 5 APAC targets; Apache 2.0 license; dense+sparse+multi-vector for hybrid search | Cohere multilingual (API cost at volume), mBERT (lower accuracy) | Agent |
| TECH-11 | RAG Pattern | Advanced RAG (hybrid search + reranking) | Production baseline for 70% deflection target; +15-30% accuracy over basic RAG | Basic RAG (insufficient), GraphRAG (overkill for FAQ), Agentic RAG (used at orchestration layer) | Agent |
| TECH-12 | Cross-Encoder Reranker | Cohere Rerank v3 (via Bedrock) | Two-stage retrieval: bi-encoder top-50 → cross-encoder top-5; significant precision improvement | BGE Reranker (lower accuracy), no reranking (unacceptable for 70% target) | Agent |
| TECH-13 | Document Processing | Amazon Textract + custom models | OCR + entity extraction for KYC documents (passport, bank statement, utility bill); multi-format support | Google Document AI (not AWS), Azure Form Recognizer (not AWS) | Agent |
| TECH-14 | Knowledge Graph | N/A (deferred) | FAQ/product doc domain has low entity-relationship complexity; GraphRAG not justified for Phase 1 | Neo4j (viable for Phase 2 regulatory knowledge graph) | Agent |

### Diagram

```mermaid
graph LR
    subgraph Ingestion
        FAQ["5,000+ FAQs"] --> CHUNK["Chunking<br/>(512 tokens, 50 overlap)"]
        DOCS["200+ Product Docs"] --> CHUNK
        REGS["Compliance Regs"] --> CHUNK
    end
    subgraph Embedding
        CHUNK --> CTX["Contextual Enrichment<br/>(Anthropic method)"]
        CTX --> EMB["Cohere embed-v4"]
        CTX --> BEMB["BGE-M3<br/>(multilingual)"]
    end
    subgraph Storage
        EMB --> QD["Qdrant<br/>(Vector DB)"]
        BEMB --> QD
    end
    subgraph Retrieval
        Q["User Query"] --> HYB{"Hybrid Search"}
        HYB --> VEC["Vector Search"]
        HYB --> BM25["BM25 Keyword"]
        VEC --> RRF["Reciprocal Rank<br/>Fusion"]
        BM25 --> RRF
        RRF --> RERANK["Cohere Rerank v3<br/>(top-50 → top-5)"]
    end
    QD --> VEC
    RERANK --> LLM["Claude (Bedrock)"]
```

---

## Layer 3 — Model

### Narrative

The model layer uses a dual-track approach: AWS Bedrock with Anthropic Claude for generative AI tasks (chatbot, SAR drafting, explainability formatting) and custom ML models on SageMaker for fraud detection (ensemble of gradient-boosted trees + neural anomaly detector).

Anthropic Claude 3.5 Sonnet is the primary LLM, accessed via AWS Bedrock in the Singapore region — this satisfies the zero-data-retention requirement (REQ-026), SOC 2 compliance, and Singapore data residency. Claude 3.5 Haiku serves as the cost-optimized fallback for high-volume, lower-complexity tasks (intent classification, sentiment analysis).

Fine-tuning follows the Adaptation Ladder: start with prompt engineering + RAG (sufficient for EN/ZH), escalate to QLoRA fine-tuning only for Bahasa/Thai/Vietnamese financial domain vocabulary where base model accuracy plateaus. Fine-tuning uses SageMaker with anonymized/synthetic training data per REQ-026.

Fraud detection models are custom-trained: XGBoost for the primary scoring model (low latency, interpretable) and a PyTorch neural network for anomaly detection (captures complex patterns). Both served via SageMaker real-time endpoints with GPU instances for sub-200ms inference.

### Technology Selections

| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |
|----|-----------|---------------------|-----------|------------------------|-------------|
| TECH-15 | Primary LLM | Anthropic Claude 3.5 Sonnet (via AWS Bedrock) | Enterprise-grade privacy; zero data retention; SOC 2 certified; strong agentic capabilities; Singapore region available | GPT-4o (no Bedrock Singapore), Llama 3.1 (self-hosted overhead), Gemini (not AWS-native) | Agent |
| TECH-16 | Cost-Optimized LLM | Anthropic Claude 3.5 Haiku (via Bedrock) | High-volume tasks (intent classification, sentiment); 10x lower cost than Sonnet; acceptable quality for structured tasks | Titan Lite (lower quality), Mistral 7B (self-hosted overhead) | Agent |
| TECH-17 | Fraud Detection Model | XGBoost + PyTorch Neural Network (SageMaker) | XGBoost: low latency, SHAP-native explainability; Neural net: complex pattern detection; ensemble reduces false positives | Single model (higher FPR), third-party fraud SaaS (less customizable) | Agent |
| TECH-18 | Model Serving | SageMaker Real-Time Endpoints | GPU-backed inference with auto-scaling; multi-model endpoint support; native A/B testing | TorchServe on EKS (more ops overhead), Triton (overkill for volume) | Agent |
| TECH-19 | Fine-Tuning | SageMaker + QLoRA | 4-bit quantization reduces VRAM 4x; ~$10/run; sufficient for domain vocabulary adaptation | Full fine-tuning (cost prohibitive), DPO (not needed for vocabulary) | Agent |
| TECH-20 | Model Registry | MLflow + SageMaker Model Registry | Version tracking, A/B deployment, one-click rollback; MLflow for experiment tracking, SageMaker for production registry | Weights & Biases (cost), Neptune.ai (overkill) | Agent |

### Diagram

```mermaid
graph TB
    subgraph Bedrock["AWS Bedrock (Singapore)"]
        CLAUDE["Claude 3.5 Sonnet<br/>(Primary LLM)"]
        HAIKU["Claude 3.5 Haiku<br/>(Cost-Optimized)"]
        CEMB["Cohere embed-v4"]
        CRNK["Cohere Rerank v3"]
    end
    subgraph SageMaker["SageMaker Endpoints"]
        FRAUD["Fraud Ensemble<br/>(XGBoost + Neural)"]
        DOCAI["Document AI<br/>(Entity Extraction)"]
    end
    subgraph MLOps["Model Lifecycle"]
        MLFLOW["MLflow<br/>(Experiments)"]
        REG["SageMaker Registry<br/>(Production)"]
        CLARIFY["SageMaker Clarify<br/>(Bias Monitoring)"]
    end
    MLFLOW --> REG
    REG --> FRAUD
    REG --> DOCAI
    CLARIFY --> FRAUD
```

---

## Layer 4 — Orchestration

### Narrative

Orchestration uses Strands Agents (AWS-native) as the primary framework, selected for deep Bedrock integration and serverless-first design aligned with NovaPay's AWS mandate. Three distinct agent patterns serve the three use cases:

1. **Fraud Detection Agent** (Single Agent + Tools): A ReAct-pattern agent that receives transaction events from Kafka, invokes the fraud scoring model, applies business rules, generates SHAP explanations, and dispatches alerts. Sub-200ms budget constrains the agent to synchronous single-pass execution — no multi-turn reasoning.

2. **Customer Support Agent** (Agentic RAG): A Supervisor-Worker pattern where the supervisor agent classifies intent and routes to specialist workers: FAQ retrieval agent (RAG), product inquiry agent (RAG), escalation agent (human handoff), and sentiment monitoring agent. The supervisor decides retrieval strategy dynamically — which KB namespace, whether to decompose the query, and when to escalate.

3. **Document Processing Agent** (Sequential Pipeline): A fixed-order pipeline: document ingestion → OCR/extraction → entity validation → sanctions screening → classification → audit logging. Sequential pattern chosen because document processing has a deterministic workflow with no dynamic routing needed.

An LLM gateway (LiteLLM) provides unified access to Bedrock models with semantic caching (up to 95% cost reduction on repeated FAQ queries), automatic failover, and budget enforcement per use case.

### Technology Selections

| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |
|----|-----------|---------------------|-----------|------------------------|-------------|
| TECH-21 | Agent Framework | Strands Agents (AWS) | Deep Bedrock integration; serverless-first; native tool calling; aligns with AWS mandate | LangGraph (cloud-agnostic but no AWS advantage), CrewAI (rapid but less control) | Agent |
| TECH-22 | LLM Gateway | LiteLLM | 100+ provider support; semantic caching; budget controls; Python-native; broadest compatibility | Bifrost (Go, lower latency but less features), Portkey (commercial cost) | Agent |
| TECH-23 | Fraud Agent Pattern | ReAct (Single Agent) | Synchronous single-pass scoring within 200ms budget; tool calling for feature lookup, model invoke, alert dispatch | Supervisor-Worker (latency overhead), Plan-and-Execute (unnecessary for scoring) | Agent |
| TECH-24 | Support Agent Pattern | Supervisor-Worker (Agentic RAG) | Dynamic intent routing to specialist retrieval agents; supports escalation and multi-KB queries | Single agent (insufficient for 70% deflection), Swarm (less predictable) | Agent |
| TECH-25 | Document Agent Pattern | Sequential Pipeline | Deterministic KYC workflow; fixed processing order; clear HITL insertion points | Supervisor-Worker (unnecessary complexity), ReAct (non-deterministic for compliance) | Agent |
| TECH-26 | Memory Management | Redis (short-term) + DynamoDB (long-term) | Redis for conversation context (TTL-based); DynamoDB for persistent session history and audit | PostgreSQL (higher latency for session reads), S3 (not queryable) | Agent |

### Diagram

```mermaid
graph TB
    subgraph FraudAgent["Fraud Detection Agent"]
        TXN["Transaction Event<br/>(Kafka)"] --> FA["ReAct Agent<br/>(Strands)"]
        FA --> FS["Feature Store<br/>(Redis)"]
        FA --> FM["Fraud Model<br/>(SageMaker)"]
        FA --> SHAP["SHAP Explainer"]
        FA --> ALERT["Alert Dispatcher<br/>(Kafka)"]
    end
    subgraph SupportAgent["Customer Support Agent"]
        MSG["User Message"] --> SUP["Supervisor Agent"]
        SUP --> FAQW["FAQ Worker<br/>(RAG)"]
        SUP --> PRODW["Product Worker<br/>(RAG)"]
        SUP --> ESCW["Escalation Worker"]
        SUP --> SENTW["Sentiment Monitor"]
    end
    subgraph DocAgent["Document Processing Agent"]
        DOC["Document Upload"] --> INGEST["Ingestion"]
        INGEST --> OCR["OCR/Extract<br/>(Textract)"]
        OCR --> VALID["Entity Validation"]
        VALID --> SANC["Sanctions Check<br/>(World-Check)"]
        SANC --> CLASS["Classification"]
        CLASS --> AUDIT["Audit Log"]
    end
    LGW["LiteLLM Gateway"] --> FraudAgent
    LGW --> SupportAgent
    LGW --> DocAgent
```

---

## Layer 5 — Application

### Narrative

The application layer exposes three API patterns matched to use case requirements: synchronous REST for fraud detection (request-response within 200ms), SSE streaming for the customer support chatbot (real-time token streaming to frontend), and async webhook callbacks for document processing (long-running OCR/extraction jobs).

All APIs are served through Amazon API Gateway with OpenAPI 3.0 specifications, versioned endpoints, rate limiting, and API key management (REQ-022). The API gateway also handles Okta JWT validation for authenticated requests.

Human-in-the-loop patterns are critical for this BFSI deployment:
- **Approval Gates**: Fraud alerts above configurable thresholds require human confirmation before account freezes
- **Annotation Queues**: Document extractions below 95% confidence route to human reviewers via a review dashboard
- **Confidence-Based Escalation**: Chatbot conversations where intent confidence drops below 0.7 automatically escalate to human agents
- **Feedback Loops**: Thumbs up/down on chatbot responses feed the evaluation pipeline for continuous improvement

MCP (Model Context Protocol) is adopted for standardized tool integration across agents, enabling future extensibility for Phase 2 voice channel integration.

### Technology Selections

| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |
|----|-----------|---------------------|-----------|------------------------|-------------|
| TECH-27 | API Gateway | Amazon API Gateway | Native AWS; JWT validation; rate limiting; OpenAPI 3.0; usage plans for per-client throttling | Kong (self-managed), Apigee (GCP) | Agent |
| TECH-28 | Fraud API Pattern | Synchronous REST (FastAPI on EKS) | Sub-200ms response; request-response matches fraud scoring workflow | gRPC (unnecessary for single-service), GraphQL (not suited for scoring) | Agent |
| TECH-29 | Chat API Pattern | SSE Streaming (FastAPI on EKS) | Real-time token streaming for conversational UX; lower overhead than WebSocket for unidirectional stream | WebSocket (bidirectional unnecessary), polling (poor UX) | Agent |
| TECH-30 | Document API Pattern | Async REST + Webhooks | Long-running OCR jobs (5-30s); webhook callback on completion; status polling endpoint | Synchronous (timeout risk), WebSocket (overkill) | Agent |
| TECH-31 | HITL Dashboard | React + Next.js | Human review queue for document QA, fraud alert triage, chatbot escalation monitoring | Retool (vendor lock-in), custom Flask (slower to build) | Agent |
| TECH-32 | Interoperability | MCP (Model Context Protocol) | Standardized tool integration for agents; future-proof for Phase 2 voice channel | Custom tool protocol (non-standard), A2A (premature for single-vendor) | Agent |

### Diagram

```mermaid
graph TB
    subgraph APIs["API Layer"]
        APIGW["Amazon API Gateway<br/>(OpenAPI 3.0)"]
        APIGW --> FRAUD_API["Fraud API<br/>(REST sync)"]
        APIGW --> CHAT_API["Chat API<br/>(SSE stream)"]
        APIGW --> DOC_API["Document API<br/>(Async + Webhook)"]
    end
    subgraph HITL["Human-in-the-Loop"]
        DASH["Review Dashboard<br/>(React/Next.js)"]
        DASH --> APPROVE["Approval Gates"]
        DASH --> ANNOTATE["Annotation Queues"]
        DASH --> ESCALATE["Escalation Queue"]
    end
    FRAUD_API --> APPROVE
    CHAT_API --> ESCALATE
    DOC_API --> ANNOTATE
```

---

## Layer 6 — Security & Governance

### Narrative

Security follows defense-in-depth with the 5-rail guardrails pattern, layered identity controls, and comprehensive observability — critical for a BFSI deployment handling PII and financial transactions.

**Guardrails Architecture**: AWS Bedrock Guardrails handles input/output content filtering (blocks up to 88% harmful content) as the first defense layer. NVIDIA NeMo Guardrails provides dialog-level control via Colang DSL — enforcing conversation boundaries, topic restrictions (no investment advice), and compliance-aware responses. Together they implement the full 5-rail pattern: input → dialog → retrieval → execution → output.

**Identity**: Okta SSO (OIDC/SAML 2.0) for user authentication with RBAC engine (5+ roles: Admin, Fraud Ops Manager, Support Supervisor, Compliance Officer, Viewer). Service-to-service auth uses IAM roles with least-privilege policies. Private Link endpoints for Bedrock ensure LLM API calls never traverse the public internet.

**Evaluation**: DeepEval integrated into CI/CD pipelines for automated quality gates (faithfulness, hallucination detection, task completion). RAGAS for RAG-specific metrics (retrieval precision, answer relevancy). Human evaluation for high-stakes fraud detection and compliance decisions.

**Observability**: Langfuse (self-hosted on EKS) for LLM observability — chosen for data sovereignty (MIT license, all data stays in Singapore) over LangSmith (SaaS, data residency concerns). Traces every LLM call with cost, latency, and quality metrics. Integrated with existing Datadog for unified APM.

### Technology Selections

| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |
|----|-----------|---------------------|-----------|------------------------|-------------|
| TECH-33 | Input/Output Guardrails | AWS Bedrock Guardrails | Native Bedrock integration; blocks 88% harmful content; managed service reduces ops | Lakera Guard (commercial cost), LLM Guard (less integrated) | Agent |
| TECH-34 | Dialog Guardrails | NVIDIA NeMo Guardrails | Colang DSL for custom rail logic; conversation flow control; topic boundary enforcement | Guardrails AI (output-only), custom rules (maintenance burden) | Agent |
| TECH-35 | Authentication | Okta (OIDC/SAML 2.0) | Client mandate; existing identity provider; RBAC via Okta group sync | Azure AD (not client stack), AWS Cognito (duplicate of Okta) | Agent |
| TECH-36 | Network Security | AWS PrivateLink + WAF | Private connectivity to Bedrock (no public internet); WAF protects API endpoints | VPN (higher latency), public endpoints (security risk) | Agent |
| TECH-37 | LLM Observability | Langfuse (self-hosted on EKS) | MIT license; self-hosted for Singapore data residency; comprehensive trace visualization | LangSmith (SaaS, data residency risk), Opik (less mature), Datadog LLM (cost) | Agent |
| TECH-38 | CI/CD Evaluation | DeepEval | pytest-native; 14+ metrics; CI/CD pipeline integration for automated quality gates | RAGAS (used alongside for RAG-specific), Arize Phoenix (heavier setup) | Agent |
| TECH-39 | RAG Evaluation | RAGAS v0.4 | Purpose-built RAG metrics (retrieval precision, faithfulness, answer relevancy); complements DeepEval | DeepEval RAG metrics (less specialized) | Agent |
| TECH-40 | Bias Monitoring | SageMaker Clarify | Native SageMaker integration; demographic parity and equalized odds monitoring for fraud models | Fairlearn (requires custom integration), AI Fairness 360 (IBM, less AWS-native) | Agent |
| TECH-41 | Audit Logging | Amazon S3 (Object Lock) + RDS PostgreSQL | S3 Object Lock for tamper-proof long-term storage; PostgreSQL for queryable audit trail; immutable by design | DynamoDB (less query flexibility), Elasticsearch (overkill) | Agent |
| TECH-42 | Data Loss Prevention | AWS Macie + custom classification | Auto-detect and classify PII; enforce Singapore residency policy; alert on policy violations | Third-party DLP (additional vendor), manual classification (error-prone) | Agent |

### Diagram

```mermaid
graph LR
    INPUT["User Input"] --> IR["Input Rails<br/>(Bedrock Guardrails)"]
    IR --> DR["Dialog Rails<br/>(NeMo Guardrails)"]
    DR --> RR["Retrieval Rails<br/>(Relevance Filter)"]
    RR --> ER["Execution Rails<br/>(IAM + Tool Auth)"]
    ER --> LLM["LLM Processing<br/>(Claude via Bedrock)"]
    LLM --> OR["Output Rails<br/>(Bedrock + NeMo)"]
    OR --> RESP["Response"]
    OR --> AUDIT["Audit Log<br/>(S3 + PostgreSQL)"]
    LANGF["Langfuse"] --> LLM
    DEEP["DeepEval"] --> LLM
```

---

## Technology Selection Summary

| ID | Layer | Component | Selected Technology | Modified By |
|----|-------|-----------|---------------------|-------------|
| TECH-01 | Infrastructure | Cloud Platform | AWS (ap-southeast-1 + ap-northeast-1) | Agent |
| TECH-02 | Infrastructure | GPU Compute | AWS g5.xlarge (NVIDIA A10G) | Agent |
| TECH-03 | Infrastructure | Container Orchestration | Amazon EKS | Agent |
| TECH-04 | Infrastructure | Event Streaming | Amazon MSK | Agent |
| TECH-05 | Infrastructure | Object Storage | Amazon S3 | Agent |
| TECH-06 | Infrastructure | Relational Database | Amazon RDS PostgreSQL | Agent |
| TECH-07 | Infrastructure | In-Memory Cache | Amazon ElastiCache Redis | Agent |
| TECH-08 | Data | Vector Database | Qdrant (self-hosted on EKS) | Agent |
| TECH-09 | Data | Primary Embedding Model | Cohere embed-v4 (via Bedrock) | Agent |
| TECH-10 | Data | Multilingual Embedding | BGE-M3 (self-hosted on EKS) | Agent |
| TECH-11 | Data | RAG Pattern | Advanced RAG (hybrid search + reranking) | Agent |
| TECH-12 | Data | Cross-Encoder Reranker | Cohere Rerank v3 (via Bedrock) | Agent |
| TECH-13 | Data | Document Processing | Amazon Textract + custom models | Agent |
| TECH-14 | Data | Knowledge Graph | N/A (deferred) | Agent |
| TECH-15 | Model | Primary LLM | Anthropic Claude 3.5 Sonnet (via AWS Bedrock) | Agent |
| TECH-16 | Model | Cost-Optimized LLM | Anthropic Claude 3.5 Haiku (via Bedrock) | Agent |
| TECH-17 | Model | Fraud Detection Model | XGBoost + PyTorch Neural Network (SageMaker) | Agent |
| TECH-18 | Model | Model Serving | SageMaker Real-Time Endpoints | Agent |
| TECH-19 | Model | Fine-Tuning | SageMaker + QLoRA | Agent |
| TECH-20 | Model | Model Registry | MLflow + SageMaker Model Registry | Agent |
| TECH-21 | Orchestration | Agent Framework | Strands Agents (AWS) | Agent |
| TECH-22 | Orchestration | LLM Gateway | LiteLLM | Agent |
| TECH-23 | Orchestration | Fraud Agent Pattern | ReAct (Single Agent) | Agent |
| TECH-24 | Orchestration | Support Agent Pattern | Supervisor-Worker (Agentic RAG) | Agent |
| TECH-25 | Orchestration | Document Agent Pattern | Sequential Pipeline | Agent |
| TECH-26 | Orchestration | Memory Management | Redis (short-term) + DynamoDB (long-term) | Agent |
| TECH-27 | Application | API Gateway | Amazon API Gateway | Agent |
| TECH-28 | Application | Fraud API Pattern | Synchronous REST (FastAPI on EKS) | Agent |
| TECH-29 | Application | Chat API Pattern | SSE Streaming (FastAPI on EKS) | Agent |
| TECH-30 | Application | Document API Pattern | Async REST + Webhooks | Agent |
| TECH-31 | Application | HITL Dashboard | React + Next.js | Agent |
| TECH-32 | Application | Interoperability | MCP (Model Context Protocol) | Agent |
| TECH-33 | Security & Governance | Input/Output Guardrails | AWS Bedrock Guardrails | Agent |
| TECH-34 | Security & Governance | Dialog Guardrails | NVIDIA NeMo Guardrails | Agent |
| TECH-35 | Security & Governance | Authentication | Okta (OIDC/SAML 2.0) | Agent |
| TECH-36 | Security & Governance | Network Security | AWS PrivateLink + WAF | Agent |
| TECH-37 | Security & Governance | LLM Observability | Langfuse (self-hosted on EKS) | Agent |
| TECH-38 | Security & Governance | CI/CD Evaluation | DeepEval | Agent |
| TECH-39 | Security & Governance | RAG Evaluation | RAGAS v0.4 | Agent |
| TECH-40 | Security & Governance | Bias Monitoring | SageMaker Clarify | Agent |
| TECH-41 | Security & Governance | Audit Logging | Amazon S3 (Object Lock) + RDS PostgreSQL | Agent |
| TECH-42 | Security & Governance | Data Loss Prevention | AWS Macie + custom classification | Agent |

---

## Deployment Notes

### Environments

- **Development**: Single-AZ EKS cluster in ap-southeast-1; shared GPU instance; Qdrant single-node; Bedrock sandbox
- **Staging**: Multi-AZ EKS in ap-southeast-1; mirrors production topology at reduced scale; synthetic data only
- **Production**: Multi-AZ EKS in ap-southeast-1 (primary) + ap-northeast-1 (DR); dedicated GPU node pool; Qdrant 3-node cluster; full observability stack
- **DR**: Warm standby in Tokyo; RDS read replica; S3 cross-region replication; MSK MirrorMaker 2; RTO 15 min / RPO 5 min

### Scaling Considerations

- **Fraud Detection**: Horizontal pod autoscaling on GPU nodes; scale from 2 to 8 pods based on Kafka consumer lag; pre-warm for known peak periods (end-of-month, paydays)
- **Customer Support**: CPU-based auto-scaling; Bedrock handles LLM scaling transparently; Qdrant replica scaling for read throughput
- **Document Processing**: Queue-based scaling; SQS queue depth triggers EKS pod scaling; batch processing during off-peak hours for non-urgent KYC reviews
- **Cost guardrails**: LiteLLM budget enforcement per use case; Bedrock provisioned throughput for predictable fraud detection costs; spot instances for batch document processing

### Cost Optimization

- **Semantic caching**: LiteLLM caches repeated FAQ queries — estimated 40-60% cost reduction on support chatbot LLM calls
- **Model tiering**: Claude Haiku for intent classification and sentiment (10x cheaper than Sonnet); Sonnet reserved for complex generation
- **Spot instances**: Document processing batch jobs on EKS spot nodes (up to 70% savings)
- **Reserved capacity**: Bedrock provisioned throughput for fraud detection (predictable, discounted pricing)
- **Shared infrastructure**: 7 shared components across 3 use cases; estimated $150K-$200K savings vs isolated deployments
