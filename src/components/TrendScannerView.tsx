import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  AudioWaveform,
  ChevronDown,
  ChevronRight,
  FileText,
  Flame,
  Repeat,
  Search,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type {
  OsintAudioSignal,
  OsintScanResult,
  OsintTrendItem,
} from '../types';

interface TrendScannerViewProps {
  activeScan: OsintScanResult | null;
  isScanning: boolean;
  error: string | null;
  onRunScan: (query: string, region: string, timeframe: string) => void;
  onInspectAudio: (trackName: string, nicheContext: string) => void;
  onSendToScriptStudio: (trend: OsintTrendItem, audio?: OsintAudioSignal) => void;
}

const PRESET_QUERIES = [
  'AI productivity tools & workflows',
  'Specialty coffee & matcha recipes',
  'Indie streetwear & sneaker drops',
  'Personal finance & side hustles',
  'Skincare ingredient breakdowns',
];

const LIFECYCLE_FILTERS = ['All', 'Emerging', 'Accelerating', 'Peak', 'Evergreen'] as const;

function LifecycleLabel({ stage }: { stage: OsintTrendItem['lifecycleStage'] }) {
  if (stage === 'Emerging') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <TrendingUp className="h-3.5 w-3.5 shrink-0" />
        Emerging
      </span>
    );
  }
  if (stage === 'Accelerating') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Zap className="h-3.5 w-3.5 shrink-0" />
        Accelerating
      </span>
    );
  }
  if (stage === 'Peak') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 whitespace-nowrap">
        <Flame className="h-3.5 w-3.5 shrink-0" />
        Peak
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
      <Repeat className="h-3.5 w-3.5 shrink-0" />
      Evergreen
    </span>
  );
}

