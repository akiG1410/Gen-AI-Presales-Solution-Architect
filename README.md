<p align="center">
  <img src="https://img.shields.io/badge/agents-8-blueviolet?style=for-the-badge" alt="8 Agents"/>
  <img src="https://img.shields.io/badge/skills-14-blue?style=for-the-badge" alt="14 Skills"/>
  <img src="https://img.shields.io/badge/verticals-6-green?style=for-the-badge" alt="6 Industry Verticals"/>
  <img src="https://img.shields.io/badge/workspace_tabs-23-orange?style=for-the-badge" alt="23 Workspace Tabs"/>
  <img src="https://img.shields.io/badge/API_routes-71-red?style=for-the-badge" alt="71 API Routes"/>
  <img src="https://img.shields.io/badge/license-MIT-brightgreen?style=for-the-badge" alt="MIT License"/>
</p>

<h1 align="center">PSA — Presales Solution Architect</h1>
<h3 align="center">Multi-Agent Framework + Visual Workspace for GenAI & Agentic AI Presales</h3>

<p align="center">
  An open-source system that turns an RFP into a complete Solution Plan.<br/>
  8 specialized AI agents. 14 slash commands. 23-tab review workspace. Zero presales burnout.<br/><br/>
  <code>Clone &rarr; Init &rarr; Qualify &rarr; Architect &rarr; Estimate &rarr; Review &rarr; Ship.</code>
</p>

---

## What Is This?

PSA automates the 7-phase presales pipeline that Solutions Architects run on every GenAI/Agentic AI deal:

1. **Qualify** the opportunity (deal-killers, AI maturity, MEDDPICC-AI scoring)
2. **Analyze** the RFP (structured requirement extraction, compliance matrix)
3. **Strategize** the win (SWOT, competitive positioning, Challenger Sale narrative)
4. **Map** requirements to GenAI components (RAG, agents, fine-tuning, etc.)
5. **Architect** the solution (6-layer architecture, technology selections, Mermaid diagrams)
6. **Estimate** effort and cost (complexity scoring, WBS, pricing models)
7. **Staff** the team (roles, FTE, onshore/offshore ratios, ramp-up)
8. **Generate** a 14-section Solution Plan (risks, RACI, governance, acceptance criteria)

Each agent reads the output of prior phases, applies structured knowledge (60+ authoritative sources, quantitative scoring matrices, decision trees), and produces traceable, auditable Markdown deliverables. The visual workspace lets you review, edit, and export everything from the browser.

**This is not a prompt library.** It's a deterministic pipeline where Phase N output feeds Phase N+1, with an assumption engine that logs every gap and a discovery gate that blocks progression until critical unknowns are resolved.

---

## Who Is This For?

- **Solutions Architects** at consulting firms and GSIs responding to GenAI/Agentic AI RFPs
- **Presales Engineers** who need structured, repeatable proposal workflows
- **Technical Sales Leaders** building scalable presales processes across teams
- **Independent Consultants** working GenAI deals who want enterprise-grade methodology

---

## Repository Structure

