import { useMemo, useState } from 'react';
import { FileText, Search, Trash2 } from 'lucide-react';
import type { GeneratedScript, OsintScanResult } from '../types';

interface SavedLibraryViewProps {
  savedScripts: GeneratedScript[];
  savedScans: OsintScanResult[];
  onLoadScript: (script: GeneratedScript) => void;
  onDeleteScript: (id: string) => void;
  onLoadScan: (scan: OsintScanResult) => void;
  onDeleteScan: (id: string) => void;
  onGoToScanner: () => void;
}

export default function SavedLibraryView({
  savedScripts,
  savedScans,
  onLoadScript,
  onDeleteScript,
  onLoadScan,
  onDeleteScan,
  onGoToScanner,
}: SavedLibraryViewProps) {
  const [tab, setTab] = useState<'scripts' | 'scans'>('scripts');
  const [search, setSearch] = useState('');

  const filteredScripts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return savedScripts;
    return savedScripts.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.nicheTopic.toLowerCase().includes(q) ||
        s.trendReference.toLowerCase().includes(q)
    );
  }, [savedScripts, search]);

  const filteredScans = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return savedScans;
    return savedScans.filter(
      (s) =>
        s.query.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
    );
  }, [savedScans, search]);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Saved Scripts & OSINT Dossiers
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Reopen saved video scripts or revisit archived niche intelligence scans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved items..."
                aria-label="Search saved items"
                className="h-9 w-48 rounded-md border border-slate-300 bg-white pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTab('scripts')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === 'scripts'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Scripts ({savedScripts.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('scans')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === 'scans'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                OSINT Scans ({savedScans.length})
              </button>
            </div>
          </div>
        </div>

        {tab === 'scripts' ? (
          filteredScripts.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-400" />
              <h2 className="mt-3 text-sm font-semibold text-slate-900">
                {savedScripts.length === 0
                  ? 'No saved scripts yet'
                  : 'No scripts match your search'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Generate a video script in Script Studio and click Save Script to archive it here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pl-6 pr-3">Script Title & Topic</th>
                    <th className="px-3 py-2.5">Trend Reference</th>
                    <th className="px-3 py-2.5 text-right">Length</th>
                    <th className="px-3 py-2.5">Saved Date</th>
                    <th className="py-2.5 pl-3 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredScripts.map((script) => (
                    <tr key={script.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pl-6 pr-3">
                        <p className="font-medium text-slate-900">{script.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                          {script.nicheTopic}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-700 max-w-xs truncate">
                        {script.trendReference}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {script.durationSec}s
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {new Date(script.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 pl-3 pr-6 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onLoadScript(script)}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                          >
                            Open in Studio
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteScript(script.id)}
                            aria-label={`Delete ${script.title}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredScans.length === 0 ? (
          <div className="p-10 text-center">
            <h2 className="text-sm font-semibold text-slate-900">
              {savedScans.length === 0
                ? 'No OSINT scans recorded yet'
                : 'No scans match your search'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Run a live niche or URL scan to build your intelligence archive.
            </p>
            <button
              type="button"
              onClick={onGoToScanner}
              className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              Go to Trend Scanner
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pl-6 pr-3">Query Target</th>
                  <th className="px-3 py-2.5">Region & Window</th>
                  <th className="px-3 py-2.5 text-right">Trends</th>
                  <th className="px-3 py-2.5 text-right">Audio</th>
                  <th className="py-2.5 pl-3 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pl-6 pr-3">
                      <p className="font-medium text-slate-900">{scan.query}</p>
                      <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                        {scan.executiveSummary}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {scan.region} · {scan.timeframe}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs text-slate-800 tabular-nums">
                      {scan.trends.length}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs text-slate-800 tabular-nums">
                      {scan.audioSignals.length}
                    </td>
                    <td className="py-3 pl-3 pr-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadScan(scan)}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                        >
                          View Report
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScan(scan.id)}
                          aria-label={`Delete ${scan.query}`}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
