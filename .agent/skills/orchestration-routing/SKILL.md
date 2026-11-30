---
name: orchestration-routing
description: Load when running multi-file audit/refactor fan-outs via run_workflow or offloading isolated code, transforms, or unit tests to local Qwen.
---

# Multi-File Fan-Out & Local Qwen Offload

1. **Local Zero-Cost Offload:** Offload isolated pure functions (`src/lib/*.js`), data transforms, and `tests/*.test.mjs` unit tests to local `qwen3.8:27b-q8_0` via the `local-qwen-orchestrator` MCP server (`qwen_write_and_verify` / `qwen_review_diff`, deterministic `temperature 0.0`, `slice_context` before reading). After 2 consecutive local/Ollama failures, fail fast back to cloud execution.
2. **Multi-File Sweeps:** Use `run_workflow` for multi-file scan -> edit -> verify sweeps (e.g., `.agent/workflows/scan_edit_verify.py`) so intermediate `flash` outputs stay in Python variables and only a compact summary returns to context.
