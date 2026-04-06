# Architect Knowledge Base

> Detailed technology comparison tables and architecture patterns for GenAI/Agentic AI solutions, organized by the **6-Layer Architecture Reference Model**. This file contains the **"how it works and how options compare"** — for pattern/framework selection decision criteria, see `_psa/agents/solution-mapper/knowledge.md`.

---

## Table of Contents

1. [6-Layer Architecture Reference Model](#6-layer-architecture-reference-model)
2. [Layer 1 — Infrastructure](#layer-1--infrastructure)
3. [Layer 2 — Data](#layer-2--data)
   - [Vector Databases](#vector-databases)
   - [Embedding Models](#embedding-models)
   - [Knowledge Graphs](#knowledge-graphs)
   - [RAG Architecture Patterns](#rag-architecture-patterns)
4. [Layer 3 — Model](#layer-3--model)
   - [Cloud LLM Platform Comparison](#cloud-llm-platform-comparison)
   - [Open-Source Models for Self-Hosted Deployment](#open-source-models-for-self-hosted-deployment)
   - [Fine-Tuning Decision Hierarchy](#fine-tuning-decision-hierarchy)
5. [Layer 4 — Orchestration](#layer-4--orchestration)
   - [Multi-Agent Orchestration Patterns](#multi-agent-orchestration-patterns)
   - [LLM Gateways](#llm-gateways)
6. [Layer 5 — Application](#layer-5--application)
7. [Layer 6 — Security & Governance](#layer-6--security--governance)
   - [Guardrails Architecture](#guardrails-architecture)
   - [Evaluation Frameworks](#evaluation-frameworks)
   - [Observability](#observability)
   - [Identity & Network Security](#identity--network-security)

---

## 6-Layer Architecture Reference Model

Every GenAI/Agentic AI solution maps onto these 6 layers. Use this as the organizing structure for architecture diagrams and component selection.

| Layer | Scope | Key Decisions |
|---|---|---|
| **1. Infrastructure** | Compute (GPU/CPU), networking, container orchestration, storage | Cloud provider; GPU requirements |
| **2. Data** | Vector database, embedding model, knowledge graph, data pipeline, chunking strategy | Vector DB selection; embedding model; RAG pattern |
| **3. Model** | LLM platform, model size, fine-tuning approach, model serving | API vs self-hosted; fine-tuning decision |
| **4. Orchestration** | Agent framework, multi-agent pattern, LLM gateway, tool calling, memory management | Agent pattern; gateway selection |
| **5. Application** | API design (REST/SSE/WebSocket), HITL patterns, MCP/A2A protocols, frontend | API pattern; HITL requirements |
| **6. Security & Governance** | Guardrails, evaluation framework, observability, identity, network isolation | Guardrail tooling; evaluation approach |

### How to Use

1. For each requirement cluster, identify which layer it belongs to
2. Within that layer, use the comparison tables below to select specific components
3. For pattern/framework selection decision criteria (what to pick and why), see `_psa/agents/solution-mapper/knowledge.md`
4. Flag cross-layer dependencies (e.g., data residency affects both Layer 2 and Layer 1)

---

## Layer 1 — Infrastructure

### Accelerated Compute

| Hardware | Best For | Notes |
|---|---|---|
| **NVIDIA Blackwell (B200/B300)** | Massive-context inference | Latest generation, highest throughput |
| **NVIDIA H200** | Standard RAG workloads | Widely available, proven for production |
| **NVIDIA L40S** | Cost-effective edge inference | Lower power, smaller form factor |
| **AWS Trainium3** | Sovereign AI factories | AWS-specific, cost-optimized training |

### Networking

Intelligent fabrics like **Cisco Nexus Hyperfabric** optimize "east-west" traffic between compute nodes — critical for distributed inference and multi-model pipelines.

### Cloud-Agnostic Foundations

**Kubernetes-based** container orchestration + **API-first** design for portability across Azure, AWS, GCP. Avoid cloud-specific orchestration services when multi-cloud or exit strategy is a requirement.

---

## Layer 2 — Data

### Vector Databases

| Database | Best For | Key Differentiator | Scale |
|---|---|---|---|
| **Pinecone** | Enterprise SLAs | Fully managed, SOC2/HIPAA, zero-ops | Billions |
| **Weaviate** | Complex filtering | Native hybrid search (BM25 + vector), GraphQL API | Billions |
| **Qdrant** | Cost-sensitive workloads | Rust-based, memory efficient, advanced metadata filtering | Billions |
| **pgvector** | Teams with existing Postgres | Zero new infrastructure, PostgreSQL extension | ~100M vectors |
| **Milvus/Zilliz** | Massive scale | GPU acceleration, billion-vector optimized | Billions+ |
| **ChromaDB** | Prototyping only | Lightweight, easy setup | Millions |

**Cloud-Native Alternatives**: Azure AI Search (vector + hybrid), AWS OpenSearch Serverless, Google Vertex AI Vector Search (9.6ms P95 at billions scale).

### How to Select

- **Default choice for production**: Pinecone (managed) or Qdrant (self-hosted, cost-optimized)
- **Existing Postgres infrastructure**: pgvector avoids new infrastructure — viable up to ~100M vectors
- **Complex filtering needs**: Weaviate's native hybrid search excels when metadata filtering is heavy
- **Massive scale (billions+)**: Milvus/Zilliz with GPU acceleration
- **PoC/prototype only**: ChromaDB for fast iteration — do NOT use in production

### Embedding Models

| Model | MTEB Score | Pricing | Best For |
|---|---|---|---|
| **Cohere embed-v4** | 65.2 | $0.12/M tokens | Multimodal, 128K context, enterprise |
| **OpenAI text-embedding-3-large** | 64.6 | $0.13/M tokens | Configurable dimensions, broad compatibility |
| **BGE-M3** (open-source) | 63.0 | Free (Apache 2.0) | 100+ languages, dense+sparse+multi-vector |
| **Nomic Embed Text V2** | — | Free | MoE architecture, 8192 tokens |

**Fine-tuning embeddings** via LoRA yields **+10–30% domain accuracy gains**. Consider this when off-the-shelf embedding retrieval accuracy plateaus.

### How to Select

- **Default for enterprise**: Cohere embed-v4 (highest MTEB, multimodal, long context)
- **OpenAI ecosystem**: text-embedding-3-large with dimension reduction for cost optimization
- **Self-hosted / multilingual**: BGE-M3 (Apache 2.0, 100+ languages)
- **Budget-constrained prototyping**: Nomic Embed Text V2

### Knowledge Graphs

| Product | Best For | Ecosystem |
|---|---|---|
| **Neo4j** | Most widely adopted, rich ecosystem | Cloud-agnostic |
| **Amazon Neptune** | Bedrock integration | AWS |
| **Azure Cosmos DB Gremlin API** | Azure-native workloads | Azure |

Knowledge graphs complement vector databases for entity-relationship reasoning. Use when the domain has complex relationships between entities (e.g., organizational hierarchies, supply chains, regulatory frameworks).

### RAG Architecture Patterns

Evolution from basic to advanced — select based on accuracy requirements and budget:

| Pattern | Description | Performance | Cost | When to Use |
|---|---|---|---|---|
| **Basic RAG** | Embed → retrieve top-K → generate | 10–40% enterprise success | Low | PoC only; not production-ready |
| **Advanced RAG** | Hybrid search (BM25 + vector), reranking, query transformation | +15–30% retrieval accuracy | Medium | **2025 production baseline** |
| **GraphRAG** | LLM-generated knowledge graphs, community summaries | Multi-hop reasoning | 3–5× indexing cost | Complex entity relationships |
| **Agentic RAG** | LLM decides when/what to retrieve, which tools to use | Dynamic, adaptive | Variable | Tool-augmented workflows |
| **Corrective RAG** | Evaluates retrieved docs, triggers alternatives if insufficient | Self-correcting | Medium-High | High-accuracy requirements |
| **Adaptive RAG** | Classifies query complexity → selects optimal strategy | Optimized per query | Up to 4× cost reduction | Mixed-complexity workloads |

### Advanced RAG Components (2025 Production Baseline)

These components together form the recommended starting point for production RAG systems:

| Component | Technique | How It Works |
|---|---|---|
| **Hybrid Search** | Vector + BM25 | Reciprocal Rank Fusion combines semantic and keyword results |
| **Cross-Encoder Reranking** | Two-stage retrieval | Bi-encoder top-k=10–50 → cross-encoder top-n=3–5 for precision |
| **Query Transformation** | HyDE, multi-query | HyDE generates hypothetical document for better embedding match; multi-query decomposes complex questions |
| **Contextual Retrieval** | Anthropic's approach | Pre-summarize chunks with document context before embedding |

### How to Select RAG Pattern

- **PoC**: Basic RAG is acceptable for demonstration — but flag that production will require Advanced RAG
- **Production (default)**: Advanced RAG with hybrid search + reranking
- **Complex entity relationships**: GraphRAG (accept 3–5× indexing cost)
- **Tool-augmented workflows**: Agentic RAG where the LLM decides retrieval strategy
- **High-accuracy / regulated**: Corrective RAG for self-correcting retrieval
- **Mixed workloads**: Adaptive RAG routes queries to optimal pattern

---

## Layer 3 — Model

### Cloud LLM Platform Comparison

| Platform | Key Advantage | Models | Compliance | Best For |
|---|---|---|---|---|
| **Azure AI Foundry** | Exclusive GPT-4o access, 63% enterprise adoption | 1,700+ models, deep M365 integration | HIPAA, FedRAMP High, SOC 1/2/3 | Microsoft-ecosystem enterprises |
| **AWS Bedrock** | Multi-vendor marketplace, serverless | Claude, Titan, Llama, Mistral, Cohere | SOC, HIPAA, FedRAMP | Multi-model strategy, cost optimization |
| **Google Vertex AI** | Broadest fine-tuning suite | Gemini family + Model Garden | SOC 2, HIPAA | Advanced fine-tuning, GCP-native |
| **Anthropic Claude API** | 32% enterprise market share | Claude 3.5 Sonnet/Haiku, Agent SDK | SOC 2 | Agentic workflows, safety-first |

### How to Select

- **Azure mandate / Microsoft ecosystem**: Azure AI Foundry (largest model catalog, deepest enterprise integration)
- **Multi-model flexibility**: AWS Bedrock (serverless, pay-per-use across vendors)
- **Advanced fine-tuning needs**: Google Vertex AI (broadest fine-tuning tools)
- **Agentic AI / safety-critical**: Anthropic Claude API (purpose-built for agent workflows)
- **Multi-provider strategy**: Use an LLM Gateway (see Layer 4) for unified access

### Open-Source Models for Self-Hosted Deployment

| Model Family | Provider | Range | Strengths |
|---|---|---|---|
| **Llama 3.1/3.2** | Meta | 8B–405B | Largest open-source ecosystem, strong general-purpose |
| **Mistral/Mixtral** | Mistral AI | Various | European provenance, efficient MoE architecture |
| **Qwen 2.5** | Alibaba | Various | Strong multilingual, competitive benchmarks |
| **Gemma 2** | Google | Lightweight | Permissive license, good for edge/mobile |
| **Phi-3/4** | Microsoft | Compact SLMs | Edge inference, small footprint |

**Serving Frameworks**: **vLLM** (highest throughput), **TGI** (HuggingFace ecosystem), **Ollama** (local development).

### When to Self-Host

- Data sovereignty requirements prohibit cloud API calls
- Inference volume makes API costs prohibitive (typically >$10K/month in API spend)
- Need to fine-tune with proprietary data that cannot leave the network
- Edge/on-premise deployment with no reliable internet
- Regulatory requirement for full model control and auditability

### Fine-Tuning Decision Hierarchy

Climb this ladder only when a measurable ceiling is proven at the current level:

```
Start → Prompt Engineering (hours, negligible cost)
  └── Hit ceiling? → Add RAG (days, low-medium cost)
    └── Still insufficient? → Fine-tune with QLoRA (weeks, medium cost)
      └── Need maximum control? → Full fine-tuning / RLHF (months, high cost)
```

| Technique | What It Does | Cost | VRAM | When to Use |
|---|---|---|---|---|
| **QLoRA** | Base model quantized to 4-bit, LoRA adapters in 16-bit | ~$10 cloud GPU | 8GB for 8B model | **Recommended starting point** for fine-tuning; domain vocabulary, consistent format |
| **DPO** | Direct Preference Optimization — preference alignment without explicit reward model | Medium | Moderate | Aligning model behavior to human preferences |
| **RLHF/PPO** | Reinforcement Learning from Human Feedback — maximum control | High | Multi-GPU | Research-grade control; rarely justified in presales |

**Key Insight**: QLoRA cuts VRAM 4× so an 8B model trains in 8GB VRAM for ~$10 on a cloud GPU. This is the recommended starting point when fine-tuning is justified.

---

## Layer 4 — Orchestration

### Multi-Agent Orchestration Patterns

Select the architectural pattern based on workflow complexity. For framework selection (LangGraph vs CrewAI vs etc.), see `_psa/agents/solution-mapper/knowledge.md`.

| Pattern | How It Works | Best For |
|---|---|---|
| **Supervisor-Worker** | Central coordinator delegates to specialists | Content pipelines, research workflows |
| **Hierarchical** | Nested teams with supervisors managing specialist groups | Complex enterprise workflows |
| **Sequential Pipeline** | Fixed processing order, output → input chaining | Document processing chains |
| **Swarm** | Agents hand off based on expertise, no central coordinator | Dynamic customer service routing |
| **Plan-and-Execute** | Planner decomposes tasks → distributes to executors | Complex multi-step analysis |
| **ReAct** | Interleaved Reason → Act → Observe loop | General-purpose tool-augmented reasoning |

### How to Select Pattern

- **Default**: Start with a **single agent with tools** — add multi-agent only when truly needed
- **Predictable workflow**: Sequential Pipeline (simplest multi-agent pattern)
- **Specialized subtasks**: Supervisor-Worker (coordinator + specialists)
- **Large-scale enterprise**: Hierarchical (nested teams)
- **Dynamic routing**: Swarm (no central coordinator, agents self-route)
- **Complex planning**: Plan-and-Execute (upfront decomposition)
- **General-purpose**: ReAct (most flexible, interleaved reasoning)

**Guiding Principle**: Coordination overhead between agents is real and often underestimated. Every additional agent adds latency, error surface, and debugging complexity.

### LLM Gateways

A gateway sits between your application and LLM providers, providing unified access, routing, caching, and observability.

| Gateway | Overhead | Providers | Best For |
|---|---|---|---|
| **Bifrost** (Go) | ~11µs | Major providers | Performance-critical deployments |
| **LiteLLM** (Python) | Low | 100+ providers | Broadest compatibility |
| **Portkey** | Low | Major providers | Enterprise GDPR/HIPAA controls |

**Key Capabilities** (all three provide):
- Unified API normalization across providers
- Intelligent routing (cost/latency/quality-based)
- Automatic failover between providers
- Semantic caching (up to **95% cost reduction** for repeated queries)
- Budget enforcement per team/project
- OpenTelemetry observability integration

### When to Use a Gateway

- Multi-provider strategy (routing between Azure, AWS, Anthropic)
- Need failover between LLM providers for high availability
- Cost management via semantic caching and budget controls
- Centralized observability across all LLM calls
- **Not needed for**: Single-provider, low-volume PoC deployments

---

## Layer 5 — Application

### API Patterns

| Pattern | Protocol | When to Use |
|---|---|---|
| **Synchronous REST** | FastAPI / Express | Standard request-response; latency-tolerant |
| **SSE / WebSocket Streaming** | Server-Sent Events | Real-time token streaming to frontend |
| **Async Pub/Sub** | Message queues | Long-running tasks, decoupled processing |

### Interoperability Standards

| Standard | Purpose | Status |
|---|---|---|
| **Model Context Protocol (MCP)** | Emerging Linux Foundation standard for tool/context integration | Rapidly gaining adoption; enables standardized tool calling across frameworks |
| **Agent-to-Agent (A2A)** | Multi-agent interoperability protocol | Enables agents built with different frameworks to communicate |

### Human-in-the-Loop (HITL) Patterns

| Pattern | How It Works | When to Use |
|---|---|---|
| **Approval Gates** | Agent pauses before high-risk actions (financial transactions, external communications) | Any action with financial, legal, or reputational impact |
| **Annotation Queues** | Human review of flagged outputs for quality/compliance | Regulated industries, content moderation |
| **Feedback Loops** | Thumbs up/down feeding evaluation pipelines | Continuous model improvement |
| **Confidence-Based Escalation** | Automatic escalation when model confidence falls below threshold | High-autonomy systems needing a safety net |

---

## Layer 6 — Security & Governance

### Guardrails Architecture

**5-Rail Defense Pattern**: Apply defense-in-depth across the entire request lifecycle.

```
Input Rails → Dialog Rails → Retrieval Rails → Execution Rails → Output Rails
```

| Rail | Purpose |
|---|---|
| **Input Rails** | Validate and sanitize user input; detect prompt injection |
| **Dialog Rails** | Enforce conversation flow constraints and topic boundaries |
| **Retrieval Rails** | Filter and validate retrieved content before it enters context |
| **Execution Rails** | Control tool calling permissions and action authorization |
| **Output Rails** | Validate generated output for safety, accuracy, and compliance |

### Guardrail Tools

| Tool | Type | Key Capability | Benchmark |
|---|---|---|---|
| **NVIDIA NeMo Guardrails** | OSS (Apache 2.0) | Colang DSL, 5 rail types, dialog flow control | Configurable |
| **Guardrails AI** | OSS | Output validation, 20+ validators | Configurable |
| **Lakera Guard** | Commercial (Check Point) | Real-time AI firewall, sub-50ms latency | 98%+ prompt injection detection |
| **LLM Guard** | OSS (MIT) | 15 input + 20 output scanners | Self-hosted |
| **Azure AI Content Safety** | Cloud-native | Azure-integrated content filtering | Managed |
| **AWS Bedrock Guardrails** | Cloud-native | Blocks up to 88% harmful content | Managed |

### How to Select Guardrails

- **Maximum flexibility / OSS**: NVIDIA NeMo Guardrails (Colang DSL for custom rail logic)
- **Output validation focus**: Guardrails AI (20+ validators, easy integration)
- **Prompt injection defense**: Lakera Guard (98%+ detection, commercial)
- **Self-hosted / OSS**: LLM Guard (MIT license, comprehensive scanners)
- **Azure ecosystem**: Azure AI Content Safety
- **AWS ecosystem**: AWS Bedrock Guardrails
- **Production recommendation**: Layer multiple tools — e.g., Lakera Guard for input + NeMo Guardrails for dialog + Guardrails AI for output

### Evaluation Frameworks

| Framework | Metrics | Best For |
|---|---|---|
| **DeepEval** | 14+ (faithfulness, hallucination, task completion) | pytest integration, CI/CD pipelines |
| **RAGAS** v0.4 | RAG-specific + agent evaluation | RAG pipeline optimization |
| **Arize Phoenix** | OpenTelemetry-native, session-level | ML teams, OSS with enterprise upgrade path |

**LLM-as-Judge**: Scalable automated evaluation but exhibits **verbosity bias** and **self-preference**. Always validate judge alignment against human labels before relying on it for production evaluation.

### How to Select Evaluation

- **CI/CD integration**: DeepEval (pytest-native, easy to add to pipelines)
- **RAG-focused**: RAGAS (purpose-built metrics for retrieval + generation)
- **ML observability teams**: Arize Phoenix (OpenTelemetry, session tracking)
- **Production recommendation**: Combine DeepEval (CI/CD) + RAGAS (RAG-specific) + human evaluation for high-stakes decisions

### Observability

| Tool | Best For | Differentiator |
|---|---|---|
| **LangSmith** | LangChain/LangGraph teams | Deep LangChain integration, trace visualization |
| **Langfuse** | Self-hosted data control | 19K+ GitHub stars, MIT license |
| **Opik** | Performance-critical | 7–14× faster than Phoenix/Langfuse |
| **Datadog LLM Observability** | Enterprise APM teams | Unified with existing Datadog stack |

**Key Metrics to Track**:
- Token cost per request
- Latency: P50 / P95 / P99
- Retrieval precision and recall
- Faithfulness scores
- Error rates by category
- User satisfaction (thumbs up/down, CSAT)

### How to Select Observability

- **LangChain/LangGraph stack**: LangSmith (native integration)
- **Data sovereignty / self-hosted**: Langfuse (MIT, self-hosted)
- **Performance-critical / high-volume**: Opik (7–14× faster)
- **Existing Datadog**: Datadog LLM Observability (unified APM)

### Identity & Network Security

#### Identity (per cloud provider)

| Cloud | Service | Capability |
|---|---|---|
| **Azure** | Microsoft Entra Agent ID | Agent identity, RBAC, conditional access |
| **AWS** | IAM Roles | Fine-grained permission policies |
| **GCP** | Workload Identity | Service account federation |

#### Network Security

| Control | Purpose |
|---|---|
| **Private Link / PrivateLink / Private Service Connect** | Private connectivity to LLM endpoints (no public internet) |
| **Firewall egress control** | Restrict outbound connections from AI workloads |
| **WAF for API protection** | Protect AI API endpoints from abuse and attacks |

**Principle**: AI systems introduce novel attack surfaces — prompt injection, data poisoning, model extraction — beyond traditional security. Layer identity, network, and guardrail controls for defense-in-depth.
