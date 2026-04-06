# Component Mapping Template

## Requirements-to-Components Mapping

| ID | Req Cluster | Use Case | AI Pattern | Framework | Key Components | Architecture Layer | Shared? | Rationale | Modified By |
|----|-------------|----------|-----------|-----------|---------------|-------------------|---------|-----------|-------------|
| CM-01 | ___ | ___ | ___ | ___ | ___ | ___ | Y/N | ___ | Agent |

## AI Pattern Options

| Pattern | When to Use | Complexity | Typical Effort |
|---------|-------------|------------|---------------|
| Prompt Engineering Only | Simple Q&A, classification, generation with good base model performance | Simple | Low |
| RAG (Basic → Advanced) | Knowledge retrieval over proprietary data; answers must be grounded | Medium | Medium |
| Fine-Tuning | Consistent behavioral patterns at scale; <2% error rate needed | Complex | High |
| Single Agent + Tools | Task automation with external system interaction | Medium–Complex | Medium–High |
| Multi-Agent System | Complex workflows requiring specialization and handoffs | Complex–Very Complex | High |
| Hybrid (RAG + Agents) | Knowledge-grounded autonomous workflows | Very Complex | Very High |

## Framework Selection Quick Reference

| Framework | Best For | Ecosystem |
|-----------|----------|-----------|
| LangGraph | Maximum control, explicit state, cyclical graphs | Agnostic |
| CrewAI | Rapid role-based team deployment, built-in HITL | Agnostic |
| OpenAI Agents SDK | OpenAI-stack velocity | OpenAI |
| AutoGen/AG2 | Conversational multi-agent with human approval | Agnostic |
| Semantic Kernel | .NET/Microsoft ecosystem | Microsoft |
| Google ADK | GCP-native applications | Google |
| Strands Agents | Deep Bedrock integration | AWS |

## Shared Component Identification

| ID | Component | Used By (Use Cases) | Discount Eligible | Est. Savings | Modified By |
|----|-----------|--------------------|--------------------|-------------|-------------|
| SC-01 | ___ | ___ | Y/N | ___% | Agent |

**Rule**: Apply 15–30% shared component discount on subsequent use cases sharing infrastructure (vector DB, auth, monitoring).

## Technology Constraints Acknowledged

| Constraint | Source | Impact on Selection |
|------------|--------|-------------------|
| ___ | Client / Regulatory / Internal | ___ |
