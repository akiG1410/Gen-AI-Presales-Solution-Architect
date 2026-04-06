# RACI Matrix — GenAI / Agentic AI Projects

**R** = Responsible | **A** = Accountable | **C** = Consulted | **I** = Informed

**Rule**: Exactly one "A" per task. Under EU AI Act, AI systems can only be "Consulted" — never Accountable or Responsible.

## Discovery Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|----------|----------|-----------|----|----|-------|------------|----------|-------------|
| Business Requirements | A | C | I | I | I | I | I | R | C | R | Agent |
| Technical Feasibility | A | R | C | C | I | I | I | I | C | I | Agent |
| AI Risk Classification | A | C | I | I | I | I | I | I | R | A | Agent |

## Design Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|----------|----------|-----------|----|----|-------|------------|----------|-------------|
| Solution Architecture | A | R | C | C | C | I | C | I | C | I | Agent |
| Data Architecture | I | C | I | R | I | I | I | I | I | A | Agent |
| Test Strategy | A | I | C | I | I | R | I | I | C | I | Agent |

## Development Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|----------|----------|-----------|----|----|-------|------------|----------|-------------|
| Data Pipeline | A | C | I | R | I | I | I | I | I | I | Agent |
| Model Dev / Fine-tuning | A | C | R | I | C | I | I | I | I | I | Agent |
| Prompt Engineering | A | C | C | I | R | I | I | I | I | I | Agent |
| Agent Workflow | A | C | R | I | C | I | I | I | C | I | Agent |

## Testing Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|----------|----------|-----------|----|----|-------|------------|----------|-------------|
| Model Evaluation | A | I | C | I | I | R | I | I | I | I | Agent |
| Bias / Fairness Testing | I | I | C | I | I | C | I | I | R | A | Agent |
| UAT | A | I | I | I | I | C | I | R | I | R | Agent |

## Deployment Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|----------|----------|-----------|----|----|-------|------------|----------|-------------|
| Production Deployment | A | C | I | I | I | I | R | I | I | I | Agent |
| Go-Live Sign-Off | R | I | I | I | I | I | I | I | I | A | Agent |

## Hypercare Phase

| Activity | PM | SA | AI/ML Eng | Data Eng | Prompt Eng | QA | MLOps | BA/PO | Ethics Lead | Client PO | Modified By |
|----------|----|----|----------|----------|-----------|----|----|-------|------------|----------|-------------|
| Incident Resolution | A | I | R | I | I | I | R | I | I | I | Agent |
| Knowledge Transfer | A | R | R | R | R | R | R | R | R | I | Agent |
