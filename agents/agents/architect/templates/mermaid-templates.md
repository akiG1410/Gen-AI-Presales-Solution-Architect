# Mermaid Diagram Templates

Reusable Mermaid snippets for common GenAI/Agentic AI architecture patterns. Copy and adapt per engagement.

---

## 1. High-Level 6-Layer Architecture

```mermaid
graph TB
    subgraph Security["Security & Governance Layer"]
        GR[Guardrails] --> EVAL[Evaluation]
        EVAL --> MON[Monitoring & Observability]
        IAM[Identity & Access] --> GR
    end
    subgraph App["Application Layer"]
        UI[Frontend / Chat UI] --> API[API Gateway]
        API --> HITL[Human-in-the-Loop]
    end
    subgraph Orch["Orchestration Layer"]
        AG[Agent Framework] --> RAG[RAG Pipeline]
        AG --> TOOLS[Tool Calling]
        LGW[LLM Gateway] --> AG
    end
    subgraph Model["Model Layer"]
        LLM[LLM Provider] --> FT[Fine-Tuned Models]
        SLM[Small Language Models] --> LLM
    end
    subgraph Data["Data Layer"]
        VDB[(Vector DB)] --> EMB[Embedding Model]
        KG[(Knowledge Graph)] --> VDB
        DP[Data Pipeline] --> EMB
    end
    subgraph Infra["Infrastructure Layer"]
        CLOUD[Cloud Platform] --> GPU[GPU/TPU Compute]
        CLOUD --> STORE[Object Storage]
        NET[Networking] --> CLOUD
    end

    App --> Orch
    Orch --> Model
    Orch --> Data
    Model --> Infra
    Data --> Infra
    Security --> App
    Security --> Orch
```

---

## 2. RAG Pipeline (Advanced)

```mermaid
graph LR
    DOC[Documents] --> CHUNK[Chunking & Preprocessing]
    CHUNK --> CTXR[Contextual Enrichment]
    CTXR --> EMB[Embedding Model]
    EMB --> VDB[(Vector Store)]

    Q[User Query] --> QT[Query Transformation]
    QT --> HYB{Hybrid Search}
    HYB --> VEC[Vector Search]
    HYB --> BM25[BM25 Keyword Search]
    VEC --> RRF[Reciprocal Rank Fusion]
    BM25 --> RRF
    RRF --> RERANK[Cross-Encoder Reranking]
    RERANK --> CTX[Context Assembly]
    CTX --> LLM[LLM Generation]
    LLM --> GUARD[Output Guardrails]
    GUARD --> RESP[Response]
```

---

## 3. Multi-Agent Supervisor-Worker

```mermaid
graph TB
    USER[User Request] --> SUP[Supervisor Agent]
    SUP --> |delegates| A1[Specialist Agent 1]
    SUP --> |delegates| A2[Specialist Agent 2]
    SUP --> |delegates| A3[Specialist Agent 3]
    A1 --> |result| SUP
    A2 --> |result| SUP
    A3 --> |result| SUP
    SUP --> |final answer| USER

    A1 --> T1[Tool 1]
    A2 --> T2[Tool 2]
    A3 --> T3[Tool 3]

    MEM[(Shared Memory / State)] --> SUP
    SUP --> MEM
```

---

## 4. Agentic RAG Flow

```mermaid
graph TB
    Q[User Query] --> AGENT[Agent / Router]
    AGENT --> |needs info| RET[Retriever Tool]
    AGENT --> |needs action| ACT[Action Tool]
    AGENT --> |needs data| SQL[SQL Tool]
    RET --> VDB[(Vector DB)]
    VDB --> AGENT
    ACT --> EXT[External API]
    EXT --> AGENT
    SQL --> DB[(Database)]
    DB --> AGENT
    AGENT --> |confidence check| EVAL{Sufficient?}
    EVAL --> |no| AGENT
    EVAL --> |yes| GEN[Generate Response]
    GEN --> GUARD[Guardrails]
    GUARD --> RESP[Response to User]
```

---

## 5. Data Flow — Ingestion to Generation

```mermaid
graph LR
    subgraph Ingestion
        S1[Structured Data] --> ETL[ETL Pipeline]
        S2[Unstructured Docs] --> PARSE[Document Parser]
        S3[APIs / Feeds] --> STREAM[Stream Processor]
    end
    subgraph Processing
        ETL --> CLEAN[Clean & Transform]
        PARSE --> CHUNK[Chunk & Split]
        STREAM --> CLEAN
        CLEAN --> LABEL[Label / Annotate]
        CHUNK --> EMB[Generate Embeddings]
    end
    subgraph Storage
        EMB --> VDB[(Vector DB)]
        LABEL --> DW[(Data Warehouse)]
        EMB --> KG[(Knowledge Graph)]
    end
    subgraph Serving
        VDB --> RAG[RAG Pipeline]
        KG --> RAG
        DW --> DASH[Analytics Dashboard]
        RAG --> LLM[LLM]
        LLM --> APP[Application]
    end
```

---

## 6. Guardrails — 5-Rail Pattern

```mermaid
graph LR
    INPUT[User Input] --> IR[Input Rails]
    IR --> |safe| DR[Dialog Rails]
    IR --> |blocked| BLOCK1[Reject]
    DR --> RR[Retrieval Rails]
    RR --> ER[Execution Rails]
    ER --> LLM[LLM Processing]
    LLM --> OR[Output Rails]
    OR --> |safe| RESP[Response]
    OR --> |blocked| BLOCK2[Sanitize / Reject]
```

---

## 7. Deployment Topology

```mermaid
graph TB
    subgraph Production
        LB[Load Balancer] --> APP1[App Server 1]
        LB --> APP2[App Server 2]
        APP1 --> CACHE[Semantic Cache]
        APP2 --> CACHE
        CACHE --> LGW[LLM Gateway]
        LGW --> LLM1[Primary LLM]
        LGW --> LLM2[Fallback LLM]
    end
    subgraph Data
        VDB[(Vector DB Cluster)]
        PG[(PostgreSQL)]
        REDIS[(Redis)]
    end
    subgraph Monitoring
        OBS[Observability Platform]
        LOG[Log Aggregator]
        ALERT[Alert Manager]
    end
    APP1 --> VDB
    APP2 --> VDB
    APP1 --> PG
    APP1 --> REDIS
    Production --> Monitoring
```

## Usage Notes

- Replace placeholder names (Agent 1, Tool 1) with engagement-specific names
- Add `click` annotations for interactive diagrams if using Mermaid Live Editor
- For Claude.ai presentations, convert these to React/HTML interactive diagrams
- Keep diagrams focused — one concept per diagram, not everything in one
