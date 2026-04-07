<p align="center">
  <img src="https://img.shields.io/badge/agents-8-blueviolet?style=for-the-badge" alt="8 Agents"/>
  <img src="https://img.shields.io/badge/skills-14-blue?style=for-the-badge" alt="14 Skills"/>
  <img src="https://img.shields.io/badge/verticals-6-green?style=for-the-badge" alt="6 Industry Verticals"/>
  <img src="https://img.shields.io/badge/workspace-Next.js-black?style=for-the-badge" alt="Next.js Workspace"/>
  <img src="https://img.shields.io/badge/license-MIT-brightgreen?style=for-the-badge" alt="MIT License"/>
</p>

<h1 align="center">PSA — Presales Solution Architect</h1>
<h3 align="center">Multi-Agent Framework + Visual Workspace for GenAI & Agentic AI Presales</h3>

<p align="center">
  An open-source system that turns an RFP into a complete Solution Plan.<br/>
  8 specialized AI agents. 14 slash commands. A full-featured review workspace. Zero presales burnout.<br/><br/>
  <code>Clone → Init → Qualify → Architect → Estimate → Review → Ship.</code>
</p>

---

## Repository Structure

```
psa/
├── agents/          # Multi-agent framework (Claude Code skills + knowledge)
│   ├── agents/      # 8 specialist agents (qualifier, architect, estimator, etc.)
│   ├── skills/      # 14 psa-* slash command definitions
│   ├── shared/      # Assumption engine, discovery gate, industry profiles
│   └── templates/   # State templates (engagement context, assumptions, change log)
│
├── workspace/       # Next.js visual review & editing workspace
│   ├── app/         # Pages + API routes (file-backed, reads agent output)
│   ├── components/  # UI screens for each pipeline phase
│   ├── lib/         # Parsers, serializers, data layer
│   └── tests/       # Playwright UAT tests
│
├── docs/            # System documentation
│   ├── PSA-System-Integration-PRD.md
│   └── psa-bidirectional-gap-analysis.md
│
└── test-deals/      # Sample deal folders for testing
    └── e2e-validation/
```

---

## Quick Start

### Agent Framework

**Prerequisites:** Git + [Claude Code](https://docs.anthropic.com/en/docs/claude-code)

```bash
# 1. Create your deal folder
mkdir acme-genai-rfp && cd acme-genai-rfp

# 2. Clone the monorepo
git clone https://github.com/akiG1410/Gen-AI-Presales-Solution-Architect.git _psa

# 3. Open in Claude Code
claude

# 4. Initialize and start
/psa-init
/psa-qualify
```

### Visual Workspace

```bash
cd psa/workspace

# Install dependencies
pnpm install

# Set your deal folder path
cp .env.example .env.local
# Edit .env.local → DEAL_ROOT=/path/to/your-deal-folder

# Start the workspace
pnpm dev
# Open http://localhost:3000
```

The workspace reads agent output files directly — edit in the UI, changes write back to the same Markdown files the agents produce.

---

## The Agent Pipeline

| Phase | Agent | What It Does | Command |
|:-----:|-------|-------------|:-------:|
| 1 | **Qualifier** | Deal-killer screening → AI maturity → MEDDPICC-AI → Go/No-Go | `/psa-qualify` |
| 2 | **Requirements Analyst** | RFP shredding → 13-field extraction → compliance matrix → win themes | `/psa-analyze-rfx` |
| 2b | **Win Strategist** | SWOT → competitive positioning → Challenger Sale narrative → deal risk | `/psa-strategize` |
| 3 | **Solution Mapper** | Requirements → component mapping → pattern selection | `/psa-map-solution` |
| 4 | **Architect** | 6-layer architecture → technology selections → Mermaid diagrams | `/psa-architect` |
| 5 | **Estimator** | Complexity scoring → effort multipliers → 9-phase WBS → person-days | `/psa-estimate` |
| 6 | **Staffing Planner** | Role definitions → FTE allocation → onshore/offshore → ramp-up | `/psa-staff` |
| 7 | **SP Generator** | 14-section Solution Plan → risk register → RACI → governance | `/psa-generate-sp` |

---

## Visual Workspace

The workspace provides a browser-based UI for reviewing, editing, and exporting agent output:

- **Requirements Table** — filter, sort, inline-edit extracted requirements
- **Architecture Overview** — 6-layer visualization with technology selections
- **Estimation Dashboard** — effort breakdown, WBS, complexity radar, budget/pricing
- **Staffing Matrix** — role allocation, team distribution, ramp-up schedule
- **Solution Plan** — full 14-section plan with inline editing for narratives, scope, risks, RACI, milestones
- **Win Strategy** — SWOT, competitive matrix, Challenger Sale panel, deal strategy
- **Review & Export** — final review with export capabilities

All data is file-backed via `DEAL_ROOT` — the workspace reads and writes the same Markdown files the agent pipeline produces.

---

## Full Command Reference

| Command | Purpose |
|---------|---------|
| `/psa-init` | Scaffold deal workspace — directories + engagement context |
| `/psa-help` | Status check — what's done, pending, next steps |
| `/psa-status` | Metrics dashboard — scores, counts, estimates |
| `/psa-qualify` | **Phase 1** — deal-killer screening through Go/No-Go |
| `/psa-analyze-rfx` | **Phase 2** — RFP shredding into structured requirements |
| `/psa-strategize` | **Phase 2b** — win strategy and competitive positioning |
| `/psa-discovery` | Generate prioritized client questions from assumptions |
| `/psa-feed-answers` | Ingest client Q&A and run change impact analysis |
| `/psa-map-solution` | **Phase 3** — map requirements to GenAI components |
| `/psa-architect` | **Phase 4** — 6-layer architecture with diagrams |
| `/psa-estimate` | **Phase 5** — complexity, WBS, effort calculations |
| `/psa-staff` | **Phase 6** — FTE plan with roles and ratios |
| `/psa-generate-sp` | **Phase 7** — assemble 14-section Solution Plan |
| `/psa-change-impact` | Re-analyze downstream phases when inputs change |

---

## License

[MIT](agents/LICENSE) — use it, fork it, customize it, sell with it.

---

<p align="center">
  <strong>Built by an SA, for SAs.</strong>
</p>
