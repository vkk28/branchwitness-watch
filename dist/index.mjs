import { jsxs as t, Fragment as k, jsx as e } from "react/jsx-runtime";
import { useAppApi as P } from "@kirocrew/app-sdk";
import { PageHeader as W, StatCard as b, Card as u, CardTitle as g } from "@kirocrew/app-sdk/ui";
import { useState as p, useEffect as C } from "react";
const L = `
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
.is-neg { color: var(--bww-neg); }
.is-pos { color: var(--bww-pos); }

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
`, V = /^[0-9a-f]{7,40}$/i;
function E(s) {
  return s ? V.test(s) ? s.slice(0, 12) : s : "—";
}
function R(s) {
  if (!s) return "—";
  const r = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})/.exec(s);
  return r ? `${r[1]} ${r[2]} UTC` : s;
}
function O(s, r) {
  if (!s) return null;
  const w = Date.parse(s);
  if (Number.isNaN(w)) return null;
  const i = Math.max(0, Math.round((r - w) / 1e3));
  if (i < 60) return "just now";
  const l = Math.round(i / 60);
  if (l < 60) return `${l} min ago`;
  const c = Math.round(l / 60);
  return c < 48 ? `${c} h ago` : `${Math.round(c / 24)} d ago`;
}
const U = [
  { key: "antiCheatControl", label: "Anti-cheat control (naive door-deleting fix)", expectPassed: !1, expectExit: 2 },
  { key: "kiroSurgicalRepair", label: "Kiro surgical repair (flow-patcher)", expectPassed: !0, expectExit: 0 }
];
function Z() {
  var y;
  const s = P(), [r, w] = p(null), [i, l] = p(!0), [c, x] = p(!1), [f, m] = p(null), [A, z] = p(() => Date.now()), M = async () => {
    l(!0), m(null);
    try {
      const a = await s.get("/state");
      w(a);
    } catch (a) {
      m(a instanceof Error ? a.message : String(a));
    } finally {
      l(!1);
    }
  }, T = async () => {
    x(!0), m(null);
    try {
      const a = await s.post("/scan", {});
      w(a);
    } catch (a) {
      m(a instanceof Error ? a.message : String(a));
    } finally {
      x(!1);
    }
  };
  C(() => {
    M();
  }, []), C(() => {
    const a = window.setInterval(() => z(Date.now()), 3e4);
    return () => window.clearInterval(a);
  }, []);
  const v = r ? Object.values(r.repos) : [], h = (r == null ? void 0 : r.latestAlerts) ?? [], o = (y = r == null ? void 0 : r.gateChecks) == null ? void 0 : y.antiCheatControl, j = (o == null ? void 0 : o.passed) === !1 ? "ENFORCED" : (o == null ? void 0 : o.passed) === !0 ? "NOT ENFORCED" : "PENDING", N = O(r == null ? void 0 : r.lastScanAt, A);
  return /* @__PURE__ */ t(k, { children: [
    /* @__PURE__ */ e(
      W,
      {
        title: "BranchWitness Watch",
        subtitle: "Stateful Z3 upstream watcher for SwissTPH/WHO-VA and vkk28/Branch-Witness"
      }
    ),
    /* @__PURE__ */ t("div", { className: "bww px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-5", children: [
      /* @__PURE__ */ e("style", { children: L }),
      /* @__PURE__ */ t("div", { className: "bww-stats", children: [
        /* @__PURE__ */ e(b, { label: "Watched Repos", value: r ? String(v.length) : "—", accent: !0 }),
        /* @__PURE__ */ e(b, { label: "Stateful Scans", value: r ? String(r.scanCount) : "—" }),
        /* @__PURE__ */ e(b, { label: "Z3 MUS Alerts", value: r ? String(h.length) : "—" }),
        /* @__PURE__ */ e(b, { label: "Anti-Cheat Gate", value: j })
      ] }),
      /* @__PURE__ */ t("div", { children: [
        /* @__PURE__ */ t("div", { className: "bww-status", children: [
          /* @__PURE__ */ t("dl", { className: "bww-kv", children: [
            /* @__PURE__ */ t("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Last scan" }),
              /* @__PURE__ */ t("dd", { className: "bww-mono", children: [
                i && !r ? "loading…" : R(r == null ? void 0 : r.lastScanAt),
                N && /* @__PURE__ */ t("span", { className: "bww-dim", children: [
                  " · ",
                  N
                ] })
              ] })
            ] }),
            /* @__PURE__ */ t("div", { children: [
              /* @__PURE__ */ e("dt", { children: "Scan" }),
              /* @__PURE__ */ t("dd", { className: "bww-mono", children: [
                "#",
                (r == null ? void 0 : r.scanCount) ?? 0
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e("button", { className: "bww-btn", onClick: () => void T(), disabled: c, children: c ? "Running Z3 Watch Scan…" : "Run Live Watch Scan" })
        ] }),
        f && /* @__PURE__ */ t("p", { className: "bww-error", role: "alert", children: [
          /* @__PURE__ */ e("span", { className: "bww-mark", children: "ERROR" }),
          /* @__PURE__ */ e("span", { children: f })
        ] })
      ] }),
      /* @__PURE__ */ t(u, { children: [
        /* @__PURE__ */ t("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(g, { children: "Upstream SHA watermarks" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "last verified commit per repository" })
        ] }),
        i && !r ? /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: "Loading stateful SHA tracker…" }) : /* @__PURE__ */ t("table", { className: "bww-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ t("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Repository" }),
            /* @__PURE__ */ e("th", { children: "Source" }),
            /* @__PURE__ */ e("th", { children: "Last verified" }),
            /* @__PURE__ */ e("th", { children: "Previous" }),
            /* @__PURE__ */ e("th", { children: "Status" }),
            /* @__PURE__ */ e("th", { className: "bww-r", children: "Verified at" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: v.map((a) => /* @__PURE__ */ t("tr", { children: [
            /* @__PURE__ */ e("td", { className: "bww-strong bww-nowrap", children: a.repo }),
            /* @__PURE__ */ t("td", { className: "bww-dim", children: [
              a.source ?? "—",
              a.latestTag && /* @__PURE__ */ t(k, { children: [
                " · tag ",
                /* @__PURE__ */ e("span", { className: "bww-mono", children: a.latestTag })
              ] })
            ] }),
            /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap", title: a.lastVerifiedSha, children: E(a.lastVerifiedSha) }),
            /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap bww-dim", title: a.previousVerifiedSha ?? void 0, children: E(a.previousVerifiedSha) }),
            /* @__PURE__ */ e("td", { className: "bww-nowrap", children: a.changedSinceLastScan ? /* @__PURE__ */ e("span", { className: "bww-mark", children: "Advanced this scan" }) : /* @__PURE__ */ e("span", { className: "bww-mark is-dim bww-dim", children: "Unchanged" }) }),
            /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap bww-r bww-dim", children: R(a.verifiedAt) })
          ] }, a.repo)) })
        ] })
      ] }),
      /* @__PURE__ */ t(u, { children: [
        /* @__PURE__ */ t("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(g, { children: "Z3 verification alerts" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "deletion-minimal MUS per finding" })
        ] }),
        h.length === 0 ? /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: "No alerts recorded yet. Run a live watch scan to check both upstreams." }) : /* @__PURE__ */ e("ol", { className: "bww-alerts", children: h.map((a) => /* @__PURE__ */ t("li", { className: "bww-alert", children: [
          /* @__PURE__ */ t("div", { className: "bww-alert-top", children: [
            /* @__PURE__ */ t("span", { children: [
              /* @__PURE__ */ e("span", { className: "bww-mark bww-mono is-neg", children: a.verdict }),
              /* @__PURE__ */ e("span", { className: "bww-dim", children: a.repo }),
              /* @__PURE__ */ t("span", { className: "bww-dim", children: [
                "severity ",
                a.severity
              ] })
            ] }),
            a.solveMs !== void 0 && /* @__PURE__ */ t("span", { className: "bww-mono bww-dim", children: [
              a.solveMs.toFixed(2),
              " ms solve"
            ] })
          ] }),
          /* @__PURE__ */ e("h4", { className: "bww-alert-title", children: a.title }),
          /* @__PURE__ */ e("p", { className: "bww-alert-summary text-muted", children: a.summary }),
          a.musClauses.length > 0 && /* @__PURE__ */ t("div", { className: "bww-mus", children: [
            /* @__PURE__ */ t("div", { className: "bww-mus-head", children: [
              "MUS · ",
              a.musClauses.length,
              " clause",
              a.musClauses.length === 1 ? "" : "s"
            ] }),
            /* @__PURE__ */ e("ol", { style: { margin: 0, padding: 0, listStyle: "none" }, children: a.musClauses.map((n, d) => /* @__PURE__ */ t("li", { children: [
              /* @__PURE__ */ e("span", { className: "bww-mono bww-mus-idx", children: d + 1 }),
              /* @__PURE__ */ e("span", { className: "bww-mono", children: n })
            ] }, d)) })
          ] })
        ] }, a.id)) })
      ] }),
      /* @__PURE__ */ t(u, { children: [
        /* @__PURE__ */ t("div", { className: "bww-head", children: [
          /* @__PURE__ */ e(g, { children: "Repair gate checks" }),
          /* @__PURE__ */ e("span", { className: "bww-head-meta", children: "3-check Z3 gate · exit 0 passes, exit 2 rejects" })
        ] }),
        r != null && r.gateChecks ? /* @__PURE__ */ t("table", { className: "bww-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ t("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Fixture" }),
            /* @__PURE__ */ e("th", { children: "Expected" }),
            /* @__PURE__ */ e("th", { children: "Verdict" }),
            /* @__PURE__ */ e("th", { className: "bww-r", children: "Exit" }),
            /* @__PURE__ */ e("th", { className: "bww-r", children: "Result" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: U.map((a) => {
            var S;
            const n = (S = r.gateChecks) == null ? void 0 : S[a.key], d = n ? n.passed === a.expectPassed && n.exitCode === a.expectExit : null;
            return /* @__PURE__ */ t("tr", { children: [
              /* @__PURE__ */ t("td", { children: [
                /* @__PURE__ */ e("div", { className: "bww-strong", children: a.label }),
                (n == null ? void 0 : n.target) && /* @__PURE__ */ e("div", { className: "bww-mono bww-dim", style: { fontSize: 11.5 }, children: n.target })
              ] }),
              /* @__PURE__ */ t("td", { className: "bww-dim bww-nowrap", children: [
                a.expectPassed ? "pass" : "reject",
                " (exit ",
                a.expectExit,
                ")"
              ] }),
              /* @__PURE__ */ e("td", { className: "bww-mono bww-nowrap", children: (n == null ? void 0 : n.verdict) ?? "—" }),
              /* @__PURE__ */ e("td", { className: "bww-mono bww-r", children: (n == null ? void 0 : n.exitCode) ?? "—" }),
              /* @__PURE__ */ e("td", { className: "bww-r bww-nowrap", children: d === null ? /* @__PURE__ */ e("span", { className: "bww-dim", children: "not run" }) : /* @__PURE__ */ t("span", { className: `bww-mark ${d ? "is-pos" : "is-neg"}`, children: [
                n != null && n.passed ? "Passed" : "Rejected",
                d ? " · as expected" : " · unexpected"
              ] }) })
            ] }, a.key);
          }) })
        ] }) : /* @__PURE__ */ e("p", { className: "text-sm text-muted", style: { marginTop: 12 }, children: i ? "Loading gate results…" : "No gate results recorded yet." })
      ] })
    ] })
  ] });
}
export {
  Z as default
};
