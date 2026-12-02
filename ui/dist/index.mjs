import { jsxs as a, Fragment as A, jsx as t } from "react/jsx-runtime";
import { useAppApi as w } from "@kirocrew/app-sdk";
import { PageHeader as W, StatCard as r, Card as x, CardTitle as b } from "@kirocrew/app-sdk/ui";
import { useState as l, useEffect as k } from "react";
function U() {
  var g, f;
  const c = w(), [s, d] = l(null), [v, o] = l(!0), [m, h] = l(!1), [u, n] = l(null), S = async () => {
    o(!0), n(null);
    try {
      const e = await c.get("/state");
      d(e);
    } catch (e) {
      n(e instanceof Error ? e.message : String(e));
    } finally {
      o(!1);
    }
  }, N = async () => {
    h(!0), n(null);
    try {
      const e = await c.post("/scan", {});
      d(e);
    } catch (e) {
      n(e instanceof Error ? e.message : String(e));
    } finally {
      h(!1);
    }
  };
  k(() => {
    S();
  }, []);
  const p = s ? Object.values(s.repos) : [], i = (s == null ? void 0 : s.latestAlerts) ?? [];
  return /* @__PURE__ */ a(A, { children: [
    /* @__PURE__ */ t(
      W,
      {
        title: "BranchWitness Watch",
        subtitle: "Autonomous Z3 Upstream Watcher — Stateful SHA Tracking for SwissTPH/WHO-VA & vkk28/Branch-Witness"
      }
    ),
    /* @__PURE__ */ a("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-5", children: [
      /* @__PURE__ */ a("div", { className: "grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(160px,1fr))]", children: [
        /* @__PURE__ */ t(r, { label: "Watched Repos", value: String(p.length || 2), accent: !0 }),
        /* @__PURE__ */ t(r, { label: "Stateful Scans", value: String((s == null ? void 0 : s.scanCount) ?? 0) }),
        /* @__PURE__ */ t(r, { label: "Z3 MUS Alerts", value: String(i.length) }),
        /* @__PURE__ */ t(
          r,
          {
            label: "Anti-Cheat Gate",
            value: ((f = (g = s == null ? void 0 : s.gateChecks) == null ? void 0 : g.antiCheatControl) == null ? void 0 : f.passed) === !1 ? "ENFORCED" : "PENDING"
          }
        )
      ] }),
      /* @__PURE__ */ a(x, { children: [
        /* @__PURE__ */ a("div", { className: "flex items-center justify-between gap-4 mb-3", children: [
          /* @__PURE__ */ t(b, { children: "Stateful Upstream SHA Watermarks" }),
          /* @__PURE__ */ t(
            "button",
            {
              onClick: () => void N(),
              disabled: m,
              className: "px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50",
              children: m ? "Running Z3 Watch Scan…" : "Run Live Watch Scan"
            }
          )
        ] }),
        u && /* @__PURE__ */ a("p", { className: "text-xs text-red-500 mb-2", children: [
          "Error: ",
          u
        ] }),
        v ? /* @__PURE__ */ t("p", { className: "text-sm text-muted", children: "Loading stateful SHA tracker…" }) : /* @__PURE__ */ t("div", { className: "space-y-2.5 text-sm", children: p.map((e) => /* @__PURE__ */ a("div", { className: "p-3 rounded-lg border border-white/10 bg-black/10 flex flex-wrap justify-between gap-2", children: [
          /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ t("div", { className: "font-semibold", children: e.repo }),
            /* @__PURE__ */ a("div", { className: "text-xs text-muted", children: [
              "Source: ",
              e.source,
              " ",
              e.latestTag ? `· Latest tag: ${e.latestTag}` : ""
            ] })
          ] }),
          /* @__PURE__ */ a("div", { className: "text-right font-mono text-xs", children: [
            /* @__PURE__ */ a("div", { children: [
              "SHA: ",
              (e.lastVerifiedSha ?? "n/a").slice(0, 12)
            ] }),
            /* @__PURE__ */ t("div", { className: "text-muted", children: e.changedSinceLastScan ? "Updated this scan" : "Unchanged since last verified" })
          ] })
        ] }, e.repo)) })
      ] }),
      /* @__PURE__ */ a(x, { children: [
        /* @__PURE__ */ t(b, { children: "Latest Z3 Formal Verification Alerts (Deletion-Minimal MUS)" }),
        /* @__PURE__ */ t("div", { className: "space-y-3 mt-3", children: i.length === 0 ? /* @__PURE__ */ t("p", { className: "text-sm text-muted", children: "No alerts recorded yet. Click Run Live Watch Scan above." }) : i.map((e) => /* @__PURE__ */ a("div", { className: "p-3 rounded-lg border border-amber-500/30 bg-amber-500/5", children: [
          /* @__PURE__ */ a("div", { className: "flex justify-between items-center gap-2", children: [
            /* @__PURE__ */ t("strong", { className: "text-sm", children: e.title }),
            /* @__PURE__ */ t("span", { className: "font-mono text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-300", children: e.verdict })
          ] }),
          /* @__PURE__ */ t("p", { className: "text-xs text-muted mt-1", children: e.summary }),
          e.musClauses.length > 0 && /* @__PURE__ */ t("ul", { className: "mt-2 text-xs font-mono space-y-1 list-disc pl-4", children: e.musClauses.map((y, C) => /* @__PURE__ */ t("li", { children: y }, C)) })
        ] }, e.id)) })
      ] })
    ] })
  ] });
}
export {
  U as default
};
