import { useAppApi } from '@kirocrew/app-sdk'
import { Card, CardTitle, PageHeader, StatCard } from '@kirocrew/app-sdk/ui'
import { useEffect, useState } from 'react'

interface WatchRepo {
  repo: string
  url: string
  lastVerifiedSha?: string
  previousVerifiedSha?: string | null
  changedSinceLastScan?: boolean
  latestTag?: string
  source?: string
  verifiedAt?: string
}

interface WatchAlert {
  id: string
  severity: string
  repo: string
  verdict: string
  title: string
  summary: string
  musClauses: string[]
  solveMs?: number
}

interface GateCheck {
  target?: string
  verdict?: string
  passed?: boolean
  exitCode?: number
}

interface UpstreamChange {
  outcomeId: string
  label?: string
  kind: string
  reachableBefore?: boolean
  reachableAfter?: boolean
}

interface WhoUpstream {
  status: 'verified' | 'error' | 'offline' | string
  error?: string
  workbook?: string
  baselineSha?: string
  baselineLabel?: string
  verifiedSha?: string
  headDate?: string
  headMessage?: string
  verifiedAt?: string
  checkedAt?: string
  changedSinceLastScan?: boolean
  diff?: {
    verdict?: string
    totalOutcomesChecked?: number
    provenUnchangedCount?: number
    totalSolveMs?: number
    changes: UpstreamChange[]
  }
  scan?: {
    verdict?: string
    totalOutcomesChecked?: number
    reachableCount?: number
    unknownCount?: number
    totalSolveMs?: number
    unreachable: Array<{ outcomeId: string; label?: string; musClauses: string[]; solveMs?: number }>
  }
}

interface ReleaseRegression {
  from: string
  to: string
  outcomeId: string
  kind?: string
  statusAtHead: string
}

interface WatchState {
  scanCount: number
  lastScanAt: string | null
  repos: Record<string, WatchRepo>
  latestAlerts: WatchAlert[]
  whoUpstream?: WhoUpstream
  releaseRegression?: ReleaseRegression | null
  gateChecks?: {
    antiCheatControl?: GateCheck
    kiroSurgicalRepair?: GateCheck
  }
}

/*
 * Scoped styles (every selector is under .bww) so the layout does not depend on which utility
 * classes the host's Tailwind build happens to include. Hairlines and muted tones derive from the
 * host's current text colour, so the view stays native to Kiro Crew's dark theme.
 */
const CSS = `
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
`

/**
 * The SDK fetches paths as given and checks them against app.json permissions.api.
 * A process-backed app is reverse-proxied at /apps/<name>/api/*; the backend sees /api/*.
 */
const API_BASE = '/apps/branchwitness-watch/api'

const SHA_RE = /^[0-9a-f]{7,40}$/i

/** Short SHA for real commit hashes; non-SHA markers (e.g. "uncommitted-workspace") are shown verbatim. */
function shortRef(ref?: string | null): string {
  if (!ref) return '—'
  return SHA_RE.test(ref) ? ref.slice(0, 12) : ref
}

/** "2026-12-02T12:20:58.970073Z" -> "2026-12-02 12:20:58 UTC" */
function formatUtc(iso?: string | null): string {
  if (!iso) return '—'
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})/.exec(iso)
  return m ? `${m[1]} ${m[2]} UTC` : iso
}

function relativeTime(iso: string | null | undefined, now: number): string | null {
  if (!iso) return null
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return null
  const s = Math.max(0, Math.round((now - t) / 1000))
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 48) return `${h} h ago`
  return `${Math.round(h / 24)} d ago`
}

const GATE_ROWS: Array<{
  key: 'antiCheatControl' | 'kiroSurgicalRepair'
  label: string
  expectPassed: boolean
  expectExit: number
}> = [
  { key: 'antiCheatControl', label: 'Anti-cheat control (naive door-deleting fix)', expectPassed: false, expectExit: 2 },
  { key: 'kiroSurgicalRepair', label: 'Kiro surgical repair (flow-patcher)', expectPassed: true, expectExit: 0 },
]

