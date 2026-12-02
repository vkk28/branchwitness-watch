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

interface WatchState {
  scanCount: number
  lastScanAt: string | null
  repos: Record<string, WatchRepo>
  latestAlerts: WatchAlert[]
  gateChecks?: {
    antiCheatControl?: { verdict?: string; passed?: boolean; exitCode?: number }
    kiroSurgicalRepair?: { verdict?: string; passed?: boolean; exitCode?: number }
  }
}

export default function BranchwitnessWatch() {
  const api = useAppApi()
  const [state, setState] = useState<WatchState | null>(null)
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchState = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<WatchState>('/state')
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
      const data = await api.post<WatchState>('/scan', {})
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

  const repoList = state ? Object.values(state.repos) : []
  const alerts = state?.latestAlerts ?? []

  return (
    <>
      <PageHeader
        title="BranchWitness Watch"
        subtitle="Autonomous Z3 Upstream Watcher — Stateful SHA Tracking for SwissTPH/WHO-VA & vkk28/Branch-Witness"
      />
      <div className="px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-5">
        <div className="grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
          <StatCard label="Watched Repos" value={String(repoList.length || 2)} accent />
          <StatCard label="Stateful Scans" value={String(state?.scanCount ?? 0)} />
          <StatCard label="Z3 MUS Alerts" value={String(alerts.length)} />
          <StatCard
            label="Anti-Cheat Gate"
            value={state?.gateChecks?.antiCheatControl?.passed === false ? 'ENFORCED' : 'PENDING'}
          />
        </div>

        <Card>
          <div className="flex items-center justify-between gap-4 mb-3">
            <CardTitle>Stateful Upstream SHA Watermarks</CardTitle>
            <button
              onClick={() => void triggerScan()}
              disabled={scanning}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {scanning ? 'Running Z3 Watch Scan…' : 'Run Live Watch Scan'}
            </button>
          </div>
          {error && <p className="text-xs text-red-500 mb-2">Error: {error}</p>}
          {loading ? (
            <p className="text-sm text-muted">Loading stateful SHA tracker…</p>
          ) : (
            <div className="space-y-2.5 text-sm">
              {repoList.map((r) => (
                <div key={r.repo} className="p-3 rounded-lg border border-white/10 bg-black/10 flex flex-wrap justify-between gap-2">
                  <div>
                    <div className="font-semibold">{r.repo}</div>
                    <div className="text-xs text-muted">
                      Source: {r.source} {r.latestTag ? `· Latest tag: ${r.latestTag}` : ''}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div>SHA: {(r.lastVerifiedSha ?? 'n/a').slice(0, 12)}</div>
                    <div className="text-muted">
                      {r.changedSinceLastScan ? 'Updated this scan' : 'Unchanged since last verified'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Latest Z3 Formal Verification Alerts (Deletion-Minimal MUS)</CardTitle>
          <div className="space-y-3 mt-3">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted">No alerts recorded yet. Click Run Live Watch Scan above.</p>
            ) : (
              alerts.map((al) => (
                <div key={al.id} className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/5">
                  <div className="flex justify-between items-center gap-2">
                    <strong className="text-sm">{al.title}</strong>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-300">
                      {al.verdict}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1">{al.summary}</p>
                  {al.musClauses.length > 0 && (
                    <ul className="mt-2 text-xs font-mono space-y-1 list-disc pl-4">
                      {al.musClauses.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
