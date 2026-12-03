"""Kiro Crew script cron for BranchWitness Watch.

Runs one stateful scan with no model turn and no tool-approval prompt: it imports the
same watcher the dashboard's "Run Live Watch Scan" button uses, which calls the local
`@branchwitness/cli` build directly (no `branchwitness-mcp` install needed).
"""

from __future__ import annotations

import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

from watcher import run_stateful_watch_scan  # noqa: E402


def _summary(state: dict) -> str:
    lines = [f"BranchWitness Watch scan #{state.get('scanCount')} at {state.get('lastScanAt')}"]
    for repo, info in (state.get("repos") or {}).items():
        sha = (info.get("lastVerifiedSha") or "none")[:12]
        moved = " (changed)" if info.get("changedSinceLastScan") else ""
        lines.append(f"- {repo}: {sha}{moved}")
    who = state.get("whoUpstream") or {}
    if who:
        diff = who.get("diff") or {}
        scan = who.get("scan") or {}
        lines.append(
            f"- WHO-VA upstream: {who.get('status')}"
            + (f", {who.get('error')}" if who.get("error") else "")
            + (f", diff {diff.get('verdict')} {diff.get('provenUnchangedCount')}/{diff.get('totalOutcomesChecked')} unchanged" if diff else "")
            + (f", {len(scan.get('unreachable') or [])} never asked at HEAD" if scan else "")
        )
    for key, g in (state.get("gateChecks") or {}).items():
        lines.append(f"- gate {key}: {g.get('verdict')} exit {g.get('exitCode')} passed={g.get('passed')}")
    for a in state.get("latestAlerts") or []:
        lines.append(f"- ALERT {a.get('verdict')}: {a.get('title')}")
    return "\n".join(lines)


def run(ctx):
    from kiro_crew.cron_script import Report

    state = run_stateful_watch_scan()
    raise Report(_summary(state))
