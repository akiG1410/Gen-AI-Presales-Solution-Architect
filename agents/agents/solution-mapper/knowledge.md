# Solution Mapper Knowledge Base

> Decision frameworks for selecting the right AI patterns, frameworks, and components for each requirement cluster. This file contains the **"what to pick and why"** — for detailed technology comparison tables, see `_psa/agents/architect/knowledge.md`.

---

## Pattern Selection Decision Tree

Follow this escalation ladder. Always start at the simplest viable approach and climb ONLY when a measurable ceiling is proven at the current level:

```
1. Prompt Engineering (hours, negligible cost)
   └── Hit accuracy/consistency ceiling? →
2. RAG — Retrieval-Augmented Generation (days, low-medium cost)
   └── Still insufficient with Advanced RAG? →
3. Fine-Tuning with QLoRA (weeks, medium cost)
   └── Need maximum control or specialized behavior? →
4. Single Agent with Tools (weeks, medium cost)
   └── Workflow too complex for one agent? →
5. Multi-Agent System (months, high cost)
```

### When to Use Each Pattern

| Pattern | Choose When | Do NOT Choose When | Typical Effort |
|---|---|---|---|
| **Prompt Engineering** | Task is well-defined, model already knows the domain, output format is predictable | Domain knowledge is proprietary or model hallucinates on specifics | Hours–days |
| **RAG** | Proprietary/current data needed, domain-specific knowledge, grounding required | Data is unstructured/noisy with no clear chunks, or latency is <100ms critical | Days–weeks |
| **Fine-Tuning** | Consistent style/format needed, domain vocabulary is specialized, RAG retrieval accuracy plateaus | Data changes frequently (fine-tuned models are frozen), or <1,000 training examples available | Weeks |
| **Single Agent** | Workflow requires tool use (APIs, DBs, code execution), multi-step reasoning, dynamic decisions | Task is purely generative with no external actions needed | Weeks |
| **Multi-Agent** | Complex workflows spanning multiple domains, concurrent subtasks, different expertise needed per step | Single agent with tools can handle it — multi-agent adds coordination overhead | Months |

### The Adaptation Ladder (Critical Principle)

Start with the cheapest lever. Climb only when a **measurable ceiling** is proven at the current level — not when someone assumes the next level will be better.

| Rung | Cost | Time | VRAM/Compute | Evidence to Climb |
|---|---|---|---|---|
| Prompt Engineering | ~$0 | Hours | None | Accuracy below target despite prompt optimization |
| RAG (Basic → Advanced) | Low–Medium | Days–Weeks | Minimal | Retrieval accuracy >80% but generation accuracy below target |
| Fine-Tuning (QLoRA) | ~$10 cloud GPU | 1–2 Weeks | 8GB for 8B model | Domain-specific vocabulary or format not captured by RAG |
| Full Fine-Tuning / RLHF | High | Months | Multi-GPU | Research-grade control needed; rarely justified in presales |

**Anti-Pattern**: Jumping to fine-tuning because "the model doesn't know our domain" when RAG with proper chunking and retrieval would solve it at 10x lower cost.

---

## RAG vs Fine-Tuning vs Agents — Decision Criteria

| Decision Factor | RAG | Fine-Tuning | Agents |
|---|---|---|---|
| **Primary purpose** | Ground model in current/proprietary data | Teach model new behavior, style, or vocabulary | Enable model to take actions and use tools |
| **Data freshness** | Real-time (data can be updated without retraining) | Frozen at training time | Real-time (retrieves and acts on live data) |
| **Data volume needed** | 10s–1000s of documents | 1,000–100,000+ training examples | N/A (agents use tools, not training data) |
| **Latency overhead** | +100–500ms per retrieval step | None (baked into model weights) | Variable (depends on tool call chain) |
| **Cost profile** | Vector DB hosting + embedding calls | Training compute (one-time) + serving | LLM API calls per tool-use step |
| **Best for** | Knowledge assistants, document Q&A, search augmentation | Consistent formatting, domain jargon, classification | Workflow automation, multi-step processes, system integration |
| **Combinable?** | Yes — RAG + Fine-Tuning, RAG + Agents are common | Yes — fine-tuned model can be the agent's LLM | Yes — agents can use RAG as a tool |

**Common Combinations**:
- **RAG + Single Agent**: Agent decides when to retrieve and from which knowledge base (Agentic RAG)
- **Fine-Tuned Model + RAG**: Fine-tuned model generates better domain responses, grounded by RAG retrieval
- **Multi-Agent + RAG**: Different agents with different RAG knowledge bases for different domains

---