```
psa/
├── agents/                  # Multi-agent framework (Claude Code)
│   ├── agents/              # 8 specialist agents
│   │   ├── qualifier/           # Deal screening + MEDDPICC-AI + Go/No-Go
│   │   ├── requirements-analyst/# RFP shredding + 13-field extraction
│   │   ├── win-strategist/      # SWOT + competitive + Challenger Sale
│   │   ├── solution-mapper/     # Requirements → GenAI component mapping
│   │   ├── architect/           # 6-layer architecture + tech selection
│   │   ├── estimator/           # Complexity scoring + WBS + pricing
│   │   ├── staffing-planner/    # Roles + FTE + onshore/offshore
│   │   └── solution-plan-generator/ # 14-section SP assembly
│   ├── skills/              # 14 slash command definitions
│   ├── shared/              # Assumption engine, discovery gate, industry profiles
│   │   └── industry-profiles/   # BFSI, Healthcare, Retail, Manufacturing, Telecom, Energy
│   └── templates/           # State templates (engagement context, assumptions, change log)
│
├── workspace/               # Next.js visual review & editing workspace
│   ├── app/                 # Pages + 71 API routes (file-backed)
│   ├── components/          # 23 phase-specific tabs + 59 UI primitives
│   ├── lib/                 # 11 parsers + 10 serializers
│   └── tests/               # 256 Playwright e2e tests
│
└── docs/                    # System documentation
    ├── PSA-System-Integration-PRD.md
    └── psa-bidirectional-gap-analysis.md
```

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code) | Latest | Runs the 8 AI agents via slash commands |
| [Node.js](https://nodejs.org/) | 18+ | Required for the visual workspace |
| [pnpm](https://pnpm.io/) | 9+ | Package manager for workspace dependencies |
| Git | Any | Clone the repo, version your deal folders |

---

## Setup

### Step 1 — Clone the Monorepo

```bash
git clone https://github.com/akiG1410/Gen-AI-Presales-Solution-Architect.git psa
```

### Step 2 — Set Up the Visual Workspace

```bash
cd psa/workspace

# Install dependencies
pnpm install

# Create your environment file
cp .env.example .env.local
```

Edit `.env.local` and set `DEAL_ROOT` to the absolute path of your deal folder (you'll create this in Step 3):

```
DEAL_ROOT=/absolute/path/to/your-deal-folder
```

### Step 3 — Create Your First Deal

```bash
# Create a deal folder anywhere on your machine
mkdir ~/deals/acme-genai-rfp
cd ~/deals/acme-genai-rfp

# Symlink the agent framework into your deal
ln -s /path/to/psa/agents _psa

# Open in Claude Code
claude

# Initialize — this scaffolds the deal structure
/psa-init
```

`/psa-init` creates the full deal folder structure:

```
acme-genai-rfp/
├── _psa → /path/to/psa/agents       # Symlink to agent framework
├── _psa-inputs/                      # Drop your RFP, emails, CRM extracts here
├── _psa-state/                       # Auto-managed working state
│   ├── engagement-context.md             # Client name, industry, budget, timeline
│   ├── assumptions-log.md                # Running register of all assumptions
│   └── change-log.md                     # Impact log when inputs change
├── _psa-output/                      # Agent deliverables (one file per phase)
│   ├── 01-qualification.md
│   ├── 02-requirements.md
│   ├── ...
│   ├── 07-solution-plan.md
│   └── diagrams/
└── .claude/commands/                 # 14 slash commands (copied from skills/)
```

### Step 4 — Add Your Inputs

1. **Drop the RFP** (PDF, DOCX, or Markdown) into `_psa-inputs/`
2. **Fill in engagement context** — open `_psa-state/engagement-context.md` and fill in client name, industry vertical, budget range, timeline, and any known constraints. The agents use this to calibrate assumptions.

### Step 5 — Start the Workspace (Optional but Recommended)

In a separate terminal:

```bash
cd /path/to/psa/workspace

# Make sure .env.local points to your deal folder
# DEAL_ROOT=/absolute/path/to/acme-genai-rfp

pnpm dev
# Open http://localhost:3000
```

The workspace auto-reads agent output files. Keep it running alongside Claude Code — as agents write output, refresh the browser to see results rendered with tables, charts, and diagrams.

---

## Day-to-Day Workflow

### Running a New Deal (End to End)

Open Claude Code in your deal folder and run the pipeline sequentially:

```
/psa-qualify          # Phase 1 — Screen the deal, get a Go/No-Go
/psa-analyze-rfx      # Phase 2 — Shred the RFP into structured requirements
/psa-strategize       # Phase 2b — Build win strategy and competitive positioning
/psa-map-solution     # Phase 3 — Map requirements to GenAI components
/psa-architect        # Phase 4 — Design 6-layer architecture
/psa-estimate         # Phase 5 — Calculate effort, WBS, and pricing
/psa-staff            # Phase 6 — Plan team roles and allocation
/psa-generate-sp      # Phase 7 — Assemble the final Solution Plan
```

Each command reads the output of prior phases, so **order matters**. You'll see the agent working — reading the RFP, applying its knowledge base, writing tables and narratives to `_psa-output/`.

### The Review-Edit Loop

After each phase, you have two options:

**Option A — Review in the workspace:**
Open `http://localhost:3000`, navigate to the relevant phase tab, review the output. Click to edit any field — requirements, tech selections, effort numbers, risk scores. Edits write back to the Markdown files.

**Option B — Edit the Markdown directly:**
Open the output file (e.g., `_psa-output/04-architecture.md`) in any editor. The format is structured Markdown with tables — edit cells, add rows, change narratives. The workspace and agents will pick up your changes.

Then run the next phase. Your edits carry forward.

### Handling Assumptions and Discovery

As agents work, they log assumptions in `_psa-state/assumptions-log.md` — things they don't know for certain (e.g., "Client has labeled training data", "AWS GPU quota is sufficient"). Each assumption has a confidence level (HIGH/MEDIUM/LOW) and impact rating.

When too many critical assumptions accumulate, the **Discovery Gate** activates:

```
/psa-discovery        # Generate prioritized questions for the client
```

This produces `discovery-questions.md` — a ranked list of questions to ask the client. When you get answers back:

```
/psa-feed-answers     # Ingest client responses → update assumptions → flag impacted phases
```

The assumption engine updates confidence levels and the change impact analysis tells you which downstream phases need re-running.

### Switching Between Deals

To work on a different deal:

1. Update `DEAL_ROOT` in `psa/workspace/.env.local` to point to the new deal folder
2. Restart the workspace dev server (or it will auto-reload)
3. Open Claude Code in the new deal folder

Each deal is a self-contained folder. You can have as many active deals as you want.

### Re-Running a Phase After Changes

If requirements change mid-deal, or the client provides new information:

```
/psa-change-impact    # Analyze what's affected downstream
```

Then re-run only the affected phases. The agents will read the updated inputs and regenerate their output, preserving any manual edits you've marked.

### Checking Progress

```
/psa-help             # What's done, what's pending, what's next
/psa-status           # Metrics dashboard — scores, counts, estimates across all phases
```

---

## The Agent Pipeline

| Phase | Agent | What It Does | Command | Output |
|:-----:|-------|-------------|:-------:|--------|
| 1 | **Qualifier** | Deal-killer screening, AI maturity assessment (6 dimensions), MEDDPICC-AI scoring (80 pts), risk-adjusted ROI, Go/No-Go | `/psa-qualify` | `01-qualification.md` |
| 2 | **Requirements Analyst** | RFP shredding, 13-field extraction, 10-category AI taxonomy, MoSCoW prioritization, compliance matrix | `/psa-analyze-rfx` | `02-requirements.md`, `02a-compliance-matrix.md` |
| 2b | **Win Strategist** | SWOT analysis, competitive positioning (8 weighted criteria), win themes, Challenger Sale narrative, deal risk register | `/psa-strategize` | `02b-win-strategy.md` |
| 3 | **Solution Mapper** | Requirement clustering, AI pattern selection (prompt → RAG → fine-tuning → agents → multi-agent), shared component identification | `/psa-map-solution` | `03-component-mapping.md` |
| 4 | **Architect** | 6-layer architecture (Infrastructure → Security/Governance), technology selections, data flow design, Mermaid diagrams | `/psa-architect` | `04-architecture.md` |
| 5 | **Estimator** | 7-dimension complexity scoring, 6 adjustment multipliers, 10-category effort breakdown, 9-phase WBS, 4 pricing models | `/psa-estimate` | `05-estimation.md` |
| 6 | **Staffing Planner** | 11 role definitions, FTE allocation by project size, onshore/offshore ratios, phase-aligned ramp-up, client resource needs | `/psa-staff` | `06-staffing.md` |
| 7 | **SP Generator** | 14-section Solution Plan, risk register (15+ entries), RACI matrix (10 roles × 6 phases), governance model, acceptance criteria, EU AI Act compliance | `/psa-generate-sp` | `07-solution-plan.md` |

### Cross-Cutting Components

| Component | What It Does |
|-----------|-------------|
| **Assumption Engine** | Fills information gaps with industry-calibrated defaults. Logs every assumption with confidence (HIGH/MEDIUM/LOW) and impact rating. |
| **Discovery Gate** | Aggregates low-confidence assumptions and generates prioritized client questions. Blocks phase progression when critical unknowns are unresolved. |
| **Industry Profiles** | Pre-calibrated defaults for 6 verticals: BFSI, Healthcare, Retail, Manufacturing, Telecom, Energy & Utilities. |
| **Change Impact Analysis** | When new information arrives (client answers, scope changes), re-analyzes downstream phases and flags what needs updating. |

---

## Visual Workspace — 23 Tabs

The workspace provides a browser-based UI for reviewing, editing, and exporting every phase of agent output:

### Phase 1–2: Requirements & Strategy
| Tab | Description |
|-----|-------------|
| Requirements Table | Filter, sort, inline-edit extracted requirements (13 fields per row) |
| Compliance Matrix | Regulatory mapping against EU AI Act, NIST AI RMF, ISO 42001, industry-specific |
| Win Themes | Structured win themes with maturity scoring |
| SWOT Analysis | GenAI-specific SWOT with 6-layer mapping |
| Competitive Matrix | Side-by-side competitor comparison (8 weighted criteria) |
| Deal Strategy | Consolidated strategy narrative with deal risks |
| Challenger Sale | Teaching narrative, reframe points, commercial insight |
| Assumptions | Running assumptions log with confidence/impact tracking |

### Phase 3–4: Solution Design
| Tab | Description |
|-----|-------------|
| Component Mapping | Requirements → GenAI components with pattern selection |
| Pattern Distribution | Visual breakdown of AI patterns across use cases |
| Architecture Overview | 6-layer architecture with Mermaid diagrams |
| Technology Selections | Filterable tech selection table with rationale |

### Phase 5–6: Commercial
| Tab | Description |
|-----|-------------|
| Effort Breakdown | 10-category effort table with person-day calculations |
| Complexity Radar | 7-dimension complexity visualization |
| WBS View | 9-phase work breakdown with task details |
| Budget & Pricing | 4 pricing models (T&M, Fixed, Outcome, Hybrid) with budget fit |
| Staffing Matrix | Role allocation with FTE counts and rate cards |
| Team Distribution | Onshore/offshore ratios by phase |
| Commercials | Cost summary, margin analysis, deal value |

### Phase 7: Solution Plan
| Tab | Description |
|-----|-------------|
| Solution Plan Navigator | 14-section plan with inline editing (12 sub-components) |
| Risk & Governance | Risk register, RACI matrix, governance model |
| Review & Export | Final review with DOCX export |

All data is file-backed via `DEAL_ROOT`. The workspace reads Markdown, the 11 parsers convert it to JSON for the UI, and the 10 serializers write edits back to Markdown.

---

## The Deal Folder Contract

Every deal follows the same folder structure — this is the interface between agents and workspace:

```
your-deal-folder/
├── _psa → ../../agents (symlink)    # Agent framework reference
├── _psa-inputs/                     # Drop RFPs, emails, CRM extracts here
│   └── client-rfp.pdf
├── _psa-state/                      # Working state (auto-managed)
│   ├── engagement-context.md            # Client, opportunity, industry, budget
│   ├── assumptions-log.md               # Running assumption register
│   └── change-log.md                    # Impact log when inputs change
└── _psa-output/                     # One deliverable per phase
    ├── 01-qualification.md
    ├── 02-requirements.md
    ├── 02a-compliance-matrix.md
    ├── 02b-win-strategy.md
    ├── 03-component-mapping.md
    ├── 04-architecture.md
    ├── 05-estimation.md
    ├── 06-staffing.md
    ├── 07-solution-plan.md
    ├── discovery-questions.md
    └── diagrams/
```

Filenames are the schema. Markdown structure (headers, tables, comment annotations) defines the data contract. Both agents and workspace read/write the same files.

---

## Full Command Reference

| Command | Phase | Purpose |
|---------|:-----:|---------|
| `/psa-init` | Setup | Scaffold deal workspace — directories, symlinks, state templates, engagement context |
| `/psa-help` | Utility | Status check — what's done, what's pending, what's next |
| `/psa-status` | Utility | Metrics dashboard — scores, counts, estimates across all phases |
| `/psa-qualify` | 1 | Deal-killer screening → AI maturity → MEDDPICC-AI → Go/No-Go decision |
| `/psa-analyze-rfx` | 2 | RFP shredding → 13-field requirement extraction → compliance matrix |
| `/psa-strategize` | 2b | SWOT → competitive positioning → Challenger Sale → deal risk assessment |
| `/psa-discovery` | — | Aggregate low-confidence assumptions → prioritized client questions |
| `/psa-feed-answers` | — | Ingest client Q&A responses → update assumptions → trigger change impact |
| `/psa-map-solution` | 3 | Cluster requirements → select AI patterns → map to architecture components |
| `/psa-architect` | 4 | Design 6-layer architecture → select technologies → generate Mermaid diagrams |
| `/psa-estimate` | 5 | Score complexity → calculate effort multipliers → build WBS → model pricing |
| `/psa-staff` | 6 | Define roles → allocate FTE → set onshore/offshore ratios → plan ramp-up |
| `/psa-generate-sp` | 7 | Assemble 14-section Solution Plan → risks → RACI → governance → acceptance |
| `/psa-change-impact` | — | Re-analyze downstream phases when upstream inputs change |

---

## Tech Stack

### Agent Framework
- **Runtime**: [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (CLI)
- **Knowledge**: 8 knowledge bases (2,500+ lines of structured domain knowledge)
- **Templates**: 20 output templates (agent + state)
- **Dependencies**: None — pure Markdown on filesystem

### Visual Workspace
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **UI**: shadcn/ui (Radix UI primitives) + Tailwind CSS 4
- **Charts**: Recharts 2
- **Forms**: react-hook-form + Zod validation
- **Export**: docx (OOXML document generation)
- **Testing**: Playwright (256 e2e tests)
- **Package Manager**: pnpm

---

## Industry Profiles

Pre-calibrated defaults for 6 verticals. When the engagement context specifies an industry, agents automatically apply the relevant profile for assumption defaults, compliance frameworks, and technology preferences:

| Vertical | Key Calibrations |
|----------|-----------------|
| **BFSI** | SOC 2, PCI-DSS, GDPR, MAS/RBI regulations, real-time transaction processing, fraud detection patterns |
| **Healthcare** | HIPAA/HITECH, HL7 FHIR, FDA compliance, clinical workflow integration, PHI handling |
| **Retail** | Customer data platforms, supply chain AI, personalization engines, PCI compliance |
| **Manufacturing** | OT/IT convergence, ISO quality standards, predictive maintenance, SCADA integration |
| **Telecom** | BSS/OSS modernization, network optimization, 5G edge computing, high-throughput data |
| **Energy & Utilities** | SCADA/ICS security, grid modernization, NERC CIP, sustainability reporting |

---

## How It Works Under the Hood

```
                    ┌─────────────────────────────────┐
                    │         Claude Code CLI          │
                    │   /psa-qualify → /psa-generate-sp │
                    └────────────┬────────────────────┘
                                 │ reads SKILL.md + knowledge.md
                                 │ writes Markdown to _psa-output/
                                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    Deal Folder (filesystem)                  │
│  _psa-inputs/ │ _psa-state/ │ _psa-output/*.md │ diagrams/ │
└────────────────────────┬────────────────────────────────────┘
                         │ DEAL_ROOT env var
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Next.js Workspace (:3000)                   │
│  11 Parsers (md→JSON) │ 71 API Routes │ 10 Serializers (JSON→md) │
│  23 UI Tabs │ Inline Editing │ DOCX Export │ Audit Trail    │
└─────────────────────────────────────────────────────────────┘
```

1. **Agents write Markdown** — structured with headers, tables, and comment annotations that define the schema
2. **Parsers convert to JSON** — 11 specialized parsers handle each file format (requirements, architecture, estimation, etc.)
3. **API routes serve JSON** — 71 endpoints power the workspace UI
4. **Serializers write back** — edits in the workspace are serialized back to the same Markdown format
5. **Agents read updates** — next agent run picks up any SA edits from the workspace

The filesystem is the database. No external services required.

---

## Known Limitations (V1)

- **Phase 0 (Qualification)** — Agent produces output but no workspace parser/tabs exist yet. Qualification data is not displayed in the workspace.
- **Single-user only** — The workspace is designed for one SA working on one deal at a time. No concurrent editing or multi-user support.
- **Rate cards and commercials** — The workspace has placeholder UI for rate cards, but the agent does not produce rate card data. Cost calculations require manual rate card upload. Full commercials support is planned for V2.
- **No cloud deployment** — The workspace runs locally via `npm run dev`. There is no hosted/cloud deployment option.
- **Filesystem-dependent** — All data lives in local markdown files. There is no database, no sync, and no backup beyond git.

## Contributing

This project is in active development. Contributions are welcome after V1 stabilization.

To extend the system:
- **Add a new agent**: Create a directory under `agents/agents/` with `SKILL.md`, `knowledge.md`, and `templates/`. Register in `ORCHESTRATOR.md` and create a `psa-*` skill file.
- **Add a workspace parser**: Create `workspace/lib/parsers/<name>.ts` with a matching serializer in `workspace/lib/serializers/`. Add the TypeScript interface to `workspace/lib/data.ts`.
- **Add a workspace tab**: Create a component under `workspace/components/screens/` and wire it into the phase routing.

All workspace changes must pass `tsc --noEmit` before commit.

## License

[MIT](LICENSE) — use it, fork it, customize it, sell with it.

---

<p align="center">
  <strong>Built by an SA, for SAs.</strong>
</p>
