"""
Reusable 3-phase dynamic workflow for Antigravity `run_workflow`.
Keeps all raw file reads and intermediate grep outputs in Python variables so
Orchestrator (Neon / Carbon) sees only the compact final summary (~1k tokens).

Args schema (optional via run_workflow Args):
  - problem (str): Issue or audit criteria to scan for.
  - files (list[str]): Target file paths relative to repo root.
  - apply_edits (bool): Whether to run Phase 2 edits (default True).
  - verify_cmd (str): Verification command (default: protocol enforcer check).
"""

problem = args.get("problem", "Audit for orphaned exports/imports, functions over 50 lines, or unhandled edge cases.")
files = args.get("files", [
    "index.html",
    "src/main.js",
    "src/lib/sanzo-library.js",
    "src/lib/split-visualizer.js",
    "src/lib/color-math.js",
])
apply_edits = args.get("apply_edits", True)
verify_cmd = args.get("verify_cmd", 'node ".agent/scripts/protocol-enforcer.mjs"')

SCAN_SCHEMA = {
    "type": "object",
    "properties": {
        "file": {"type": "string"},
        "issues": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "line": {"type": "integer"},
                    "severity": {"type": "string", "enum": ["high", "medium", "low"]},
                    "summary": {"type": "string"},
                },
                "required": ["line", "severity", "summary"],
            },
        },
    },
    "required": ["file", "issues"],
}

EDIT_SCHEMA = {
    "type": "object",
    "properties": {
        "file": {"type": "string"},
        "patched": {"type": "boolean"},
        "diff_summary": {"type": "string"},
    },
    "required": ["file", "patched", "diff_summary"],
}

VERIFY_SCHEMA = {
    "type": "object",
    "properties": {
        "file": {"type": "string"},
        "passed": {"type": "boolean"},
        "notes": {"type": "string"},
    },
    "required": ["file", "passed", "notes"],
}

phase("Phase 1: Scan (Flash Parallel)")
scan_results = await parallel(
    files,
    lambda f: agent(
        f"Read ONLY {f} and audit it for: {problem}\n"
        "Return structured JSON with confirmed line numbers and severity. No prose.",
        schema=SCAN_SCHEMA,
        role=f"Scan {f}",
        model="flash",
    ),
)

confirmed_hits = [r for r in scan_results if r.get("issues")]
log(f"Scanned {len(scan_results)} files -> {len(confirmed_hits)} file(s) with confirmed issues.")

edit_results = []
if apply_edits and confirmed_hits:
    phase("Phase 2: Edit (Confirmed Hits Only)")
    edit_results = await parallel(
        confirmed_hits,
        lambda hit: agent(
            f"You own ONLY {hit['file']}. Apply minimal, surgical fixes for ONLY these confirmed issues:\n"
            f"{hit['issues']}\n"
            "Do not reformat adjacent code or touch other files.",
            schema=EDIT_SCHEMA,
            role=f"Edit {hit['file']}",
            model="inherit",
        ),
    )

phase("Phase 3: Verify (Independent Cross-Check)")
verify_results = []
if edit_results:
    verify_results = await parallel(
        edit_results,
        lambda ed: agent(
            f"Independently verify the patch in {ed['file']} ({ed['diff_summary']}).\n"
            "Confirm the issue is resolved with zero broken syntax or orphans.",
            schema=VERIFY_SCHEMA,
            role=f"Verify {ed['file']}",
            model="flash_lite",
        ),
    )

check_out = await call_tool(
    "run_command",
    CommandLine=verify_cmd,
    BypassSandbox=True,
    WaitMsBeforeAsync=10000,
    toolSummary="Run workflow verification gate",
)

log("=== Workflow Final Summary ===")
for hit in confirmed_hits:
    log(f"- HIT {hit['file']}: {len(hit['issues'])} issue(s) -> {hit['issues']}")
for v in verify_results:
    log(f"- VERIFY {v['file']}: {'PASS' if v['passed'] else 'FAIL'} — {v['notes']}")
log(f"Command gate output:\n{check_out[:1200]}")