## 7-Framework Selection Matrix

Select the orchestration framework based on the client's ecosystem and technical requirements:

| Framework | Best For | Key Differentiator | Ecosystem Alignment |
|---|---|---|---|
| **LangGraph** | Maximum control, complex state machines | Explicit state management, cyclical graphs | Cloud-agnostic |
| **CrewAI** | Rapid role-based multi-agent deployment | Built-in HITL, role abstraction, easy setup | Cloud-agnostic |
| **OpenAI Agents SDK** | OpenAI-stack velocity | Replaced Swarm (March 2025), tight GPT integration | OpenAI ecosystem |
| **AutoGen/AG2** | Conversational multi-agent workflows | Human approval flows, Microsoft research backing | Microsoft/Azure |
| **Semantic Kernel** | .NET/Microsoft enterprise applications | C#/Python SDK, deep Azure integration | **Azure** (primary) |
| **Google ADK** | GCP-native AI applications | Deep Vertex AI integration, Google Cloud services | **GCP** (primary) |
| **Strands Agents** (AWS) | AWS Bedrock integration | Native Bedrock, serverless-first design | **AWS** (primary) |

### Quick Selection Guide

```
Client has Azure mandate?     → Semantic Kernel (or AutoGen for conversational)
Client has AWS mandate?       → Strands Agents
Client has GCP mandate?       → Google ADK
Client is cloud-agnostic?     → LangGraph (max control) or CrewAI (faster setup)
Client wants OpenAI stack?    → OpenAI Agents SDK
Client needs rapid prototype? → CrewAI
```

### Guiding Principle
Start with a **single agent with tools**. Add multi-agent orchestration only when workflow complexity genuinely requires it — coordination overhead between agents is real and often underestimated.

---

## Component Taxonomy by Architecture Layer

Use this as a mapping guide when assigning requirements to architecture layers. For detailed technology comparisons within each layer, see `_psa/agents/architect/knowledge.md`.

| Layer | Components to Map | Key Decision |
|---|---|---|
| **1. Infrastructure** | Compute (GPU/CPU), networking, container orchestration, storage | Cloud provider selection; GPU requirements |
| **2. Data** | Vector database, embedding model, knowledge graph, data pipeline, chunking strategy | Vector DB selection; embedding model choice |
| **3. Model** | LLM platform, model size, fine-tuning approach, model serving | API vs self-hosted; fine-tuning decision |
| **4. Orchestration** | Agent framework, multi-agent pattern, LLM gateway, tool calling, memory management | Framework selection; agent pattern choice |
| **5. Application** | API design (REST/SSE/WebSocket), HITL patterns, MCP/A2A protocols, frontend | API pattern; HITL requirements |
| **6. Security & Governance** | Guardrails, evaluation framework, observability, identity, network isolation | Guardrail tooling; evaluation approach |

### How to Use
1. For each requirement cluster from Phase 2, identify which architecture layer it belongs to
2. Within that layer, identify the specific components needed
3. For each component, apply the pattern selection decision tree above to determine the approach
4. Flag cross-layer dependencies (e.g., data residency requirement affects both Data layer and Infrastructure layer)

---

## Shared Component Identification Rules

For multi-use-case projects, identify components that can be shared across use cases to apply the **15–30% discount** on subsequent use cases.

### Typically Shared Components

| Component | Sharing Pattern | Discount Range |
|---|---|---|
| **Vector Database** | Single instance, multiple collections/namespaces | 20–30% on 2nd+ use case data layer |
| **LLM Gateway** | Centralized routing, caching, rate limiting | 25–30% on 2nd+ use case model layer |
| **Auth/Identity** | SSO, RBAC, service accounts | 20–25% on 2nd+ use case |
| **Monitoring/Observability** | Centralized dashboards, alerting | 20–25% on 2nd+ use case |
| **CI/CD Pipeline** | Shared MLOps infrastructure | 15–20% on 2nd+ use case |
| **Guardrails** | Shared input/output rail configuration | 15–20% on 2nd+ use case |

### Rules
- The **first use case** bears the full platform buildout cost — no discount applies
- Discount applies to the 2nd and subsequent use cases that reuse the shared component
- Discount is **15%** minimum (CI/CD only) to **30%** maximum (shared vector DB + gateway)
- If use cases have different compliance requirements (e.g., one HIPAA, one not), shared components may need isolation — reduce discount to 10–15%
- Log shared component assumptions with the specific discount percentage applied

### When NOT to Share
- Different data residency requirements across use cases
- Different compliance levels requiring isolated environments
- Use cases with conflicting latency/throughput requirements
- Different teams with no shared governance model
