---
name: code-changes
description: Load before editing, refactoring, or debugging application code to enforce scope caps, surgical diffs, orphan hygiene, TDD, and verification checks.
---

# Code Changes & Verification

1. **Cut Scope:** Prefer direct inline code over single-use abstractions; keep functions in `src/` concise (target `<= 50` lines).
2. **Keep Diffs Surgical:** Every changed line must trace to the request—no drive-by formatting, renaming, or unrelated refactors.
3. **Orphan Hygiene:** Delete imports, variables, or functions made unused by *your* edit. Flag pre-existing dead code to the user without deleting it.
4. **Tests First:** For bugs or behavior changes in `src/lib/` or `src/data/`, write a failing reproduction test in `tests/*.test.mjs` before implementing the minimal fix.
5. **Verify:**
   - Run targeted tests via `npm.cmd test` (or `log_triage`).
   - Run `npm.cmd run verify:protocol` (or MCP `run_trimmed_check(check="protocol")`).
   - If fixing a regression of a previously solved issue, record the root cause and guardrail in `docs/LESSONS_LEARNED.md`.
