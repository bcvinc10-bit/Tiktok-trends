import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  AudioWaveform,
  FileText,
  Search,
} from 'lucide-react';
import type { AudioForensicReport } from '../types';

interface AudioForensicsViewProps {
  report: AudioForensicReport | null;
  isAnalyzing: boolean;
  error: string | null;
  onAnalyzeAudio: (trackQuery: string, nicheContext: string) => void;
  onUseAudioInScript: (report: AudioForensicReport) => void;
}

const AUDIO_PRESETS = [
  {
    track: 'Trending sped-up lo-fi synth beat TikTok',
    niche: 'Tech & SaaS product demos',
  },
  {
    track: 'Original sound storytelling piano build TikTok',
    niche: 'Personal stories & founder journeys',
  },
  {
    track: 'High-BPM phonk transition beat drop TikTok',
    niche: 'Fitness & before-after transformations',
  },
];

export default function AudioForensicsView({
  report,
  isAnalyzing,
  error,
  onAnalyzeAudio,
  onUseAudioInScript,
}: AudioForensicsViewProps) {
  const [trackInput, setTrackInput] = useState(report?.trackQuery ?? '');
  const [nicheContext, setNicheContext] = useState('');
  const [selectedSegmentIdx, setSelectedSegmentIdx] = useState<number>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackInput.trim() || isAnalyzing) return;
    onAnalyzeAudio(trackInput.trim(), nicheContext.trim());
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <div className="max-w-2xl">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Audio & Beat-Sync Forensics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Deconstruct any TikTok sound, artist track, or audio link into BPM, hook timing, beat drops, and cut intervals.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="Track name, artist, sound meme, or TikTok audio URL..."
              aria-label="Audio track or TikTok sound URL"
              className="h-10 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-4">
            <input
              type="text"
              value={nicheContext}
              onChange={(e) => setNicheContext(e.target.value)}
              placeholder="Optional niche context (e.g. Skincare)"
              aria-label="Optional niche context"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={isAnalyzing || !trackInput.trim()}
              className="h-10 w-full rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze Audio'}
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Sample forensics:</span>
          {AUDIO_PRESETS.map((preset) => (
            <button
              key={preset.track}
              type="button"
              disabled={isAnalyzing}
              onClick={() => {
                setTrackInput(preset.track);
                setNicheContext(preset.niche);
                onAnalyzeAudio(preset.track, preset.niche);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
            >
              {preset.track.replace(' TikTok', '')}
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
            <p className="font-medium">Audio analysis failed</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {isAnalyzing && (
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
          <div className="h-5 w-64 rounded bg-slate-200 animate-pulse" />
          <div className="h-36 w-full rounded bg-slate-100 animate-pulse" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-10 w-full rounded bg-slate-100 animate-pulse" />
            ))}
          </div>
        </section>
      )}

      {!isAnalyzing && !report && (
        <section className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto max-w-lg space-y-3">
            <AudioWaveform className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="text-base font-semibold text-slate-900">
              Select a trending sound to map its edit timeline
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Pick any sound from the Trend Scanner or enter a track name above to inspect beat drop timestamps, recommended cut pacing, and retention pitfalls.
            </p>
          </div>
        </section>
      )}

      {!isAnalyzing && report && (
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5 sm:px-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{report.artistOrOrigin}</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.lifecycleStage}</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.sonicMood}</span>
                </div>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">
                  {report.trackTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onUseAudioInScript(report)}
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4" />
                Script with This Audio
              </button>
            </div>

            <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 sm:grid-cols-4">
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Tempo</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {report.bpm} BPM
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Recommended Cut</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {report.totalRecommendedDurationSec}s
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Hook Window</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {report.hookWindow}
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Primary Beat Drop</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-rose-600 tabular-nums">
                  {report.dropTimestamp}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Sonic Energy & Cut Timeline
                </h3>
                <span className="text-xs text-slate-500">
                  Cut cadence: {report.cutCadence}
                </span>
              </div>

              {report.timeline.length > 0 && (
                <div className="mt-4">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                    {report.timeline.map((seg, idx) => {
                      const isSelected = selectedSegmentIdx === idx;
                      const barHeight = Math.max(20, Math.min(100, seg.intensity));
                      return (
                        <button
                          key={`${seg.phase}-${idx}`}
                          type="button"
                          onClick={() => setSelectedSegmentIdx(idx)}
                          className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors ${
                            isSelected
                              ? 'border-slate-900 bg-slate-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900">{seg.phase}</span>
                            <span className="font-mono text-slate-500 tabular-nums">
                              {seg.timeRange}
                            </span>
                          </div>

                          <div className="my-3 flex h-16 items-end gap-1" aria-hidden="true">
                            {[0.65, 0.85, 1, 0.9, 0.75].map((scale, barIdx) => {
                              const heightPct = Math.round(barHeight * scale);
                              const isDrop = seg.phase === 'Drop';
                              return (
                                <div
                                  key={barIdx}
                                  style={{ height: `${heightPct}%` }}
                                  className={`flex-1 rounded-xs transition-all ${
                                    isDrop
                                      ? 'bg-rose-600'
                                      : isSelected
                                      ? 'bg-slate-900'
                                      : 'bg-slate-300'
                                  }`}
                                />
                              );
                            })}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Energy</span>
                            <span className="font-mono tabular-nums">{seg.intensity}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {report.timeline[selectedSegmentIdx] && (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 text-sm md:grid-cols-2">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Beat Instruction ({report.timeline[selectedSegmentIdx].timeRange})
                        </p>
                        <p className="mt-1 text-slate-800">
                          {report.timeline[selectedSegmentIdx].beatInstruction}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500">Visual Cut Cue</p>
                        <p className="mt-1 text-slate-800">
                          {report.timeline[selectedSegmentIdx].visualCutCue}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-slate-900">
                Top-Performing Content Pairings
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {report.dominantFormats.map((fmt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{fmt}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-900">Caption Pairing Formula</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {report.captionPairingFormula}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-slate-900">
                Retention Pitfalls to Avoid
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {report.avoidPitfalls.map((pitfall, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-rose-600 tabular-nums mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{pitfall}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {report.sources.length > 0 && (
            <section className="rounded-lg border border-slate-200 bg-white p-5 sm:px-6">
              <h3 className="text-xs font-semibold text-slate-900">
                Audio Intelligence Sources ({report.sources.length})
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {report.sources.map((src, idx) => (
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
