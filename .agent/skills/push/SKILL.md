---
name: push
description: Standard ship routine - verify, build, stage explicit paths, commit, push to origin/main, and optionally deploy to Cloudflare Pages.
---
# Push Protocol

Follow these steps in order. Do not ask the user to restate them.

1. **Verify (skip only if nothing changed since last green run):** `npm.cmd test`, `npm.cmd run build`, `node .agent/scripts/protocol-enforcer.mjs --force`. Stop on failure.
2. **Inspect:** `git status --short`. Never stage `.agent/cache/` or `dist/`. Use explicit paths with `git add --`, never `git add -A` or `.`.
3. **Commits:** group into small bisectable commits with imperative messages describing the exact scope.
4. **Push:** `git push origin main`. On Windows if sandbox fails with a configuration error, retry with `BypassSandbox: true` and the same `toolSummary`. Use `npm.cmd`, not `npm`.
5. **Deploy (when requested):** `npm.cmd run deploy:cf` (requires `npx.cmd wrangler login`).
6. **Report:** commit SHAs, verification summary, and any intentionally unstaged files. Keep it short.
