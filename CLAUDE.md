@AGENTS.md

# Claude Code Instructions

Follow [`AGENTS.md`](AGENTS.md) as the primary coding and review standard for this project. Do not duplicate or override its rules here.

## Project context

- Stack: React, TypeScript, and Remotion.
- Purpose: reusable, English-language technical explainer videos (1920 × 1080, 30 FPS, 16:9).
- Visual and animation rules: `docs/STYLE_GUIDE.md` and `docs/ANIMATION_GUIDE.md`.
- Episode process: `docs/WORKFLOW.md` and `docs/VIDEO_PRODUCTION_STEP_BY_STEP.md`.
- Existing code and component APIs in `src/` are authoritative; inspect them before proposing changes.

## Claude Chat vs Claude Code role separation

- **Claude Chat (Web / Desktop):** Use for ideation, technical research synthesis, fact-checking sources, drafting/refining the English narration script, pronunciation guides, and reviewing the storyboard.
- **Claude Code (CLI):** Use strictly for codebase execution: project scaffolding, implementing or updating React/Remotion components and compositions, running linter checks, and diagnosing build/render issues.

## Remotion skills

Read relevant installed skills from `.agents/skills/` if available in your environment. If they are inaccessible, report that limitation instead of assuming another directory contains copies or symlinks. Do not reinstall skills without approval.

## Common commands

```bash
npm run dev
npm run lint
npx remotion compositions src/index.ts
```

Implement only the requested task, preserve unrelated code, validate relevant changes, and summarize the result concisely. Do not commit or push unless explicitly instructed.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