export default function BranchwitnessWatch() {
  const api = useAppApi()
  const [state, setState] = useState<WatchState | null>(null)
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const fetchState = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<WatchState>(`${API_BASE}/state`)
      setState(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const triggerScan = async () => {
    setScanning(true)
    setError(null)
    try {
      const data = await api.post<WatchState>(`${API_BASE}/scan`, {})
      setState(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setScanning(false)
    }
  }

  useEffect(() => {
    void fetchState()
  }, [])

  // Keep the "x min ago" readout current
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const repoList = state ? Object.values(state.repos) : []
  const alerts = state?.latestAlerts ?? []
  const who = state?.whoUpstream
  const control = state?.gateChecks?.antiCheatControl
  const gateValue =
    control?.passed === false ? 'ENFORCED' : control?.passed === true ? 'NOT ENFORCED' : 'PENDING'
  const lastScanRel = relativeTime(state?.lastScanAt, now)

  return (
    <>
      <PageHeader
        title="BranchWitness Watch"
        subtitle="Stateful Z3 upstream watcher for SwissTPH/WHO-VA and vkk28/Branch-Witness"
      />
      <div className="bww px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-5">
        <style>{CSS}</style>

        <div className="bww-stats">
          <StatCard label="Watched Repos" value={state ? String(repoList.length) : '—'} accent />
          <StatCard label="Stateful Scans" value={state ? String(state.scanCount) : '—'} />
          <StatCard label="Z3 MUS Alerts" value={state ? String(alerts.length) : '—'} />
          <StatCard label="Anti-Cheat Gate" value={gateValue} />
        </div>

        <div>
          <div className="bww-status">
            <dl className="bww-kv">
              <div>
                <dt>Last scan</dt>
                <dd className="bww-mono">
                  {loading && !state ? 'loading…' : formatUtc(state?.lastScanAt)}
                  {lastScanRel && <span className="bww-dim"> · {lastScanRel}</span>}
                </dd>
              </div>
              <div>
                <dt>Scan</dt>
                <dd className="bww-mono">#{state?.scanCount ?? 0}</dd>
              </div>
            </dl>
            <button className="bww-btn" onClick={() => void triggerScan()} disabled={scanning}>
              {scanning ? 'Running Z3 Watch Scan…' : 'Run Live Watch Scan'}
            </button>
          </div>
          {error && (
            <p className="bww-error" role="alert">
              <span className="bww-mark">ERROR</span>
              <span>{error}</span>
            </p>
          )}
        </div>

        <Card>
          <div className="bww-head">
            <CardTitle>Upstream SHA watermarks</CardTitle>
            <span className="bww-head-meta">last verified commit per repository</span>
          </div>
          {loading && !state ? (
            <p className="text-sm text-muted" style={{ marginTop: 12 }}>
              Loading stateful SHA tracker…
            </p>
          ) : (
            <table className="bww-table">
              <thead>
                <tr>
                  <th>Repository</th>
                  <th>Source</th>
                  <th>Last verified</th>
                  <th>Previous</th>
                  <th>Status</th>
                  <th className="bww-r">Verified at</th>
                </tr>
              </thead>
              <tbody>
                {repoList.map((r) => (
                  <tr key={r.repo}>
                    <td className="bww-strong bww-nowrap">{r.repo}</td>
                    <td className="bww-dim">
                      {r.source ?? '—'}
                      {r.latestTag && (
                        <>
                          {' · tag '}
                          <span className="bww-mono">{r.latestTag}</span>
                        </>
                      )}
                    </td>
                    <td className="bww-mono bww-nowrap" title={r.lastVerifiedSha}>
                      {shortRef(r.lastVerifiedSha)}
                    </td>
                    <td className="bww-mono bww-nowrap bww-dim" title={r.previousVerifiedSha ?? undefined}>
                      {shortRef(r.previousVerifiedSha)}
                    </td>
                    <td className="bww-nowrap">
                      {r.changedSinceLastScan ? (
                        <span className="bww-mark">Advanced this scan</span>
                      ) : (
                        <span className="bww-mark is-dim bww-dim">Unchanged</span>
                      )}
                    </td>
                    <td className="bww-mono bww-nowrap bww-r bww-dim">{formatUtc(r.verifiedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card>
          <div className="bww-head">
            <CardTitle>WHO-VA form at upstream HEAD</CardTitle>
            <span className="bww-head-meta">workbook downloaded and verified per commit</span>
          </div>
          {!who ? (
            <p className="text-sm text-muted" style={{ marginTop: 12 }}>
              {loading ? 'Loading…' : 'Not verified yet. Run a live watch scan.'}
            </p>
          ) : (
            <>
              <dl className="bww-kv bww-who-kv">
                <div>
                  <dt>Status</dt>
                  <dd>
                    <span className={`bww-mark ${who.status === 'verified' ? 'is-pos' : 'is-neg'}`}>
                      {who.status === 'verified' ? 'Verified' : who.status === 'offline' ? 'Offline' : 'Error'}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Compared</dt>
                  <dd className="bww-mono">
                    {shortRef(who.baselineSha)} → {shortRef(who.verifiedSha)}
                    {who.baselineLabel && <span className="bww-dim"> · baseline: {who.baselineLabel}</span>}
                  </dd>
                </div>
                <div>
                  <dt>Verified</dt>
                  <dd className="bww-mono">{formatUtc(who.verifiedAt)}</dd>
                </div>
              </dl>
              {who.headMessage && (
                <p className="bww-dim" style={{ margin: '8px 0 0', fontSize: 12.5 }}>
                  HEAD commit: <span className="bww-mono">{shortRef(who.verifiedSha)}</span> “{who.headMessage}”
                  {who.headDate && <> · {formatUtc(who.headDate)}</>}
                </p>
              )}
              {who.status !== 'verified' && who.error && (
                <p className="bww-error">
                  <span className="bww-mark">{who.status.toUpperCase()}</span>
                  <span>
                    {who.error}. Showing the last verified commit, not HEAD.
                  </span>
                </p>
              )}

              {who.diff && (
                <table className="bww-table">
                  <thead>
                    <tr>
                      <th>Changed question</th>
                      <th>Change</th>
                      <th className="bww-r">Reachable before → after</th>
                    </tr>
                  </thead>
                  <tbody>
                    {who.diff.changes.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="bww-dim">
                          No behaviour change since the baseline.
                        </td>
                      </tr>
                    ) : (
                      who.diff.changes.map((c) => (
                        <tr key={c.outcomeId}>
                          <td>
                            <div className="bww-mono bww-strong">{c.outcomeId}</div>
                            {c.label && <div className="bww-dim" style={{ fontSize: 12 }}>{c.label}</div>}
                          </td>
                          <td className="bww-mono bww-nowrap">
                            <span className={`bww-mark ${c.kind === 'BECAME_UNREACHABLE' ? 'is-neg' : c.kind === 'BECAME_REACHABLE' ? 'is-pos' : 'is-dim'}`}>
                              {c.kind}
                            </span>
                          </td>
                          <td className="bww-mono bww-r bww-nowrap">
                            {String(c.reachableBefore)} → {String(c.reachableAfter)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              <dl className="bww-kv" style={{ marginTop: 12 }}>
                {who.diff && (
                  <div>
                    <dt>Unchanged</dt>
                    <dd className="bww-mono">
                      {who.diff.provenUnchangedCount}/{who.diff.totalOutcomesChecked}
                      <span className="bww-dim"> · {who.diff.totalSolveMs} ms</span>
                    </dd>
                  </div>
                )}
                {who.scan && (
                  <div>
                    <dt>Never asked at HEAD</dt>
                    <dd className="bww-mono">
                      <span className={who.scan.unreachable.length > 0 ? 'is-neg' : 'is-pos'}>
                        {who.scan.unreachable.length}
                      </span>
                      <span className="bww-dim">
                        {' '}
                        of {who.scan.totalOutcomesChecked} · {who.scan.totalSolveMs} ms
                        {who.scan.unknownCount ? ` · ${who.scan.unknownCount} unknown` : ''}
                      </span>
                    </dd>
                  </div>
                )}
                {state?.releaseRegression && (
                  <div>
                    <dt>
                      {state.releaseRegression.from} → {state.releaseRegression.to} regression
                    </dt>
                    <dd>
                      <span className="bww-mono">{state.releaseRegression.outcomeId}</span>
                      <span className="bww-dim"> · {state.releaseRegression.statusAtHead}</span>
                    </dd>
                  </div>
                )}
              </dl>
            </>
          )}
        </Card>

        <Card>
          <div className="bww-head">
            <CardTitle>Z3 verification alerts</CardTitle>
            <span className="bww-head-meta">deletion-minimal MUS per finding</span>
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-muted" style={{ marginTop: 12 }}>
              No alerts recorded yet. Run a live watch scan to check both upstreams.
            </p>
          ) : (
            <ol className="bww-alerts">
              {alerts.map((al) => (
                <li key={al.id} className="bww-alert">
                  <div className="bww-alert-top">
                    <span>
                      <span className="bww-mark bww-mono is-neg">{al.verdict}</span>
                      <span className="bww-dim">{al.repo}</span>
                      <span className="bww-dim">severity {al.severity}</span>
                    </span>
                    {al.solveMs !== undefined && (
                      <span className="bww-mono bww-dim">{al.solveMs.toFixed(2)} ms solve</span>
                    )}
                  </div>
                  <h4 className="bww-alert-title">{al.title}</h4>
                  <p className="bww-alert-summary text-muted">{al.summary}</p>
                  {al.musClauses.length > 0 && (
                    <div className="bww-mus">
                      <div className="bww-mus-head">
                        MUS · {al.musClauses.length} clause{al.musClauses.length === 1 ? '' : 's'}
                      </div>
                      <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                        {al.musClauses.map((c, idx) => (
                          <li key={idx}>
                            <span className="bww-mono bww-mus-idx">{idx + 1}</span>
                            <span className="bww-mono">{c}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card>
          <div className="bww-head">
            <CardTitle>Repair gate checks</CardTitle>
            <span className="bww-head-meta">3-check Z3 gate · exit 0 passes, exit 2 rejects</span>
          </div>
          {!state?.gateChecks ? (
            <p className="text-sm text-muted" style={{ marginTop: 12 }}>
              {loading ? 'Loading gate results…' : 'No gate results recorded yet.'}
            </p>
          ) : (
            <table className="bww-table">
              <thead>
                <tr>
                  <th>Fixture</th>
                  <th>Expected</th>
                  <th>Verdict</th>
                  <th className="bww-r">Exit</th>
                  <th className="bww-r">Result</th>
                </tr>
              </thead>
              <tbody>
                {GATE_ROWS.map((row) => {
                  const g = state.gateChecks?.[row.key]
                  const asExpected = g ? g.passed === row.expectPassed && g.exitCode === row.expectExit : null
                  return (
                    <tr key={row.key}>
                      <td>
                        <div className="bww-strong">{row.label}</div>
                        {g?.target && <div className="bww-mono bww-dim" style={{ fontSize: 11.5 }}>{g.target}</div>}
                      </td>
                      <td className="bww-dim bww-nowrap">
                        {row.expectPassed ? 'pass' : 'reject'} (exit {row.expectExit})
                      </td>
                      <td className="bww-mono bww-nowrap">{g?.verdict ?? '—'}</td>
                      <td className="bww-mono bww-r">{g?.exitCode ?? '—'}</td>
                      <td className="bww-r bww-nowrap">
                        {asExpected === null ? (
                          <span className="bww-dim">not run</span>
                        ) : (
                          <span className={`bww-mark ${asExpected ? 'is-pos' : 'is-neg'}`}>
                            {g?.passed ? 'Passed' : 'Rejected'}
                            {asExpected ? ' · as expected' : ' · unexpected'}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </>
  )
}
