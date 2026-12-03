"""Stateful BranchWitness Watch scanner for Kiro Crew.

Tracks last-verified commit/release SHAs for:
  - vkk28/Branch-Witness (CryptLock level packs + repair gates)
  - SwissTPH/WHO-VA (WHO 2022 Verbal Autopsy XLSForm standard)

Executes real deterministic Z3 formal verification via `@branchwitness/cli`
and persists scan history & SHA watermarks in `state/verified-shas.json`.

For SwissTPH/WHO-VA the watcher verifies content, not just SHAs: it downloads the
workbook at upstream HEAD, diffs it against the last verified commit, and scans it
for questions that can never be asked. Downloaded workbooks are cached in
`state/forms/` by commit.
"""

from __future__ import annotations

import datetime as dt
import json
import os
import pathlib
import re
import shutil
import subprocess
import urllib.request
from typing import Any

APP_ROOT = pathlib.Path(__file__).resolve().parent.parent
# Kiro Crew keeps only the app's `data/` folder across `kirocrew app update`; every other
# file is replaced from the source tree. State therefore lives under `data/state/`.
LEGACY_STATE_DIR = APP_ROOT / "state"
STATE_DIR = pathlib.Path(os.environ.get("BRANCHWITNESS_WATCH_STATE_DIR", str(APP_ROOT / "data" / "state")))
STATE_FILE = STATE_DIR / "verified-shas.json"
FORMS_DIR = STATE_DIR / "forms"

WHO_REPO = "SwissTPH/WHO-VA"
WHO_WORKBOOK = "WHOVA2022_XLS_form_for_ODK.xlsx"
SHA_RE = re.compile(r"^[0-9a-f]{40}$")
def _resolve_bw_repo() -> pathlib.Path:
    env_path = os.environ.get("BRANCHWITNESS_REPO")
    if env_path:
        return pathlib.Path(env_path)
    for candidate in (
        APP_ROOT.parent / "BranchWitness",
        pathlib.Path.home() / "Desktop/BranchWitness",
    ):
        if (candidate / "packages/branchwitness-cli/dist/cli.js").exists():
            return candidate
    return APP_ROOT.parent / "BranchWitness"


BW_REPO = _resolve_bw_repo()
CLI_BIN = BW_REPO / "packages/branchwitness-cli/dist/cli.js"
NODE_BIN = os.environ.get("NODE_BIN") or shutil.which("node") or "/opt/homebrew/bin/node"


def _utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z")


def _github_json(url: str) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "branchwitness-watch/1.0.0",
        },
    )
    with urllib.request.urlopen(req, timeout=12) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_watched_shas() -> dict[str, dict[str, Any]]:
    """Fetch current upstream commit/tag SHAs for watched repositories."""
    out: dict[str, dict[str, Any]] = {}

    # 1. SwissTPH/WHO-VA (tags + default branch HEAD)
    who_info: dict[str, Any] = {
        "repo": "SwissTPH/WHO-VA",
        "url": "https://github.com/SwissTPH/WHO-VA",
        "trackedTags": ["2022.1.1", "2022.2.0"],
    }
    try:
        commits = _github_json("https://api.github.com/repos/SwissTPH/WHO-VA/commits?per_page=1")
        if isinstance(commits, list) and commits:
            who_info["headSha"] = commits[0]["sha"]
            who_info["headDate"] = commits[0]["commit"]["committer"]["date"]
            who_info["headMessage"] = commits[0]["commit"]["message"].splitlines()[0]
        tags = _github_json("https://api.github.com/repos/SwissTPH/WHO-VA/tags?per_page=5")
        if isinstance(tags, list):
            who_info["latestTag"] = tags[0]["name"] if tags else "2022.2.0"
            who_info["tagShas"] = {t["name"]: t["commit"]["sha"] for t in tags[:4]}
        who_info["source"] = "github-api-live"
    except Exception as exc:
        who_info["headSha"] = "offline-fallback"
        who_info["source"] = f"offline ({exc})"
    out["SwissTPH/WHO-VA"] = who_info

    # 2. vkk28/Branch-Witness (GitHub API + local workspace HEAD)
    bw_info: dict[str, Any] = {
        "repo": "vkk28/Branch-Witness",
        "url": "https://github.com/vkk28/Branch-Witness",
    }
    local_sha = None
    try:
        res = subprocess.run(
            ["git", "-C", str(BW_REPO), "rev-parse", "HEAD"],
            capture_output=True,
            text=True,
            timeout=5,
        )
        if res.returncode == 0 and res.stdout.strip():
            local_sha = res.stdout.strip()
    except Exception:
        pass
    try:
        commits = _github_json("https://api.github.com/repos/vkk28/Branch-Witness/commits?per_page=1")
        if isinstance(commits, list) and commits:
            bw_info["remoteHeadSha"] = commits[0]["sha"]
            bw_info["source"] = "github-api-live"
        else:
            bw_info["remoteHeadSha"] = None
            bw_info["source"] = "local-workspace (remote empty)"
    except Exception:
        bw_info["remoteHeadSha"] = None
        bw_info["source"] = "local-workspace"
    bw_info["headSha"] = bw_info.get("remoteHeadSha") or local_sha or "uncommitted-workspace"
    bw_info["localSha"] = local_sha
    out["vkk28/Branch-Witness"] = bw_info

    return out


