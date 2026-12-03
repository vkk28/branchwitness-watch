---
name: upstream-watch
description: Run a stateful BranchWitness Z3 verification scan tracking last-verified SHAs across SwissTPH/WHO-VA and vkk28/Branch-Witness and posting deletion-minimal MUS alerts.
---

# Skill: `upstream-watch`

1. Fetch latest HEAD/tag SHAs for `SwissTPH/WHO-VA` and `vkk28/Branch-Witness` and compare against `data/state/verified-shas.json`.
2. For `SwissTPH/WHO-VA`, verify content, not just the SHA: when HEAD moved, download `WHOVA2022_XLS_form_for_ODK.xlsx` at HEAD and at the last verified commit (the latest release tag on the first run), then run `branchwitness diff <baseline> <head>` (which questions changed behaviour) and `branchwitness scan <head>` (which questions can never be asked). Only a successful run advances the verified SHA.
3. Run `branchwitness diff` on the WHO 2022 VA `v1.1` → `v2.0` release pair and report whether that regression is still present at HEAD or fixed upstream, plus `branchwitness check`/`gate` on the `CryptLock` Room 1 soft-lock, cheat control, and Kiro surgical repair.
4. Persist the verification result and scan receipt to `data/state/verified-shas.json` (workbooks are cached in `data/state/forms/`). Kiro Crew keeps `data/` across app updates.
5. Raise alerts only for verified findings: questions unreachable at the verified upstream commit, and CryptLock soft-locks. Each alert carries its typed verdict (`CONFIRMED_DEADLOCK`, `CONFIRMED_SPEC_VIOLATION`, `PROVEN_SAFE_SCOPED`), scope, and deletion-minimal MUS clauses.


The scheduled `branchwitness-upstream-watch` cron runs `backend/cron_scan.py:run` as a script job: no model turn, no approval prompt, and no `branchwitness-mcp` install. It calls the local `@branchwitness/cli` build (`$BRANCHWITNESS_REPO`, default `~/Desktop/BranchWitness`).
