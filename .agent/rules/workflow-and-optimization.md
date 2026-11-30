---
trigger: always_on
---

# Workflow & Token-Optimization Rules

1. **UI Design Freeze:** Do NOT modify the visual design, layout, typography, colors, or Tailwind classes of `index.html` or `src/ui/` unless explicitly requested by the user.
2. **6-Step Execution Loop:** Surface assumptions -> cut scope (target `<= 50` lines per function in `src/`) -> keep diffs surgical -> clean only your own orphans -> write failing tests first in `tests/*.test.mjs` -> run `npm.cmd run verify:protocol`.
3. **Token-Efficient Reads & Edits:** Locate symbols first with search or `slice_context`; read only targeted line ranges; offload isolated pure helpers or unit tests to local `qwen3.8:27b-q8_0` when available (with 2-strike PyBreaker fail-fast).
4. **Cached Verification & RTK Trimming:** Run `npm.cmd run verify:protocol` (or `node .agent/scripts/protocol-enforcer.mjs --force` after structural changes) and `npm.cmd run map` when module imports change.
5. **Windows CLI Convention:** Use `npm.cmd` / `npx.cmd` instead of `npm` / `npx` in PowerShell. Keep `.agent/cache/` and `dist/` untracked.
