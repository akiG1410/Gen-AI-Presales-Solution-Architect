---
name: psa-init
description: "Initialize a new deal workspace. Creates _psa-inputs/, _psa-state/, _psa-output/ directories, copies blank state templates, and asks the SA for initial engagement context."
---

# psa-init

## What This Skill Does

Scaffolds the deal workspace for a new presales engagement. Run this once after cloning the PSA Agent repo into a deal folder. It creates the three working directories, populates them with blank templates, and interviews the SA for initial engagement context.

## No Agent Loaded

This skill does NOT load any agent SKILL.md. It is an orchestration-level operation.

## Steps

1. **Create directories** alongside `_psa/`:
   - `_psa-inputs/` (SA drops source documents here)
   - `_psa-state/` (working state for this engagement)
   - `_psa-output/` (phase deliverables)
   - `_psa-output/diagrams/` (Mermaid and exported images)

2. **Copy blank state templates** from `_psa/templates/state/` into `_psa-state/`:
   - `engagement-context.md`
   - `assumptions-log.md`
   - `change-log.md`

3. **Create empty phase output files** in `_psa-output/`:
   - `01-qualification.md`
   - `02-requirements.md`
   - `02a-compliance-matrix.md`
   - `02b-win-strategy.md`
   - `03-component-mapping.md`
   - `04-architecture.md`
   - `05-estimation.md`
   - `06-staffing.md`
   - `07-solution-plan.md`
   - `discovery-questions.md`

4. **Register slash commands** — copy (NOT symlink) each skill file into `.claude/commands/`:
   ```bash
   mkdir -p .claude/commands
   for f in _psa/skills/psa-*.md; do
     cp "$f" ".claude/commands/$(basename "$f")"
   done
   ```
   > **IMPORTANT:** Use `cp`, not `ln -s`. Claude Code does not follow symlinks for slash command discovery — only real files are recognized.

5. **Initialize git repo** — Claude Code uses the git root to locate `.claude/commands/`. Without at least one commit, the repo is not fully recognized:
   ```bash
   git init
   git add -A
   git commit -m "Initial commit: PSA workspace initialized"
   ```

6. **Ask the SA for engagement context**:
   - Client name and industry
   - Opportunity name and brief description
   - Budget range (if known)
   - Timeline constraints
   - Key stakeholders
   - Any known technical constraints

7. **Write `_psa-state/engagement-context.md`** with the SA's responses, filling in the template sections.

## Post-Completion

After initialization, tell the SA:
- The workspace is ready
- **Always launch Claude Code from the project root directory** (the deal folder, not a subdirectory) — slash commands are discovered relative to the git root
- Next step: drop any deal documents into `_psa-inputs/` and run `/psa-qualify`
- If RFx documents are available, they can skip ahead to `/psa-analyze-rfx` after qualification