def _run_bw_cli(args: list[str]) -> dict[str, Any]:
    proc = subprocess.run(
        [NODE_BIN, str(CLI_BIN), *args, "--json"],
        cwd=str(BW_REPO),
        capture_output=True,
        text=True,
        timeout=90,
    )
    stdout = proc.stdout.strip()
    parsed = None
    if stdout:
        try:
            parsed = json.loads(stdout)
        except json.JSONDecodeError:
            parsed = {"raw": stdout}
    return {
        "exitCode": proc.returncode,
        "result": parsed,
        "stderr": proc.stderr.strip() or None,
    }


def _download_who_workbook(sha: str) -> pathlib.Path:
    """Download the WHO VA XLSForm exactly as it exists at `sha` (cached per commit)."""
    FORMS_DIR.mkdir(parents=True, exist_ok=True)
    dest = FORMS_DIR / f"who-va-{sha[:12]}.xlsx"
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    url = f"https://raw.githubusercontent.com/{WHO_REPO}/{sha}/{WHO_WORKBOOK}"
    req = urllib.request.Request(url, headers={"User-Agent": "branchwitness-watch/1.0.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    if not data.startswith(b"PK"):
        raise RuntimeError(f"{url} did not return an .xlsx workbook")
    tmp = dest.with_suffix(".part")
    tmp.write_bytes(data)
    tmp.replace(dest)
    return dest


def _cli_result(run: dict[str, Any], required_key: str, what: str) -> dict[str, Any]:
    """CLI exit 0 = clean, 2 = finding; anything else (or a missing payload) is a failed check."""
    res = run.get("result") or {}
    if run.get("exitCode") not in (0, 2) or required_key not in res:
        raise RuntimeError(f"{what} failed (exit {run.get('exitCode')}): {run.get('stderr') or 'no JSON output'}")
    return res


def verify_who_upstream(prev_state: dict[str, Any], who_info: dict[str, Any], now: str) -> dict[str, Any]:
    """Verify the WHO VA form at upstream HEAD against the last content-verified version.

    1. Baseline = the last commit whose workbook was actually verified; on the first run,
       the latest release tag (e.g. 2022.2.0).
    2. Download both workbooks at those exact SHAs, then run
         branchwitness diff <baseline> <head>   (which questions changed behaviour)
         branchwitness scan <head>              (which questions can never be asked at HEAD)
    3. Only a successful run advances `verifiedSha`; on failure the previous result is kept.
    """
    prev = prev_state.get("whoUpstream") or {}
    head = who_info.get("headSha") or ""
    if not SHA_RE.match(head):
        return {**prev, "status": "offline", "error": f"upstream HEAD unavailable ({who_info.get('source')})", "checkedAt": now}

    if prev.get("status") == "verified" and prev.get("verifiedSha") == head:
        return {**prev, "checkedAt": now, "changedSinceLastScan": False}

    tag = who_info.get("latestTag")
    baseline_sha = prev.get("verifiedSha")
    baseline_label = "last verified commit"
    if not baseline_sha:
        baseline_sha = (who_info.get("tagShas") or {}).get(tag or "")
        baseline_label = f"release tag {tag}"
    if not baseline_sha or not SHA_RE.match(baseline_sha):
        return {**prev, "status": "error", "error": "no baseline release SHA available", "checkedAt": now}

    try:
        base_path = _download_who_workbook(baseline_sha)
        head_path = _download_who_workbook(head)
        diff = _cli_result(_run_bw_cli(["diff", str(base_path), str(head_path)]), "divergences", "branchwitness diff")
        scan = _cli_result(_run_bw_cli(["scan", str(head_path)]), "unreachable", "branchwitness scan")
    except Exception as exc:  # network, conversion, or solver failure: keep the last good result
        return {**prev, "status": "error", "error": str(exc), "checkedAt": now}

    return {
        "status": "verified",
        "workbook": WHO_WORKBOOK,
        "baselineSha": baseline_sha,
        "baselineLabel": baseline_label,
        "verifiedSha": head,
        "headDate": who_info.get("headDate"),
        "headMessage": who_info.get("headMessage"),
        "verifiedAt": now,
        "checkedAt": now,
        "changedSinceLastScan": True,
        "diff": {
            "verdict": diff.get("verdict"),
            "totalOutcomesChecked": diff.get("totalOutcomesChecked"),
            "provenUnchangedCount": diff.get("provenUnchangedCount"),
            "totalSolveMs": diff.get("totalSolveMs"),
            "changes": [
                {
                    "outcomeId": d.get("outcomeId"),
                    "label": d.get("label"),
                    "kind": d.get("kind"),
                    "reachableBefore": d.get("reachableBefore"),
                    "reachableAfter": d.get("reachableAfter"),
                }
                for d in diff.get("divergences", [])
            ],
        },
        "scan": {
            "verdict": scan.get("verdict"),
            "totalOutcomesChecked": scan.get("totalOutcomesChecked"),
            "reachableCount": scan.get("reachableCount"),
            "unknownCount": len(scan.get("unknown", [])),
            "totalSolveMs": scan.get("totalSolveMs"),
            "unreachable": [
                {
                    "outcomeId": u.get("outcomeId"),
                    "label": u.get("label"),
                    "musClauses": [c.get("label") for c in (u.get("mus") or {}).get("clauses", [])],
                    "solveMs": u.get("solveMs"),
                }
                for u in scan.get("unreachable", [])
            ],
        },
    }


def _migrate_legacy_state() -> None:
    """Copy state from the pre-1.1 `state/` folder into `data/state/` once."""
    legacy = LEGACY_STATE_DIR / "verified-shas.json"
    if STATE_FILE.exists() or not legacy.exists() or LEGACY_STATE_DIR.resolve() == STATE_DIR.resolve():
        return
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(legacy, STATE_FILE)
    legacy_forms = LEGACY_STATE_DIR / "forms"
    if legacy_forms.is_dir():
        shutil.copytree(legacy_forms, FORMS_DIR, dirs_exist_ok=True)


def _write_state(state: dict[str, Any]) -> None:
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    tmp = STATE_FILE.with_suffix(f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    tmp.replace(STATE_FILE)


def load_state() -> dict[str, Any]:
    _migrate_legacy_state()
    if STATE_FILE.exists():
        try:
            return json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {
        "app": "branchwitness-watch",
        "version": "1.0.0",
        "scanCount": 0,
        "lastScanAt": None,
        "repos": {},
        "latestAlerts": [],
        "history": [],
    }


def run_stateful_watch_scan() -> dict[str, Any]:
    """Run one scan. A file lock keeps the cron and the dashboard button from racing."""
    import fcntl

    STATE_DIR.mkdir(parents=True, exist_ok=True)
    with open(STATE_DIR / ".scan.lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        return _run_scan_locked()


def _run_scan_locked() -> dict[str, Any]:
    prev_state = load_state()
    prev_repos = prev_state.get("repos", {})
    now = _utc_now()

    fetched_repos = fetch_watched_shas()
    sha_changes: list[dict[str, Any]] = []
    for repo_key, info in fetched_repos.items():
        if repo_key == WHO_REPO:
            continue  # WHO-VA is only "verified" once its workbook content passes Z3 (below)
        prev_sha = prev_repos.get(repo_key, {}).get("lastVerifiedSha")
        cur_sha = info.get("headSha")
        changed = prev_sha != cur_sha
        info["previousVerifiedSha"] = prev_sha
        info["lastVerifiedSha"] = cur_sha
        info["changedSinceLastScan"] = changed
        info["verifiedAt"] = now
        if changed:
            sha_changes.append({"repo": repo_key, "from": prev_sha, "to": cur_sha})

    # Verify the WHO VA workbook at upstream HEAD (download -> diff vs last verified -> scan)
    who_info = fetched_repos[WHO_REPO]
    who_up = verify_who_upstream(prev_state, who_info, now)
    who_verified = who_up.get("status") == "verified"
    who_info["lastVerifiedSha"] = who_up.get("verifiedSha")
    who_info["previousVerifiedSha"] = who_up.get("baselineSha")
    who_info["changedSinceLastScan"] = bool(who_verified and who_up.get("changedSinceLastScan"))
    who_info["verifiedAt"] = who_up.get("verifiedAt")
    who_info["verificationStatus"] = who_up.get("status")
    if who_info["changedSinceLastScan"]:
        sha_changes.append({"repo": WHO_REPO, "from": who_up.get("baselineSha"), "to": who_up.get("verifiedSha")})

    # Execute real deterministic Z3 scans via @branchwitness/cli
    who_diff = _run_bw_cli([
        "diff",
        "fixtures/who-va/WHO_VA_2022_1_1.xml",
        "fixtures/who-va/WHO_VA_2022_2_0.xml",
    ])
    crypt_room1 = _run_bw_cli([
        "check",
        "apps/crypt-lock/src/presets/room1-softlock.json",
    ])
    crypt_cheat_gate = _run_bw_cli([
        "gate",
        "--mode",
        "bmc",
        "apps/crypt-lock/src/presets/room1-naive-cheat.json",
    ])
    crypt_repaired_path = (
        "apps/crypt-lock/src/presets/room1-kiro-repaired.json"
        if (BW_REPO / "apps/crypt-lock/src/presets/room1-kiro-repaired.json").exists()
        else "apps/crypt-lock/src/presets/room1-patched.json"
    )
    crypt_patch_gate = _run_bw_cli([
        "gate",
        "--mode",
        "bmc",
        crypt_repaired_path,
    ])

    alerts: list[dict[str, Any]] = []

    # Alerts for WHO come only from the verified workbook at upstream HEAD: a question
    # that can never be asked there is a live defect; anything already fixed is not.
    # If this scan could not verify HEAD, the last verified commit's result still stands
    # (it is labelled with that commit, never presented as HEAD).
    has_who_result = bool(who_up.get("scan")) and bool(who_up.get("verifiedSha"))
    head_unreachable = (who_up.get("scan") or {}).get("unreachable", []) if has_who_result else []
    head_short = (who_up.get("verifiedSha") or "")[:7]
    where = f"upstream HEAD {head_short}" if who_verified else f"last verified commit {head_short}"
    for u in head_unreachable:
        alerts.append({
            "id": f"who-va-head-{u.get('outcomeId')}",
            "severity": "high",
            "repo": WHO_REPO,
            "verdict": "CONFIRMED_DEADLOCK",
            "title": f"{u.get('outcomeId')} can never be asked at {where}",
            "summary": u.get("label") or "",
            "musClauses": u.get("musClauses", []),
            "solveMs": u.get("solveMs"),
        })

    # Historical release regression (v1.1 -> v2.0 tags), tracked against the state of HEAD
    who_res = who_diff.get("result") or {}
    release_regression = None
    if who_res.get("divergences"):
        div = who_res["divergences"][0]
        oid = div.get("outcomeId")
        if not has_who_result:
            status_at_head = "unknown (upstream not verified yet)"
        elif any(u.get("outcomeId") == oid for u in head_unreachable):
            status_at_head = f"still unreachable at {where}"
        else:
            status_at_head = f"fixed upstream (reachable at {where})"
        release_regression = {
            "from": "2022.1.1",
            "to": "2022.2.0",
            "outcomeId": oid,
            "kind": div.get("kind"),
            "verdict": div.get("verdict"),
            "musClauses": [c.get("label") for c in (div.get("musAfter") or {}).get("clauses", [])],
            "statusAtHead": status_at_head,
            "solveMs": who_res.get("totalSolveMs"),
        }

    c1_res = crypt_room1.get("result") or {}
    if c1_res.get("verdict") == "CONFIRMED_DEADLOCK":
        alerts.append({
            "id": "cryptlock-room1-softlock",
            "severity": "high",
            "repo": "vkk28/Branch-Witness",
            "verdict": c1_res.get("verdict"),
            "title": "CryptLock Room 1 reachable soft-lock trap detected (BMC K=10)",
            "summary": c1_res.get("scopeSummary"),
            "musClauses": [c.get("label") for c in (c1_res.get("mus") or {}).get("clauses", [])],
            "solveMs": c1_res.get("solveMs"),
        })

    cheat_res = crypt_cheat_gate.get("result") or {}
    patch_res = crypt_patch_gate.get("result") or {}

    scan_record = {
        "scanNumber": int(prev_state.get("scanCount", 0)) + 1,
        "timestamp": now,
        "shaChanges": sha_changes,
        "alertCount": len(alerts),
        "whoVerdict": who_res.get("verdict"),
        "whoUpstream": {
            "status": who_up.get("status"),
            "verifiedSha": who_up.get("verifiedSha"),
            "baselineSha": who_up.get("baselineSha"),
            "changes": len((who_up.get("diff") or {}).get("changes", [])),
            "unreachableAtHead": len(head_unreachable),
        },
        "cryptRoom1Verdict": c1_res.get("verdict"),
        "antiCheatControlRejected": not bool(cheat_res.get("passed", True)),
        "kiroRepairGatePassed": bool(patch_res.get("passed", False)),
    }

    next_state = {
        "app": "branchwitness-watch",
        "version": "1.0.0",
        "scanCount": scan_record["scanNumber"],
        "lastScanAt": now,
        "repos": fetched_repos,
        "latestAlerts": alerts,
        "whoUpstream": who_up,
        "releaseRegression": release_regression,
        "gateChecks": {
            "antiCheatControl": {
                "target": "apps/crypt-lock/src/presets/room1-naive-cheat.json",
                "exitCode": crypt_cheat_gate["exitCode"],
                "verdict": cheat_res.get("verdict"),
                "passed": cheat_res.get("passed"),
            },
            "kiroSurgicalRepair": {
                "target": crypt_repaired_path,
                "exitCode": crypt_patch_gate["exitCode"],
                "verdict": patch_res.get("verdict"),
                "passed": patch_res.get("passed"),
            },
        },
        "history": (prev_state.get("history", []) + [scan_record])[-25:],
    }

    _write_state(next_state)
    return next_state


if __name__ == "__main__":
    result = run_stateful_watch_scan()
    print(json.dumps(result, indent=2))
