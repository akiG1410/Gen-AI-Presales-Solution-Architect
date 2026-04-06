# PSA Workspace v2

**Presales Solution Architect Workspace** — An interactive frontend for AI-powered presales automation.

PSA Workspace reads, visualizes, and lets Solution Architects edit the output of AI agents running in [Claude Code](https://docs.anthropic.com/en/docs/claude-code). The agents produce markdown files covering the full presales lifecycle; the workspace renders them as interactive UI with CRUD operations, audit trails, and document export.

> **This is a framework, not a finished product.** SAs clone this repo, configure it for their organization's templates (estimation models, staffing matrices, rate cards, solution plan sections), and use it on real deals.

---

## What It Does

PSA Workspace covers **7 phases of the enterprise presales lifecycle**:

| Phase | Name | Tabs | What SAs Do |
|-------|------|------|-------------|
| 1 | Discovery & Requirements | 5 | Review/edit requirements, compliance matrix, win themes, assumptions |
| 2 | Win Strategy & Competitive | 4 | SWOT analysis, competitive positioning, deal strategy, challenger narrative |
| 3 | Solution Mapping | 2 | Map requirements to components, review pattern distribution |
| 4 | Architecture Design | 2 | Review architecture overview, edit technology selections |
| 5 | Estimation & Effort | 4 | Complexity radar, effort breakdown with multipliers, WBS, budget & pricing |
| 6 | Staffing & Commercials | 3 | Staffing matrix, team distribution, rate cards & cost engine |
| 7 | Solution Plan | 3 | 14-section plan navigator, risk register & RACI matrix, proposal QA & DOCX export |

**23 tabs total**, each with full CRUD, audit trail tracking (agent vs. SA edits), and file-system sync.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PSA Workspace                         │
│              (Next.js / React / Tailwind)                │
│                                                          │
│   ┌──────────┐   ┌──────────┐   ┌──────────────────┐   │
│   │ Sidebar  │   │  Tabs    │   │   Screen          │   │
│   │ (phases) │   │ (views)  │   │   Components      │   │
│   └──────────┘   └──────────┘   └──────────────────┘   │
│                        │                                 │
│              ┌─────────┴──────────┐                     │
│              │    API Routes      │                     │
│              │  (parse/serialize) │                     │
│              └─────────┬──────────┘                     │
│                        │                                 │
│   ┌────────────┐  ┌────┴─────┐  ┌──────────────┐       │
│   │  Parsers   │  │Filesystem│  │ Serializers   │       │
│   │ (md→JSON)  │  │  (r/w)   │  │ (JSON→md)     │       │
│   └────────────┘  └────┬─────┘  └──────────────┘       │
└─────────────────────────┼───────────────────────────────┘
                          │
              ┌───────────┴────────────┐
              │     Deal Folder        │
              │  (markdown files)      │
              │                        │
              │  _psa-output/          │
              │    02-requirements.md   │
              │    03-component-*.md    │
              │    04-architecture.md   │
              │    05-estimation.md     │
              │    06-staffing.md       │
              │    07-solution-plan.md  │
              │  _psa-state/           │
              │    engagement-context   │
              │    assumptions-log     │
              │  _psa-inputs/          │
              │    (uploaded docs)     │
              └────────────────────────┘
```

**Key principle: The filesystem IS the database.** Agent-written markdown files are the single source of truth. The workspace reads them, the SA edits in the UI, and the workspace writes changes back to the same markdown files. No database, no cloud — everything runs locally.

---

## Quick Start

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **pnpm** (package manager — `npm install -g pnpm`)
- A **deal folder** with agent-generated markdown files (see [Deal Folder Structure](#deal-folder-structure) below)

### Setup

```bash
# Clone the repository
git clone https://github.com/akiG1410/PSA-Workspace-v2.git
cd PSA-Workspace-v2

# Install dependencies
pnpm install

# Install Playwright browsers (for running tests)
npx playwright install

# Configure your deal folder path
cp .env.example .env.local
# Edit .env.local and set DEAL_ROOT to your deal folder path
```

### Configure Deal Root

Create `.env.local` in the project root:

```env
DEAL_ROOT=/path/to/your/deal/folder
```

The deal folder should contain `_psa-output/`, `_psa-state/`, and `_psa-inputs/` directories with agent-generated markdown files.

### Run

```bash
# Start the development server
pnpm dev

# Open in browser
open http://localhost:3000
```

### Run Tests

```bash
# Start dev server first (in a separate terminal)
pnpm dev

# Run all tests
npx playwright test

# Run specific phase tests
npx playwright test tests/phase7-uat.spec.ts

# Run with UI mode
npx playwright test --ui
```

---

## Deal Folder Structure

The workspace expects a deal folder with this structure. The PSA Agent system generates these files automatically, but you can also create them manually for testing.

```
your-deal-folder/
├── _psa-inputs/                    # Uploaded client documents (RFx, etc.)
│   └── (client documents)
├── _psa-state/                     # Working state files
│   ├── engagement-context.md       # Client name, opportunity, industry
│   └── assumptions-log.md          # Tracked assumptions
├── _psa-output/                    # Agent-generated phase outputs
│   ├── 01-qualification.md         # Phase 0: Go/No-Go scorecard
│   ├── 02-requirements.md          # Phase 1: Requirements table
│   ├── 02a-compliance-matrix.md    # Phase 1: Compliance matrix
│   ├── 02b-win-strategy.md         # Phase 2: Win strategy + SWOT
│   ├── 03-component-mapping.md     # Phase 3: Component mapping
│   ├── 04-architecture.md          # Phase 4: Architecture design
│   ├── 05-estimation.md            # Phase 5: Effort estimation
│   ├── 06-staffing.md              # Phase 6: Staffing plan
│   ├── 07-solution-plan.md         # Phase 7: Solution plan (14 sections)
│   └── *.audit.json                # Audit trail files (auto-generated)
└── diagrams/                       # Mermaid diagram files
```

### Engagement Context File

The sidebar reads client info from `_psa-state/engagement-context.md`:

```markdown
# Engagement Context

**Client**: Your Client Name
**Opportunity**: AI-Powered Whatever
**Industry**: Healthcare
**Date**: 2026-04-06
**SA**: Your Name
```

---

## Project Structure

```
psa-workspace/
├── app/
│   ├── api/                        # API routes (server-side)
│   │   ├── solution-plan/          # Phase 7: 17 routes
│   │   ├── staffing/               # Phase 6 routes
│   │   ├── estimation/             # Phase 5 routes
│   │   ├── architecture/           # Phase 4 routes
│   │   └── ...                     # Phases 1-3 routes
│   ├── page.tsx                    # Main workspace layout
│   └── layout.tsx                  # Root layout
├── components/
│   ├── screens/                    # Phase-specific screen components
│   │   ├── solution-plan/          # Phase 7: 12 sub-components
│   │   ├── requirements-table.tsx  # Phase 1
│   │   ├── staffing-matrix.tsx     # Phase 6
│   │   └── ...                     # All 23 tab components
│   ├── ui/                         # shadcn/ui components
│   ├── app-sidebar.tsx             # Phase navigation sidebar
│   ├── tab-navigation.tsx          # Tab switcher per phase
│   └── top-bar.tsx                 # Save/sync controls
├── lib/
│   ├── parsers/                    # Markdown → TypeScript (11 parsers)
│   ├── serializers/                # TypeScript → Markdown (10 serializers)
│   ├── data.ts                     # All TypeScript types + test data (~3000 lines)
│   ├── audit.ts                    # Audit trail system
│   ├── filesystem.ts               # File read/write helpers
│   └── hooks/                      # Custom React hooks
├── tests/                          # Playwright UAT tests (256 tests)
│   ├── uat.spec.ts                 # Phase 1 tests
│   ├── phase2-uat.spec.ts          # Phase 2 tests
│   └── ...                         # Through phase7-uat.spec.ts
└── styles/                         # Global CSS
```

---

## Customization Guide — Making It Your Own

This workspace is designed to be forked and customized for your organization. Here's what to change and where:

### 1. Estimation Models

**Files to customize:**
- `lib/parsers/estimation.ts` — How estimation markdown is parsed
- `lib/serializers/estimation.ts` — How edits are written back
- `lib/data.ts` — Search for "Phase 5" types: `ComplexityDimension`, `EffortEntry`, `WBSTask`, `PricingModel`
- `components/screens/estimation-overview.tsx` — Complexity dimensions (currently 7: NLP, RAG, Agents, Data, Integration, Security, Scale)
- `components/screens/effort-breakdown.tsx` — Multiplier categories and ranges

**What to change:**
- Complexity dimensions (add/remove/rename to match your methodology)
- Effort multiplier ranges (adjust for your org's benchmarks)
- Pricing models (T&M, Fixed, Outcome, Hybrid — add your org's specific models)
- Contingency buffer defaults
- Productive hours per day assumption

### 2. Staffing & Rate Cards

**Files to customize:**
- `lib/data.ts` — Search for `StaffingRole`, `RateCardEntry`, `CostLineItem`
- `components/screens/staffing-matrix.tsx` — Role definitions, benchmarks
- `components/screens/commercials.tsx` — Rate card structure, margin calculations

**What to change:**
- Role taxonomy (the 11 roles are GenAI-specific — adapt to your org's role hierarchy)
- Rate card values (onshore/offshore rates per role)
- Margin/markup formulas
- Onshore/offshore default splits
- Ramp-up phase definitions

### 3. Solution Plan Sections

**Files to customize:**
- `lib/parsers/solution-plan.ts` — 14-section parser
- `lib/serializers/solution-plan.ts` — 14-section serializer
- `lib/data.ts` — All `SP*` types, `RiskEntry`, `RACIActivity`
- `components/screens/solution-plan/` — 12 sub-components

**What to change:**
- Section names and order (add/remove sections for your methodology)
- Risk register — pre-populated risks (currently 15 AI/GenAI risks)
- RACI roles (currently 10 GenAI roles — adapt to your team structure)
- RACI phases (currently 6: Discovery → Hypercare)
- Assumptions categories and defaults
- Acceptance criteria templates
- EU AI Act section (remove if not applicable, or replace with your regulatory framework)

### 4. QA Checks

**File:** `app/api/solution-plan/qa/route.ts`

**What to change:**
- Add org-specific quality gates (e.g., "Rate card approved by finance", "Architecture reviewed by CTO")
- Adjust completeness thresholds
- Add cross-reference checks specific to your proposal templates

### 5. DOCX Export

**File:** `app/api/solution-plan/export/route.ts`

**What to change:**
- Document branding (title page, headers, footers)
- Table formatting to match your org's proposal templates
- Add company logo
- Adjust section ordering for your methodology

---

## How the Parse-Serialize Cycle Works

Every edit in the workspace follows this flow:

```
1. Agent writes markdown file (e.g., 05-estimation.md)
2. API route reads file → Parser converts markdown to TypeScript objects
3. React component renders the data with edit affordances
4. SA makes an edit → API route receives the change
5. Parser reads current file → Mutation applied → Serializer writes back to markdown
6. Audit entry recorded in .audit.json sidecar file
7. File watcher detects change → UI refreshes
```

**Round-trip fidelity is guaranteed**: `parse(serialize(parse(file)))` produces identical data. Every parser has been verified for this property.

---

## Audit Trail

Every SA edit is tracked in `.audit.json` sidecar files alongside the markdown:

```json
[
  {
    "id": "REQ-03",
    "field": "priority",
    "agentValue": "Should-Have",
    "saValue": "Must-Have",
    "timestamp": "2026-04-06T10:30:00.000Z"
  }
]
```

This enables:
- **Provenance tracking** — Know what the agent generated vs. what the SA changed
- **Deal review** — Pursuit leads can see exactly what was customized
- **Re-run safety** — When agents re-run, SA edits are preserved and conflicts flagged

---

## Test Data

The workspace ships with test data constants in `lib/data.ts` for each phase. These are used by Playwright tests for validation. When customizing, update both:
1. Your deal folder markdown files (the source of truth)
2. The test data constants (for test assertions)

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 16 (App Router) | File-based routing, API routes |
| UI | React 19 + shadcn/ui | Component library |
| Styling | Tailwind CSS 4 | Utility-first CSS |
| Charts | Recharts | Data visualizations |
| Testing | Playwright | End-to-end UAT tests |
| Document Export | docx | DOCX generation |
| Notifications | Sonner | Toast notifications |

---

## Design Principles

1. **Filesystem as database** — No database. Agent-written markdown files are the single source of truth.
2. **Parse-modify-serialize** — Every edit goes through: read markdown → parse to JSON → modify → serialize back to markdown → write file.
3. **Round-trip fidelity** — `parse(serialize(parse(file)))` must produce identical data. All parsers are tested for this.
4. **Audit everything** — Every SA edit is tracked in `.audit.json` sidecar files with before/after values and timestamps.
5. **No new dependencies without justification** — The entire Phase 7 build (14-section navigator, risk register, RACI matrix, QA checker, DOCX export) added only 1 dependency (`docx`).
6. **Light, bright, professional** — Enterprise SAs present to clients. White backgrounds, clean typography, information density over decoration.

---

## API Reference

All API routes are under `/api/` and use `force-dynamic` rendering. Key patterns:

- **GET** routes parse markdown files and return JSON
- **POST** routes create new items (auto-generate IDs)
- **PUT** routes update existing items (set `modifiedBy: "SA"`, write audit entries)
- **DELETE** routes remove items (with audit trail)

### Solution Plan API (Phase 7)

| Route | Methods | Purpose |
|-------|---------|---------|
| `/api/solution-plan` | GET | Full solution plan data |
| `/api/solution-plan/sections/[id]` | PUT | Update narrative sections (1, 4, 13) |
| `/api/solution-plan/scope` | POST | Add scope item |
| `/api/solution-plan/scope/[id]` | PUT, DELETE | Edit/remove scope item |
| `/api/solution-plan/milestones` | POST | Add milestone |
| `/api/solution-plan/milestones/[id]` | PUT, DELETE | Edit/remove milestone |
| `/api/solution-plan/assumptions` | POST | Add assumption |
| `/api/solution-plan/assumptions/[id]` | PUT, DELETE | Edit/remove assumption |
| `/api/solution-plan/dependencies` | POST | Add dependency |
| `/api/solution-plan/dependencies/[id]` | PUT, DELETE | Edit/remove dependency |
| `/api/solution-plan/risks` | POST | Add risk |
| `/api/solution-plan/risks/[id]` | PUT, DELETE | Edit/remove risk |
| `/api/solution-plan/raci` | PUT | Update RACI cell |
| `/api/solution-plan/acceptance` | POST | Add acceptance criteria |
| `/api/solution-plan/acceptance/[id]` | PUT, DELETE | Edit/remove acceptance criteria |
| `/api/solution-plan/qa` | GET | Run 13 QA checks |
| `/api/solution-plan/export` | GET | Download DOCX |

---

## Contributing

This is an open-source framework for presales automation. Contributions welcome:

- **New industry profiles** — Add estimation/staffing templates for specific verticals
- **New export formats** — PPTX executive deck, PDF, etc.
- **Additional QA checks** — Organization-specific quality gates
- **New phases** — Phase 0 (Qualification), Phase 8 (Deal Review)

---

## License

MIT

---

## Acknowledgments

Built with [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (Anthropic) as an AI-powered multi-agent presales automation framework. The PSA Agent system that generates the markdown files consumed by this workspace is available separately.