export default function TrendScannerView({
  activeScan,
  isScanning,
  error,
  onRunScan,
  onInspectAudio,
  onSendToScriptStudio,
}: TrendScannerViewProps) {
  const [queryInput, setQueryInput] = useState(activeScan?.query ?? '');
  const [region, setRegion] = useState(activeScan?.region ?? 'Global');
  const [timeframe, setTimeframe] = useState(activeScan?.timeframe ?? 'Last 7 Days');
  const [activeTab, setActiveTab] = useState<'trends' | 'audio'>('trends');
  const [filterText, setFilterText] = useState('');
  const [stageFilter, setStageFilter] = useState<(typeof LIFECYCLE_FILTERS)[number]>('All');
  const [expandedTrendId, setExpandedTrendId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim() || isScanning) return;
    onRunScan(queryInput.trim(), region, timeframe);
  };

  const handlePreset = (preset: string) => {
    setQueryInput(preset);
    onRunScan(preset, region, timeframe);
  };

  const filteredTrends = useMemo(() => {
    if (!activeScan) return [];
    return activeScan.trends.filter((item) => {
      const matchesStage = stageFilter === 'All' || item.lifecycleStage === stageFilter;
      const q = filterText.trim().toLowerCase();
      const matchesText =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.formatArchetype.toLowerCase().includes(q) ||
        item.hookPattern.toLowerCase().includes(q) ||
        item.associatedAudio.toLowerCase().includes(q);
      return matchesStage && matchesText;
    });
  }, [activeScan, filterText, stageFilter]);

  const filteredAudio = useMemo(() => {
    if (!activeScan) return [];
    return activeScan.audioSignals.filter((item) => {
      const matchesStage = stageFilter === 'All' || item.lifecycleStage === stageFilter;
      const q = filterText.trim().toLowerCase();
      const matchesText =
        !q ||
        item.trackTitle.toLowerCase().includes(q) ||
        item.artistOrSource.toLowerCase().includes(q) ||
        item.dominantUseCase.toLowerCase().includes(q);
      return matchesStage && matchesText;
    });
  }, [activeScan, filterText, stageFilter]);

  const avgDurationSec = useMemo(() => {
    if (!activeScan || activeScan.trends.length === 0) return 0;
    const total = activeScan.trends.reduce((acc, t) => acc + (t.recommendedDurationSec || 0), 0);
    return Math.round(total / activeScan.trends.length);
  }, [activeScan]);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <div className="max-w-2xl">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            TikTok OSINT Trend & Audio Scanner
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Query a niche, hashtag, creator handle, or TikTok URL to map live viral formats, hook mechanics, and rising soundtracks.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Niche, #hashtag, @creator, or TikTok URL..."
              aria-label="Target niche, hashtag, creator, or TikTok URL"
              className="h-10 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Region"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
            >
              <option value="Global">Global</option>
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Europe">Europe</option>
              <option value="Southeast Asia">Southeast Asia</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              aria-label="Timeframe"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
            >
              <option value="Last 48 Hours">Last 48 Hours</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={isScanning || !queryInput.trim()}
              className="h-10 w-full rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {isScanning ? 'Scanning...' : 'Run Live Scan'}
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Quick scans:</span>
          {PRESET_QUERIES.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isScanning}
              onClick={() => handlePreset(preset)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
            >
              {preset}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-medium">Scan failed</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {isScanning && (
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-6">
          <div className="space-y-2">
            <div className="h-5 w-48 rounded bg-slate-200 animate-pulse" />
            <div className="h-4 w-full max-w-2xl rounded bg-slate-100 animate-pulse" />
            <div className="h-4 w-5/6 max-w-xl rounded bg-slate-100 animate-pulse" />
          </div>
          <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-3 w-20 rounded bg-slate-100 animate-pulse" />
                <div className="h-6 w-14 rounded bg-slate-200 animate-pulse" />
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-11 w-full rounded bg-slate-100 animate-pulse" />
            ))}
          </div>
        </section>
      )}

      {!isScanning && !activeScan && (
        <section className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto max-w-lg space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              No OSINT scan loaded yet
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Enter any niche, viral hashtag, or TikTok URL above—or select a quick scan preset—to extract live search-grounded trend patterns, audio BPM profiles, and hook structures ready for script generation.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handlePreset(PRESET_QUERIES[0])}
                className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 whitespace-nowrap"
              >
                Scan AI Productivity Trends
              </button>
            </div>
          </div>
        </section>
      )}

      {!isScanning && activeScan && (
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Intelligence Brief: {activeScan.query}
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{activeScan.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeScan.timeframe}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(activeScan.scannedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 max-w-4xl">
                {activeScan.executiveSummary}
              </p>

              {activeScan.keySignals.length > 0 && (
                <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 text-sm text-slate-700 md:grid-cols-2">
                  {activeScan.keySignals.map((signal, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-xs font-semibold text-rose-600 tabular-nums mt-0.5">
                        0{i + 1}.
                      </span>
                      <span>{signal}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-t border-slate-200 sm:grid-cols-4">
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Viral Trends</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {activeScan.trends.length}
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Audio Signals</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {activeScan.audioSignals.length}
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Median Runtime</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {avgDurationSec}s
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Web Citations</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {activeScan.sources.length}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1 self-start">
                <button
                  type="button"
                  onClick={() => setActiveTab('trends')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'trends'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Viral Trends ({filteredTrends.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('audio')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'audio'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Trending Audio ({filteredAudio.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    placeholder="Filter results..."
                    aria-label="Filter results"
                    className="h-8 w-44 rounded-md border border-slate-200 bg-white pl-8 pr-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
                  {LIFECYCLE_FILTERS.map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => setStageFilter(stage)}
                      className={`rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        stageFilter === stage
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {stage}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {activeTab === 'trends' ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-2.5 pl-6 pr-3">Trend & Format</th>
                      <th className="px-3 py-2.5">Lifecycle</th>
                      <th className="px-3 py-2.5">Hook Pattern</th>
                      <th className="px-3 py-2.5">Associated Audio</th>
                      <th className="px-3 py-2.5 text-right">Length</th>
                      <th className="py-2.5 pl-3 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredTrends.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                          No trends match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredTrends.map((trend) => {
                        const isExpanded = expandedTrendId === trend.id;
                        return (
                          <>
                            <tr
                              key={trend.id}
                              onClick={() =>
                                setExpandedTrendId(isExpanded ? null : trend.id)
                              }
                              className="cursor-pointer transition-colors hover:bg-slate-50"
                            >
                              <td className="py-3 pl-6 pr-3 align-top">
                                <div className="flex items-start gap-2">
                                  {isExpanded ? (
                                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                  ) : (
                                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                  )}
                                  <div>
                                    <p className="font-medium text-slate-900">{trend.title}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                      {trend.formatArchetype}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-3 align-top">
                                <LifecycleLabel stage={trend.lifecycleStage} />
                              </td>
                              <td className="px-3 py-3 align-top max-w-xs">
                                <p className="text-xs leading-relaxed text-slate-700 line-clamp-2">
                                  {trend.hookPattern}
                                </p>
                              </td>
                              <td className="px-3 py-3 align-top">
                                <p className="text-xs font-medium text-slate-800">
                                  {trend.associatedAudio}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                                  {trend.estimatedBpm} BPM
                                </p>
                              </td>
                              <td className="px-3 py-3 text-right align-top font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                                {trend.recommendedDurationSec}s
                              </td>
                              <td
                                className="py-3 pl-3 pr-6 text-right align-top"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onInspectAudio(trend.associatedAudio, activeScan.query)
                                    }
                                    title="Analyze sound timeline"
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                                  >
                                    <AudioWaveform className="h-3.5 w-3.5 text-slate-500" />
                                    Audio
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const matchingAudio = activeScan.audioSignals.find((a) =>
                                        a.trackTitle
                                          .toLowerCase()
                                          .includes(trend.associatedAudio.toLowerCase().slice(0, 12))
                                      );
                                      onSendToScriptStudio(trend, matchingAudio);
                                    }}
                                    className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-700 whitespace-nowrap"
                                  >
                                    <FileText className="h-3.5 w-3.5" />
                                    Write Script
                                  </button>
                                </div>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr key={`${trend.id}-detail`} className="bg-slate-50/60">
                                <td colSpan={6} className="px-6 py-4">
                                  <div className="grid grid-cols-1 gap-4 text-xs md:grid-cols-3">
                                    <div>
                                      <p className="font-semibold text-slate-900">Visual Framing</p>
                                      <p className="mt-1 leading-relaxed text-slate-600">
                                        {trend.visualFraming}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="font-semibold text-slate-900">Retention Trigger</p>
                                      <p className="mt-1 leading-relaxed text-slate-600">
                                        {trend.retentionTrigger}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="font-semibold text-slate-900">Top Creator Angle</p>
                                      <p className="mt-1 leading-relaxed text-slate-600">
                                        {trend.topCreatorAngle}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 text-xs">
                                    <p className="text-slate-600">
                                      <span className="font-medium text-slate-900">Engagement Driver: </span>
                                      {trend.engagementDriver}
                                    </p>
                                    <p className="font-mono text-slate-500">
                                      {trend.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join('  ')}
                                    </p>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-2.5 pl-6 pr-3">Sound / Artist</th>
                      <th className="px-3 py-2.5 text-right">BPM</th>
                      <th className="px-3 py-2.5">Lifecycle</th>
                      <th className="px-3 py-2.5">Hook / Drop Cue</th>
                      <th className="px-3 py-2.5">Dominant Use Case</th>
                      <th className="py-2.5 pl-3 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredAudio.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                          No audio signals match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredAudio.map((audio) => (
                        <tr key={audio.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 pl-6 pr-3 align-top">
                            <p className="font-medium text-slate-900">{audio.trackTitle}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {audio.artistOrSource} · {audio.energyProfile}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-right align-top font-mono text-xs font-medium text-slate-800 tabular-nums whitespace-nowrap">
                            {audio.bpm}
                          </td>
                          <td className="px-3 py-3 align-top">
                            <LifecycleLabel stage={audio.lifecycleStage} />
                          </td>
                          <td className="px-3 py-3 align-top">
                            <p className="font-mono text-xs text-slate-800 tabular-nums">
                              Hook: {audio.hookWindowSec} · Drop: {audio.beatDropSec}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">{audio.loopCue}</p>
                          </td>
                          <td className="px-3 py-3 align-top max-w-xs">
                            <p className="text-xs leading-relaxed text-slate-700">
                              {audio.dominantUseCase}
                            </p>
                          </td>
                          <td className="py-3 pl-3 pr-6 text-right align-top">
                            <button
                              type="button"
                              onClick={() =>
                                onInspectAudio(
                                  `${audio.trackTitle} by ${audio.artistOrSource}`,
                                  activeScan.query
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                            >
                              <AudioWaveform className="h-3.5 w-3.5 text-rose-600" />
                              Forensic Timeline
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {activeScan.sources.length > 0 && (
            <section className="rounded-lg border border-slate-200 bg-white p-5 sm:px-6">
              <h3 className="text-xs font-semibold text-slate-900">
                Grounded Web Sources ({activeScan.sources.length})
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activeScan.sources.map((src, idx) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    <span className="truncate">
                      <span className="mr-1.5 font-mono text-slate-400 tabular-nums">
                        [{idx + 1}]
                      </span>
                      {src.title}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
