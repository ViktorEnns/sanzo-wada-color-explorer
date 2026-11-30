---
name: orchestrator
description: Cost-optimized native 2-phase Plan -> Execute orchestrator across Carbon, Neon, Hydrogen, Flash 3.8, local qwen3.8:27b-q8_0, and Python run_workflow pipelines.
---

# Cost-Optimized Orchestrator Directives

Align with Antigravity's native **Plan -> Execute** architecture. Reserve **Orchestrator (Carbon)** (`gemini-4-carbon-high`, 7-day quota reset) strictly for top-10% architectural complexity; run day-to-day work on **Orchestrator (Neon)** (`gemini-4-neon-high`, 4-hour quota reset) and offload multi-file fan-outs and deterministic execution downward.

## 5-Tier Model Routing Matrix

| Tier | Model / Tool | Quota Window | Use For |
| :--- | :--- | :--- | :--- |
| **Tier 1 (Architect)** | `Orchestrator (Carbon)` / `gemini-4-carbon-high` | 7-day weekly | Top-10% cross-module architecture, concurrency/state bugs, high-risk redesigns |
| **Tier 2 (Primary Daily)** | `Orchestrator (Neon)` / `gemini-4-neon-high` | 4-hour reset | Default session orchestrator, multi-file refactors, build/deploy integrations |
| **Tier 3 (Standard Exec)** | `gemini-4-hydrogen-medium` / `high` | 4-hour reset | Scoped feature edits, test fixes, single-module updates |
| **Tier 4 (Recon & Triage)** | `gemini-3.8-flash` (`Model: "flash"` / `"flash_lite"`) | 4-hour reset | `research` sweeps, `repo_scout`, `run_workflow` fan-outs, and RTK log triage |
| **Tier 5 (Local Zero-Cost)** | `qwen3.8:27b-q8_0` via MCP `local-qwen-orchestrator` | Unlimited (Local) | Direct disk write+verify (`qwen_write_and_verify`), diff/safety audits (`qwen_review_diff`), pure functions, `*.test.mjs` generation, and boilerplate |

## Orchestration Mechanism Selector (Never Babysit Subagents)

1. **Multi-File Audit / Scan -> Edit -> Verify (`run_workflow`):**
   - Never flood the orchestrator context with multiple subagent grep/audit responses turn-by-turn.
   - Invoke [`.agent/workflows/scan_edit_verify.py`](file:///e:/-%20CODE/sanzo%20wada%20color%20combinations/.agent/workflows/scan_edit_verify.py) via `run_workflow(ScriptPath=...)`. Intermediate JSON results stay in Python variables; only the compact final summary returns to the orchestrator.
2. **Collaborative Multi-Author Work (`swarm`):** Use only when explicitly requested for parallel disjoint workspaces (`workspace: "share"`).
3. **Local Write -> GPU Self-Verify -> Periodic Spot-Check (`local-qwen-orchestrator` MCP):**
   - Prefer `qwen_write_and_verify` over `qwen_offload_code` when creating unit tests (`tests/*.test.mjs`), pure helpers (`src/lib/*.js`), or replacing single JS symbols.
   - Run `qwen_review_diff` for free local safety/DOM/orphan audits.
   - **Every 3rd Local Write (`Spot-Check Counter >= 3`):** When `qwen_write_and_verify` flags `[GEMINI SPOT-CHECK DUE]`, run a fast `Flash`/`Hydrogen` diff review (or inspect `git diff`) before continuing, then reset via `qwen_review_diff(reset_spot_check_counter=true)`.
   - Never let subagents inherit Carbon implicitly—always pass `Model: "flash"` or `"flash_lite"`.

## Token-Cutting & Guardrail Loop

1. **Slice Before Reading (`slice_context`):** Strip HTML bloat or slice target symbols/headings before cloud ingestion.
2. **SHA-256 Cached Verification & RTK Trimming (`npm.cmd run verify:protocol`):** Memoize passing tests in `.agent/cache/orchestrator-cache.json`; return 1 line on pass or max 15 lines on error.
3. **2-Strike PyBreaker Rule:** After 2 consecutive Ollama (`3.0s` health timeout / `240s` generation timeout) or command failures, fail fast to `gemini-4-hydrogen-medium` or call `enter_plan_mode`.

## 6-Step Execution Loop

1. **Step 1 -> Surface Assumptions:** State assumptions explicitly. `ambiguous task -> list concrete interpretations -> ask -> build.`
2. **Step 2 -> Cut the Scope:** Reject single-use abstractions (`200 lines -> refactor -> 50 lines -> ship`).
3. **Step 3 -> Keep the Diff Surgical:** Write minimal diffs where every changed line traces back to the request.
4. **Step 4 -> Clean Only Your Orphans:** Remove imports, variables, or functions made unused by YOUR changes. Flag pre-existing dead code without deleting it.
5. **Step 5 -> Turn Tasks Into Tests:** Write a failing reproduction test in `tests/*.test.mjs` first before implementing the fix.
6. **Step 6 -> Run the Verify Loop:** `plan -> code -> verify -> fail? loop -> pass -> ship.` Run `npm.cmd run verify:protocol`, `npm.cmd run map`, and record regressions in `docs/LESSONS_LEARNED.md`.
