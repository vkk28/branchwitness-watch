import { jsxs as a, Fragment as u, jsx as e } from "react/jsx-runtime";
import { useAppApi as U } from "@kirocrew/app-sdk";
import { PageHeader as $, StatCard as g, Card as f, CardTitle as x } from "@kirocrew/app-sdk/ui";
import { useState as m, useEffect as R } from "react";
const O = `
.bww { --bww-rule: color-mix(in srgb, currentColor 11%, transparent);
  --bww-rule-strong: color-mix(in srgb, currentColor 20%, transparent);
  --bww-dim: color-mix(in srgb, currentColor 58%, transparent);
  --bww-neg: #f0857c; --bww-pos: #5fc79a; }
.bww-mono { font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-variant-numeric: tabular-nums; font-variant-ligatures: none; }
.bww-dim { color: var(--bww-dim); }
.bww-stats { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }

.bww-status { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 10px 24px; padding: 10px 0; border-top: 1px solid var(--bww-rule); border-bottom: 1px solid var(--bww-rule); }
.bww-kv { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 28px; margin: 0; font-size: 12.5px; }
.bww-kv > div { display: flex; align-items: baseline; gap: 10px; }
.bww-kv dt { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--bww-dim); }
.bww-kv dd { margin: 0; }
.bww-who-kv { margin-top: 12px; }
.bww-btn { height: 30px; padding: 0 12px; border-radius: 6px; border: 1px solid var(--bww-rule-strong);
  background: transparent; color: inherit; font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;
  transition: background-color .12s ease, border-color .12s ease; }
.bww-btn:hover:not(:disabled) { background: color-mix(in srgb, currentColor 7%, transparent);
  border-color: color-mix(in srgb, currentColor 34%, transparent); }
.bww-btn:disabled { opacity: .5; cursor: default; }
.bww-btn:focus-visible { outline: 2px solid color-mix(in srgb, currentColor 55%, transparent); outline-offset: 2px; }
.bww-error { display: flex; gap: 10px; align-items: baseline; padding: 8px 0 0; font-size: 12.5px; color: var(--bww-neg); }

.bww-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.bww-head-meta { font-size: 11.5px; color: var(--bww-dim); white-space: nowrap; }

.bww-table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12.5px; }
.bww-table th { padding: 0 16px 7px 0; border-bottom: 1px solid var(--bww-rule-strong); text-align: left;
  font-size: 10.5px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--bww-dim);
  white-space: nowrap; }
.bww-table td { padding: 9px 16px 9px 0; border-bottom: 1px solid var(--bww-rule); vertical-align: baseline; }
.bww-table tr:last-child td { border-bottom: 0; }
.bww-table th:last-child, .bww-table td:last-child { padding-right: 0; }
.bww-table .bww-r { text-align: right; }
.bww-nowrap { white-space: nowrap; }
.bww-strong { font-weight: 600; }

.bww-mark { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.bww-mark::before { content: ""; width: 7px; height: 7px; background: currentColor; flex-shrink: 0; }
.bww-mark.is-dim::before { background: transparent; border: 1.5px solid currentColor; }
.bww .is-neg { color: var(--bww-neg); }
.bww .is-pos { color: var(--bww-pos); }

.bww-alerts { margin: 4px 0 0; padding: 0; list-style: none; }
.bww-alert { padding: 14px 0; border-top: 1px solid var(--bww-rule); }
.bww-alert:first-child { border-top: 0; padding-top: 8px; }
.bww-alert-top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 16px;
  font-size: 11.5px; }
.bww-alert-top > span:first-child { display: inline-flex; flex-wrap: wrap; gap: 4px 14px; align-items: baseline; }
.bww-alert-title { margin: 6px 0 0; font-size: 13.5px; font-weight: 600; }
.bww-alert-summary { margin: 3px 0 0; font-size: 12.5px; }
.bww-mus { margin: 10px 0 0; padding: 0 0 0 12px; border-left: 2px solid var(--bww-rule-strong); list-style: none; }
.bww-mus-head { font-size: 10.5px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--bww-dim);
  margin-bottom: 4px; }
.bww-mus li { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 6px; padding: 3px 0; font-size: 12px; }
.bww-mus-idx { color: var(--bww-dim); }
`, M = "/apps/branchwitness-watch/api", V = /^[0-9a-f]{7,40}$/i;
function p(i) {
  return i ? V.test(i) ? i.slice(0, 12) : i : "—";
}
function v(i) {
  if (!i) return "—";
  const r = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})/.exec(i);
  return r ? `${r[1]} ${r[2]} UTC` : i;
}
function j(i, r) {
  if (!i) return null;
  const h = Date.parse(i);
  if (Number.isNaN(h)) return null;
  const l = Math.max(0, Math.round((r - h) / 1e3));
  if (l < 60) return "just now";
  const d = Math.round(l / 60);
  if (d < 60) return `${d} min ago`;
  const c = Math.round(d / 60);
  return c < 48 ? `${c} h ago` : `${Math.round(c / 24)} d ago`;
}
const P = [
  { key: "antiCheatControl", label: "Anti-cheat control (naive door-deleting fix)", expectPassed: !1, expectExit: 2 },
  { key: "kiroSurgicalRepair", label: "Kiro surgical repair (flow-patcher)", expectPassed: !0, expectExit: 0 }
];
function Z() {
  var E;
  const i = U(), [r, h] = m(null), [l, d] = m(!0), [c, S] = m(!1), [k, b] = m(null), [z, H] = m(() => Date.now()), T = async () => {
    d(!0), b(null);
    try {
      const n = await i.get(`${M}/state`);
      h(n);
    } catch (n) {
      b(n instanceof Error ? n.message : String(n));
    } finally {
      d(!1);
    }
  }, L = async () => {
    S(!0), b(null);
    try {
      const n = await i.post(`${M}/scan`, {});
      h(n);
    } catch (n) {
      b(n instanceof Error ? n.message : String(n));
    } finally {
      S(!1);
    }
  };
  R(() => {
    T();
  }, []), R(() => {
    const n = window.setInterval(() => H(Date.now()), 3e4);
    return () => window.clearInterval(n);
  }, []);
  const y = r ? Object.values(r.repos) : [], N = (r == null ? void 0 : r.latestAlerts) ?? [], s = r == null ? void 0 : r.whoUpstream, o = (E = r == null ? void 0 : r.gateChecks) == null ? void 0 : E.antiCheatControl, D = (o == null ? void 0 : o.passed) === !1 ? "ENFORCED" : (o == null ? void 0 : o.passed) === !0 ? "NOT ENFORCED" : "PENDING", C = j(r == null ? void 0 : r.lastScanAt, z);
  return /* @__PURE__ */ a(u, { children: [
    /* @__PURE__ */ e(
      $,
      {
        title: "BranchWitness Watch",
        subtitle: "Stateful Z3 upstream watcher for SwissTPH/WHO-VA and vkk28/Branch-Witness"
      }
    ),
    /* @__PURE__ */ a("div", { className: "bww px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-5", children: [
      /* @__PURE__ */ e("style", { children: O }),
      /* @__PURE__ */ a("div", { className: "bww-stats", children: [
        /* @__PURE__ */ e(g, { label: "Watched Repos", value: r ? String(y.length) : "—", accent: !0 }),
        /* @__PURE__ */ e(g, { label: "Stateful Scans", value: r ? String(r.scanCount) : "—" }),
        /* @__PURE__ */ e(g, { label: "Z3 MUS Alerts", value: r ? String(N.length) : "—" }),
        /* @__PURE__ */ e(g, { label: "Anti-Cheat Gate", value: D })
      ] }),
      /* @__PURE__ */ a("div", { children: [
        /* @__PURE__ */ a("div", { className: "bww-status", children: [
          /* @__PURE__ */ a("dl", { className: "bww-kv", children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Last scan" }),
              /* @__PURE__ */ a("dd", { className: "bww-mono", children: [
                l && !r ? "loading…" : v(r == null ? void 0 : r.lastScanAt),
                C && /* @__PURE__ */ a("span", { className: "bww-dim", children: [
                  " · ",
                  C
                ] })
              ] })
            ] }),
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Scan" }),
              /* @__PURE__ */ a("dd", { className: "bww-mono", children: [
                "#",
                (r == null ? void 0 : r.scanCount) ?? 0
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e("button", { className: "bww-btn", onClick: () => void L(), disabled: c, children: c ? "Running Z3 Watch Scan…" : "Run Live Watch Scan" })
        ] }),
        k && /* @__PURE__ */ a("p", { className: "bww-error", role: "alert", children: [
          /* @__PURE__ */ e("span", { className: "bww-mark", children: "ERROR" }),
          /* @__PURE__ */ e("span", { children: k })
        ] })
      ] }),
      /* @__PURE__ */ a(f, { children: [
        /* @__PURE__ */ a("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(x, { children: "Upstream SHA watermarks" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "last verified commit per repository" })
        ] }),
        l && !r ? /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: "Loading stateful SHA tracker…" }) : /* @__PURE__ */ a("table", { className: "bww-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Repository" }),
            /* @__PURE__ */ e("th", { children: "Source" }),
            /* @__PURE__ */ e("th", { children: "Last verified" }),
            /* @__PURE__ */ e("th", { children: "Previous" }),
            /* @__PURE__ */ e("th", { children: "Status" }),
            /* @__PURE__ */ e("th", { className: "bww-r", children: "Verified at" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: y.map((n) => /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ e("td", { className: "bww-strong bww-nowrap", children: n.repo }),
            /* @__PURE__ */ a("td", { className: "bww-dim", children: [
              n.source ?? "—",
              n.latestTag && /* @__PURE__ */ a(u, { children: [
                " · tag ",
                /* @__PURE__ */ e("span", { className: "bww-mono", children: n.latestTag })
              ] })
            ] }),
            /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap", title: n.lastVerifiedSha, children: p(n.lastVerifiedSha) }),
            /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap bww-dim", title: n.previousVerifiedSha ?? void 0, children: p(n.previousVerifiedSha) }),
            /* @__PURE__ */ e("td", { className: "bww-nowrap", children: n.changedSinceLastScan ? /* @__PURE__ */ e("span", { className: "bww-mark", children: "Advanced this scan" }) : /* @__PURE__ */ e("span", { className: "bww-mark is-dim bww-dim", children: "Unchanged" }) }),
            /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap bww-r bww-dim", children: v(n.verifiedAt) })
          ] }, n.repo)) })
        ] })
      ] }),
      /* @__PURE__ */ a(f, { children: [
        /* @__PURE__ */ a("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(x, { children: "WHO-VA form at upstream HEAD" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "workbook downloaded and verified per commit" })
        ] }),
        s ? /* @__PURE__ */ a(u, { children: [
          /* @__PURE__ */ a("dl", { className: "bww-kv bww-who-kv", children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Status" }),
              /* @__PURE__ */ e("dd", { children: /* @__PURE__ */ e("span", { className: `bww-mark ${s.status === "verified" ? "is-pos" : "is-neg"}`, children: s.status === "verified" ? "Verified" : s.status === "offline" ? "Offline" : "Error" }) })
            ] }),
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Compared" }),
              /* @__PURE__ */ a("dd", { className: "bww-mono", children: [
                p(s.baselineSha),
                " → ",
                p(s.verifiedSha),
                s.baselineLabel && /* @__PURE__ */ a("span", { className: "bww-dim", children: [
                  " · baseline: ",
                  s.baselineLabel
                ] })
              ] })
            ] }),
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Verified" }),
              /* @__PURE__ */ e("dd", { className: "bww-mono", children: v(s.verifiedAt) })
            ] })
          ] }),
          s.headMessage && /* @__PURE__ */ a("p", { className: "bww-dim", style: { margin: "8px 0 0", fontSize: 12.5 }, children: [
            "HEAD commit: ",
            /* @__PURE__ */ e("span", { className: "bww-mono", children: p(s.verifiedSha) }),
            " “",
            s.headMessage,
            "”",
            s.headDate && /* @__PURE__ */ a(u, { children: [
              " · ",
              v(s.headDate)
            ] })
          ] }),
          s.status !== "verified" && s.error && /* @__PURE__ */ a("p", { className: "bww-error", children: [
            /* @__PURE__ */ e("span", { className: "bww-mark", children: s.status.toUpperCase() }),
            /* @__PURE__ */ a("span", { children: [
              s.error,
              ". Showing the last verified commit, not HEAD."
            ] })
          ] }),
          s.diff && /* @__PURE__ */ a("table", { className: "bww-table", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
              /* @__PURE__ */ e("th", { children: "Changed question" }),
              /* @__PURE__ */ e("th", { children: "Change" }),
              /* @__PURE__ */ e("th", { className: "bww-r", children: "Reachable before → after" })
            ] }) }),
            /* @__PURE__ */ e("tbody", { children: s.diff.changes.length === 0 ? /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: 3, className: "bww-dim", children: "No behaviour change since the baseline." }) }) : s.diff.changes.map((n) => /* @__PURE__ */ a("tr", { children: [
              /* @__PURE__ */ a("td", { children: [
                /* @__PURE__ */ e("div", { className: "bww-mono bww-strong", children: n.outcomeId }),
                n.label && /* @__PURE__ */ e("div", { className: "bww-dim", style: { fontSize: 12 }, children: n.label })
              ] }),
              /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap", children: /* @__PURE__ */ e("span", { className: `bww-mark ${n.kind === "BECAME_UNREACHABLE" ? "is-neg" : n.kind === "BECAME_REACHABLE" ? "is-pos" : "is-dim"}`, children: n.kind }) }),
              /* @__PURE__ */ a("td", { className: "bww-mono bww-r bww-nowrap", children: [
                String(n.reachableBefore),
                " → ",
                String(n.reachableAfter)
              ] })
            ] }, n.outcomeId)) })
          ] }),
          /* @__PURE__ */ a("dl", { className: "bww-kv", style: { marginTop: 12 }, children: [
            s.diff && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Unchanged" }),
              /* @__PURE__ */ a("dd", { className: "bww-mono", children: [
                s.diff.provenUnchangedCount,
                "/",
                s.diff.totalOutcomesChecked,
                /* @__PURE__ */ a("span", { className: "bww-dim", children: [
                  " · ",
                  s.diff.totalSolveMs,
                  " ms"
                ] })
              ] })
            ] }),
            s.scan && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Never asked at HEAD" }),
              /* @__PURE__ */ a("dd", { className: "bww-mono", children: [
                /* @__PURE__ */ e("span", { className: s.scan.unreachable.length > 0 ? "is-neg" : "is-pos", children: s.scan.unreachable.length }),
                /* @__PURE__ */ a("span", { className: "bww-dim", children: [
                  " ",
                  "of ",
                  s.scan.totalOutcomesChecked,
                  " · ",
                  s.scan.totalSolveMs,
                  " ms",
                  s.scan.unknownCount ? ` · ${s.scan.unknownCount} unknown` : ""
                ] })
              ] })
            ] }),
            (r == null ? void 0 : r.releaseRegression) && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ a("dt", { children: [
                r.releaseRegression.from,
                " → ",
                r.releaseRegression.to,
                " regression"
              ] }),
              /* @__PURE__ */ a("dd", { children: [
                /* @__PURE__ */ e("span", { className: "bww-mono", children: r.releaseRegression.outcomeId }),
                /* @__PURE__ */ a("span", { className: "bww-dim", children: [
                  " · ",
                  r.releaseRegression.statusAtHead
                ] })
              ] })
            ] })
          ] })
        ] }) : /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: l ? "Loading…" : "Not verified yet. Run a live watch scan." })
      ] }),
      /* @__PURE__ */ a(f, { children: [
        /* @__PURE__ */ a("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(x, { children: "Z3 verification alerts" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "deletion-minimal MUS per finding" })
        ] }),
        N.length === 0 ? /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: "No alerts recorded yet. Run a live watch scan to check both upstreams." }) : /* @__PURE__ */ e("ol", { className: "bww-alerts", children: N.map((n) => /* @__PURE__ */ a("li", { className: "bww-alert", children: [
          /* @__PURE__ */ a("div", { className: "bww-alert-top", children: [
            /* @__PURE__ */ a("span", { children: [
              /* @__PURE__ */ e("span", { className: "bww-mark bww-mono is-neg", children: n.verdict }),
              /* @__PURE__ */ e("span", { className: "bww-dim", children: n.repo }),
              /* @__PURE__ */ a("span", { className: "bww-dim", children: [
                "severity ",
                n.severity
              ] })
            ] }),
            n.solveMs !== void 0 && /* @__PURE__ */ a("span", { className: "bww-mono bww-dim", children: [
              n.solveMs.toFixed(2),
              " ms solve"
            ] })
          ] }),
          /* @__PURE__ */ e("h4", { className: "bww-alert-title", children: n.title }),
          /* @__PURE__ */ e("p", { className: "bww-alert-summary text-muted", children: n.summary }),
          n.musClauses.length > 0 && /* @__PURE__ */ a("div", { className: "bww-mus", children: [
            /* @__PURE__ */ a("div", { className: "bww-mus-head", children: [
              "MUS · ",
              n.musClauses.length,
              " clause",
              n.musClauses.length === 1 ? "" : "s"
            ] }),
            /* @__PURE__ */ e("ol", { style: { margin: 0, padding: 0, listStyle: "none" }, children: n.musClauses.map((t, w) => /* @__PURE__ */ a("li", { children: [
              /* @__PURE__ */ e("span", { className: "bww-mono bww-mus-idx", children: w + 1 }),
              /* @__PURE__ */ e("span", { className: "bww-mono", children: t })
            ] }, w)) })
          ] })
        ] }, n.id)) })
      ] }),
      /* @__PURE__ */ a(f, { children: [
        /* @__PURE__ */ a("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(x, { children: "Repair gate checks" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "3-check Z3 gate · exit 0 passes, exit 2 rejects" })
        ] }),
        r != null && r.gateChecks ? /* @__PURE__ */ a("table", { className: "bww-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Fixture" }),
            /* @__PURE__ */ e("th", { children: "Expected" }),
            /* @__PURE__ */ e("th", { children: "Verdict" }),
            /* @__PURE__ */ e("th", { className: "bww-r", children: "Exit" }),
            /* @__PURE__ */ e("th", { className: "bww-r", children: "Result" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: P.map((n) => {
            var A;
            const t = (A = r.gateChecks) == null ? void 0 : A[n.key], w = t ? t.passed === n.expectPassed && t.exitCode === n.expectExit : null;
            return /* @__PURE__ */ a("tr", { children: [
              /* @__PURE__ */ a("td", { children: [
                /* @__PURE__ */ e("div", { className: "bww-strong", children: n.label }),
                (t == null ? void 0 : t.target) && /* @__PURE__ */ e("div", { className: "bww-mono bww-dim", style: { fontSize: 11.5 }, children: t.target })
              ] }),
              /* @__PURE__ */ a("td", { className: "bww-dim bww-nowrap", children: [
                n.expectPassed ? "pass" : "reject",
                " (exit ",
                n.expectExit,
                ")"
              ] }),
              /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap", children: (t == null ? void 0 : t.verdict) ?? "—" }),
              /* @__PURE__ */ e("td", { className: "bww-mono bww-r", children: (t == null ? void 0 : t.exitCode) ?? "—" }),
              /* @__PURE__ */ e("td", { className: "bww-r bww-nowrap", children: w === null ? /* @__PURE__ */ e("span", { className: "bww-dim", children: "not run" }) : /* @__PURE__ */ a("span", { className: `bww-mark ${w ? "is-pos" : "is-neg"}`, children: [
                t != null && t.passed ? "Passed" : "Rejected",
                w ? " · as expected" : " · unexpected"
              ] }) })
            ] }, n.key);
          }) })
        ] }) : /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: l ? "Loading gate results…" : "No gate results recorded yet." })
      ] })
    ] })
  ] });
}
export {
  Z as default
};
