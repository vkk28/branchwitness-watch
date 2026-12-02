---
name: upstream-watch
description: Run a stateful BranchWitness Z3 verification scan tracking last-verified SHAs across SwissTPH/WHO-VA and vkk28/Branch-Witness and posting deletion-minimal MUS alerts.
---

# Skill: `upstream-watch`

1. Fetch latest HEAD/tag SHAs for `SwissTPH/WHO-VA` and `vkk28/Branch-Witness` and diff against `state/verified-shas.json`.
2. Execute `branchwitness diff` (WHO 2022 VA `v1.1` vs `v2.0`) and `branchwitness gate` (`CryptLock` Room 1 soft-lock, cheat control, and Kiro surgical repair) via `branchwitness-mcp` or `backend/watcher.py`.
3. Persist the updated last-verified SHAs and scan receipt to `state/verified-shas.json` so subsequent cron ticks know exactly what changed.
4. Surface structured Z3 alerts (`CONFIRMED_DEADLOCK`, `CONFIRMED_SPEC_VIOLATION`, `PROVEN_SAFE_SCOPED`) with exact scope bounds and deletion-minimal MUS clauses.
