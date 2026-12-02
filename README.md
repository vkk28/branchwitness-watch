# BranchWitness Watch (Companion Kiro Crew App)

Autonomous, stateful Kiro Crew watcher companion to **[BranchWitness v4.0](https://github.com/vkk28/Branch-Witness)**.

## What It Does
- **Stateful Last-Verified-SHA Tracking (`state/verified-shas.json`):** Monitors `SwissTPH/WHO-VA` (WHO 2022 Verbal Autopsy standard) and `vkk28/Branch-Witness` (`CryptLock` level packs & repair gates) across scheduled cron runs, recording SHA transitions so unchanged releases aren't re-triaged blindly.
- **Deterministic Local Z3 Verification (\$0 Runtime LLM Cost):** Runs `branchwitness diff`, `branchwitness check`, and `branchwitness gate` via `@branchwitness/mcp` and `@branchwitness/cli`.
- **Kiro Crew Dashboard UI Card:** Renders watched repository watermarks, live Z3 deletion-minimal MUS alerts (`Id10304_a` 3-Clause Conflict Lock & `CryptLock` Room 1 3-Rune Soft-Lock), and Anti-Cheat Gate enforcement status directly inside Kiro Crew.

## Quick Install
```bash
kirocrew app install /Users/varunkashyap/Desktop/branchwitness-watch
kirocrew app enable branchwitness-watch
kirocrew doctor
```

## License
MIT — see [`LICENSE`](./LICENSE).
