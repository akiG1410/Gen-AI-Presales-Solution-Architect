<p align="center">
  <img src="https://img.shields.io/badge/agents-8-blueviolet?style=for-the-badge" alt="8 Agents"/>
  <img src="https://img.shields.io/badge/skills-14-blue?style=for-the-badge" alt="14 Skills"/>
  <img src="https://img.shields.io/badge/verticals-6-green?style=for-the-badge" alt="6 Industry Verticals"/>
  <img src="https://img.shields.io/badge/knowledge-1700+_lines-orange?style=for-the-badge" alt="1700+ Knowledge Lines"/>
  <img src="https://img.shields.io/badge/license-MIT-brightgreen?style=for-the-badge" alt="MIT License"/>
</p>

<h1 align="center">PSA Agent</h1>
<h3 align="center">Presales Solution Architect for GenAI &amp; Agentic AI</h3>

<p align="center">
  An open-source multi-agent framework that turns an RFP into a complete Solution Plan.<br/>
  8 specialized AI agents. 14 slash commands. Zero presales burnout.<br/><br/>
  <code>Clone → Init → Qualify → Architect → Estimate → Ship.</code>
</p>

---

## Why This Exists

Every Solutions Architect knows the drill. An RFP lands at 4 PM Friday. 200 pages. Response due Thursday.

You need to qualify the deal, shred the RFP into structured requirements, map them to GenAI components, architect a 6-layer solution, estimate effort in person-days, staff the team, and generate a 14-section Solution Plan — complete with risk register, RACI matrix, and governance framework.

You do this manually. Every single deal. From scratch.

There are hundreds of AI agent frameworks that help developers *build* software. **None that help Solutions Architects *sell* it.**

PSA Agent changes that.

---

## What This Is

