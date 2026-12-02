# BranchWitness Watch (Companion Kiro Crew App)

Autonomous, stateful Kiro Crew watcher companion to [BranchWitness](https://github.com/vkk28/Branch-Witness).

## What It Does
- **Stateful Last-Verified-SHA Tracking (`state/verified-shas.json`):** Monitors `SwissTPH/WHO-VA` (WHO 2022 Verbal Autopsy standard) and `vkk28/Branch-Witness` (`CryptLock` level packs & repair gates) across scheduled cron runs, recording SHA transitions so unchanged releases aren't re-triaged blindly.
- **Deterministic Local Z3 Verification (\$0 Runtime LLM Cost):** Runs `branchwitness diff`, `branchwitness scan`, `branchwitness check`, and `branchwitness gate` via `@branchwitness/mcp` and `@branchwitness/cli`.
- **Verifies upstream content, not just SHAs:** When `SwissTPH/WHO-VA` HEAD moves, the watcher downloads the XLSForm at that commit, diffs it against the last verified commit (the latest release tag on the first run), and scans it for questions that can never be asked. On the first run this verified WHO's fix for [issue #94](https://github.com/SwissTPH/WHO-VA/issues/94) in commit `3eb71a0`: `Id10304_a` is reachable again, `Id10304` is asked under different conditions, and 468 of 470 questions are unchanged.
- **Kiro Crew Dashboard UI Card:** Renders watched repository watermarks, live Z3 deletion-minimal MUS alerts (`Id10304_a` 3-Clause Conflict Lock & `CryptLock` Room 1 3-Rune Soft-Lock), and Anti-Cheat Gate enforcement status directly inside Kiro Crew.

## Quick Install
```bash
kirocrew app install https://github.com/vkk28/branchwitness-watch
kirocrew app enable branchwitness-watch
kirocrew doctor
```

## License
MIT — see [`LICENSE`](./LICENSE).
