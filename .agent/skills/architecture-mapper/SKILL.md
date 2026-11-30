---
name: architecture-mapper
description: Trigger after creating new modules, changing state flows, or refactoring cross-file imports to update docs/architecture/DEPENDENCY_GRAPH.md.
---
# Architecture & Dependency Mapper Skill

Whenever you add a new file, modify module imports, or alter data flow across `src/`, synchronize the dependency map before completing the task.

## Step 1: Run the Automated Dependency & Cycle Audit
1. Execute `npm.cmd run map` (runs `node scripts/update-map.mjs`).
2. Read the top of `docs/architecture/DEPENDENCY_GRAPH.md`.
3. **CRITICAL GATE:** If `DEPENDENCY_GRAPH.md` reports an `ARCHITECTURAL VIOLATION DETECTED` (circular dependency), refactor immediately to resolve the cycle before returning control to the user.

## Mermaid Compatibility Rules
- Wrap all node labels containing parentheses, slashes, or spaces in double quotes: `A["src/lib/sanzo-library.js"]`.
- Keep individual Mermaid diagrams under 25 nodes so they remain legible.