PSA Agent is a **multi-agent presales automation framework** purpose-built for enterprise GenAI and Agentic AI engagements. It runs inside [Claude Code](https://docs.anthropic.com/en/docs/claude-code) as an installable AI team — 7 specialized agents coordinated by an orchestrator, each loaded with deep process knowledge drawn from **60+ authoritative sources** (McKinsey, BCG, Gartner, Deloitte, and major technology vendors).

You clone it per deal. You init it. You feed it an RFP. It works.

```
RFP lands → /psa-qualify → /psa-analyze-rfx → /psa-strategize → /psa-discovery
          → /psa-map-solution → /psa-architect → /psa-estimate → /psa-staff
          → /psa-generate-sp → ✅ Complete Solution Plan
```

Each phase produces a structured Markdown deliverable. Each phase feeds the next. The entire pipeline is **traceable, auditable, and repeatable**.

---

## Quick Start

**Prerequisites:** Git + [Claude Code](https://docs.anthropic.com/en/docs/claude-code)

```bash
# 1. Create your deal folder and clone the framework into it
mkdir acme-genai-rfp && cd acme-genai-rfp
git clone https://github.com/akiG1410/Gen-AI-Presales-Solution-Architect.git _psa

# 2. Open in Claude Code
claude

# 3. Initialize the workspace
/psa-init

# 4. Drop your RFP into _psa-inputs/ and start
/psa-qualify
```

No npm. No pip. No API keys. No Docker. No YAML configs.

Type `/psa-help` at any point — it tells you exactly where you are and what to do next.

---

## The Agent Team

| Phase | Agent | What It Does | Command |
|:-----:|-------|-------------|:-------:|
| 1 | **Qualifier** | Deal-killer screening → AI maturity assessment → MEDDPICC-AI scoring → Go/No-Go scorecard | `/psa-qualify` |
| 2 | **Requirements Analyst** | RFP shredding → 13-field extraction → 10-category taxonomy → compliance matrix → win themes | `/psa-analyze-rfx` |
| 2b | **Win Strategist** | SWOT analysis → competitive positioning → win theme refinement → Challenger Sale narrative → deal risk assessment | `/psa-strategize` |
| 3 | **Solution Mapper** | Requirements → component mapping → pattern selection (RAG vs. agents vs. fine-tuning) | `/psa-map-solution` |
| 4 | **Architect** | 6-layer architecture design → technology selections → Mermaid diagrams | `/psa-architect` |
| 5 | **Estimator** | Complexity scoring → effort multipliers → 9-phase WBS → person-day calculations | `/psa-estimate` |
| 6 | **Staffing Planner** | Role definitions → FTE allocation → onshore/offshore ratios → ramp-up schedule | `/psa-staff` |
| 7 | **SP Generator** | 14-section Solution Plan → risk register → RACI matrix → governance framework | `/psa-generate-sp` |

### Cross-Cutting Intelligence

| Component | What It Does |
|-----------|-------------|
| **Orchestrator** | Routes phases, manages shared state, runs change impact analysis when inputs shift mid-deal |
| **Assumption Engine** | Fills information gaps with industry-calibrated defaults instead of hallucinating — every assumption logged with confidence score |
| **Discovery Gate** | Aggregates low-confidence assumptions and generates prioritized client questions ranked by solution impact |
| **Industry Profiles** | Pre-calibrated defaults for 6 verticals: BFSI, Healthcare, Retail, Manufacturing, Telecom, Energy & Utilities |

---

## Architecture

### Per-Deal Installation Model

Every deal gets its own self-contained workspace. No shared state between deals. No cross-contamination.

```
your-deal-folder/
│
├── _psa/                    # Framework (cloned from this repo — read-only at runtime)
│   ├── ORCHESTRATOR.md      # Master router — agent registry, phase logic, global rules
│   ├── skills/              # 14 psa-* slash command definitions
│   ├── agents/              # 8 agent folders (SKILL.md + knowledge.md + templates/)
│   └── shared/              # Assumption engine, discovery gate, industry profiles
│
├── _psa-inputs/             # YOUR docs — drop RFPs, emails, CRM extracts here
│   └── (rfp.pdf, client-qa.md, etc.)
│
├── _psa-state/              # Working state (auto-managed)
│   ├── engagement-context.md
│   ├── assumptions-log.md
│   └── change-log.md
│
└── _psa-output/             # Deliverables — one Markdown file per phase
    ├── 01-qualification.md
    ├── 02-requirements.md
    ├── 02a-compliance-matrix.md
    ├── 02b-win-strategy.md
    ├── 03-component-mapping.md
    ├── 04-architecture.md
    ├── 05-estimation.md
    ├── 06-staffing.md
    ├── 07-solution-plan.md
    └── diagrams/
```

### Context Isolation

When you type `/psa-estimate`, Claude Code loads **only** the estimator's knowledge, templates, and the architecture output it depends on. It does not load qualification frameworks, staffing tables, or any other agent's knowledge. Each agent gets a focused, token-efficient context window.

### How Assumptions Work

Real-world RFPs are incomplete. The Assumption Engine fills gaps with industry-calibrated defaults and logs every assumption with a confidence level (High / Medium / Low).

Run `/psa-discovery` to generate prioritized client questions from low-confidence assumptions. When answers arrive, drop them in `_psa-inputs/` and run `/psa-feed-answers` — the orchestrator identifies which phases need re-running.

---

## Full Command Reference

| Command | Purpose |
|---------|---------|
| `/psa-init` | Scaffolds the deal workspace — creates directories, captures engagement context |
| `/psa-help` | Status check — what's done, what's pending, what to do next |
| `/psa-status` | Metrics dashboard — qualification score, requirement count, effort estimate, team size |
| `/psa-qualify` | **Phase 1** — deal-killer screening through Go/No-Go scorecard |
| `/psa-analyze-rfx` | **Phase 2** — RFP document shredding into structured requirements + compliance matrix |
| `/psa-strategize` | **Phase 2b** — win strategy, competitive positioning, SWOT, Challenger Sale narrative |
| `/psa-discovery` | Generates prioritized client questions from low-confidence assumptions |
| `/psa-feed-answers` | Ingests client Q&A responses and runs change impact analysis |
| `/psa-map-solution` | **Phase 3** — maps requirements to GenAI/Agentic AI components and patterns |
| `/psa-architect` | **Phase 4** — 6-layer architecture narrative with Mermaid diagrams |
| `/psa-estimate` | **Phase 5** — complexity scoring, WBS, effort in person-days |
| `/psa-staff` | **Phase 6** — FTE plan with roles, ratios, and ramp-up schedule |
| `/psa-generate-sp` | **Phase 7** — assembles the complete 14-section Solution Plan |
| `/psa-change-impact` | Re-analyzes downstream phases when inputs change mid-cycle |

---

## What Makes This Different

### It's not a prompt library
Each agent carries structured `knowledge.md` files with quantitative scoring matrices, decision trees, benchmarks, and fillable templates — sourced from 60+ authoritative references. The Qualifier runs a 5-point deal-killer screening, a 6-dimension AI maturity assessment, and a MEDDPICC-AI scorecard with weighted scoring. The Estimator uses a 7-dimension complexity matrix with calibrated base effort ranges across 10 task categories.

### It's not a chatbot
It's a pipeline. Phase 2's output feeds Phase 3. Phase 4's output feeds Phase 5. Run the full chain or stop at any phase. Re-run individual phases when inputs change. The orchestrator tracks state and tells you what's stale.

### It's not locked to any cloud or stack
The knowledge covers LangGraph, CrewAI, AutoGen, Semantic Kernel, Google ADK, AWS Strands, and OpenAI Agents SDK. The Architect agent selects frameworks based on the engagement's requirements — not vendor preference. Cloud-agnostic. Stack-agnostic.

### It's not org-specific
Estimation uses industry-standard methodologies (analogy, parametric, expert judgment, three-point) — not proprietary rate cards. Organizations can fork and replace knowledge files with their own methodologies. The agent contracts stay the same.

---

## Industry Profiles

The Assumption Engine ships with calibrated defaults for the top 6 GenAI/Agentic AI adopter verticals:

| Vertical | Key Dimensions |
|----------|---------------|
| **BFSI** | Regulatory complexity, data maturity, compliance frameworks (SOC2, PCI-DSS) |
| **Healthcare** | HIPAA/HITECH, clinical workflows, interoperability (HL7 FHIR), FDA considerations |
| **Retail** | Customer data platforms, supply chain AI, personalization engines, PCI compliance |
| **Manufacturing** | OT/IT convergence, quality systems (ISO), predictive maintenance, SCADA integration |
| **Telecom** | BSS/OSS modernization, network optimization, subscriber analytics, 5G edge compute |
| **Energy & Utilities** | SCADA/ICS security, grid modernization, NERC CIP compliance, sustainability analytics |

When the Assumption Engine encounters an information gap, it loads the relevant profile and applies calibrated defaults rather than generic guesses — then logs the assumption for SA review.

---

## Customization

PSA Agent is designed to be forked. The most common customization points:

| Customize | File | Use Case |
|-----------|------|----------|
| Estimation methodology | `agents/estimator/knowledge.md` | Replace with your org's rate cards and estimation approach |
| Industry defaults | `shared/industry-profiles/*.md` | Add verticals or tune assumptions for your market |
| Solution Plan format | `agents/solution-plan-generator/templates/` | Match your org's SP structure and sections |
| Qualification criteria | `agents/qualifier/knowledge.md` | Adjust scoring weights for your pursuit strategy |
| Architecture patterns | `agents/architect/knowledge.md` | Add preferred tech stacks or reference architectures |

The framework is read-only at runtime — customizations live in your fork, not in the deal folder.

---

## Who This Is For

- **Solutions Architects** responding to GenAI/Agentic AI RFPs at consulting firms and GSIs
- **Presales Engineers** who need to produce Solution Plans faster without sacrificing depth
- **Technical Sales Leaders** who want repeatable, auditable presales processes across their team
- **Independent Consultants** working GenAI deals who want enterprise-grade qualification and estimation rigor

---

## Requirements

| You Need | Why |
|----------|-----|
| **Git** | Clone the repo per deal |
| **Claude Code** | Agents run as native Claude Code slash commands |
| **Claude Pro / Team / Enterprise** | Claude Code requires an Anthropic plan |

No Python. No Node.js. No databases. No infrastructure. No API keys to manage.

---

## Roadmap

- [x] Full 8-agent pipeline with 2,500+ lines of process knowledge
- [x] 6 industry profiles (BFSI, Healthcare, Retail, Manufacturing, Telecom, Energy/Utilities)
- [x] 14 slash commands as native Claude Code skills
- [ ] Claude.ai portable skill export (single-skill version for non-Claude Code users)
- [ ] PPTX/DOCX generation for client-facing deliverables
- [ ] Additional industry verticals
- [ ] Community-contributed estimation methodologies and templates

---

## Contributing

V1 is live — contributions welcome. Highest-impact areas:

1. **Industry profiles** — follow the structure in `shared/industry-profiles/bfsi.md`
2. **Test scenarios** — real-world RFP patterns that stress-test the agent pipeline
3. **Knowledge improvements** — better scoring matrices, newer benchmarks, additional framework coverage
4. **Bug reports** — if an agent produces incorrect or inconsistent output, open an issue with the input and output

Please read the agent's `SKILL.md` and `knowledge.md` before modifying — the I/O contracts between phases are strict.

---

## License

[MIT](LICENSE) — use it, fork it, customize it, sell with it. Keep the copyright notice.

---

<p align="center">
  <strong>If this saves you even one late night on a presales response, ⭐ star the repo.</strong><br/>
  <sub>Built by an SA, for SAs.</sub>
</p>
