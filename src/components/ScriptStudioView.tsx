import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  Download,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { GeneratedScript } from '../types';

export interface ScriptDraftConfig {
  nicheTopic: string;
  trendReference: string;
  audioReference: string;
  durationSec: number;
  tone: string;
  conversionGoal: string;
  extraNotes: string;
}

interface ScriptStudioViewProps {
  draftConfig: ScriptDraftConfig;
  activeScript: GeneratedScript | null;
  isGenerating: boolean;
  isRefining: boolean;
  error: string | null;
  isSaved: boolean;
  onGenerateScript: (config: ScriptDraftConfig) => void;
  onRefineScript: (instruction: string) => void;
  onSelectHook: (hookIndex: number) => void;
  onSaveScript: (script: GeneratedScript) => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60];
const TONE_OPTIONS = [
  'Direct & Analytical',
  'Contrarian / Debate',
  'Fast-Paced Storytelling',
  'Founder Behind-the-Scenes',
  'Deadpan / Dry Humor',
];
const GOAL_OPTIONS = [
  'Maximize Watch Time & Shares',
  'Product Demo & Trial Signups',
  'Spark Comment Debate',
  'Drive Profile Visits & Link Clicks',
];
const QUICK_REFINEMENTS = [
  'Make the opening 1.5s hook sharper and more contrarian',
  'Cut filler words and tighten pacing by 20%',
  'Add a stronger visual pattern interrupt at the midpoint',
  'Rewrite the CTA to drive saves and shares',
];

function exportScriptAsMarkdown(script: GeneratedScript): string {
  const hook = script.hookOptions[script.selectedHookIndex] ?? script.hookOptions[0];
  const rows = script.beatSheet
    .map(
      (b) =>
        `| ${b.timecode} | ${b.section} | ${b.audioCue} | ${b.visualAction} | ${b.onScreenText} | ${b.spokenScript} |`
    )
    .join('\n');

  return [
    `# ${script.title}`,
    '',
    `- **Topic:** ${script.nicheTopic}`,
    `- **Trend Reference:** ${script.trendReference}`,
    `- **Audio Reference:** ${script.audioReference}`,
    `- **Target Runtime:** ${script.durationSec}s (~${script.estimatedWpm} WPM)`,
    `- **Tone:** ${script.tone}`,
    `- **Goal:** ${script.conversionGoal}`,
    '',
    '## OSINT Alignment Rationale',
    script.osintRationale,
    '',
    ...(hook
      ? [
          `## Selected Hook (${hook.angleName})`,
          `- **Visual Hook:** ${hook.visualHook}`,
          `- **Spoken Hook:** "${hook.spokenHook}"`,
          `- **On-Screen Text:** ${hook.onScreenText}`,
          '',
        ]
      : []),
    '## Shot-by-Shot Beat Sheet',
    '| Timecode | Section | Audio Cue | Visual Action | On-Screen Text | Spoken Script |',
    '| --- | --- | --- | --- | --- | --- |',
    rows,
    '',
    '## Teleprompter Script',
    script.teleprompterText,
    '',
    '## Publish Pack',
    `**Caption:** ${script.captionText}`,
    '',
    `**Hashtags:** ${script.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}`,
    '',
    `**Pinned Comment:** ${script.pinnedCommentPrompt}`,
  ].join('\n');
}

export default function ScriptStudioView({
  draftConfig,
  activeScript,
  isGenerating,
  isRefining,
  error,
  isSaved,
  onGenerateScript,
  onRefineScript,
  onSelectHook,
  onSaveScript,
}: ScriptStudioViewProps) {
  const [config, setConfig] = useState<ScriptDraftConfig>(draftConfig);
  const [showBuilder, setShowBuilder] = useState<boolean>(!activeScript);
  const [studioTab, setStudioTab] = useState<'beats' | 'teleprompter' | 'publish'>('beats');
  const [teleprompterScale, setTeleprompterScale] = useState<'standard' | 'large' | 'cue'>('large');
  const [refineInput, setRefineInput] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    setConfig(draftConfig);
  }, [draftConfig]);

  useEffect(() => {
    if (activeScript) {
      setShowBuilder(false);
    }
  }, [activeScript?.id]);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Ignore clipboard permission denials
    }
  };

  const handleDownloadMarkdown = () => {
    if (!activeScript) return;
    const md = exportScriptAsMarkdown(activeScript);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeScript.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.nicheTopic.trim() || isGenerating) return;
    onGenerateScript(config);
  };

  const handleRefine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim() || isRefining) return;
    onRefineScript(refineInput.trim());
    setRefineInput('');
  };

  const selectedHook = activeScript
    ? activeScript.hookOptions[activeScript.selectedHookIndex] ?? activeScript.hookOptions[0]
    : null;

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Automated Video Script Studio
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Generate timecoded TikTok scripts engineered around live OSINT trend hooks and audio beat drops.
            </p>
          </div>
          {activeScript && (
            <button
              type="button"
              onClick={() => setShowBuilder((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showBuilder ? 'Hide Brief Settings' : 'Edit Brief & Regenerate'}
            </button>
          )}
        </div>

        {showBuilder && (
          <form
            onSubmit={handleGenerate}
            className="border-t border-slate-200 p-5 sm:p-6 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="script-topic"
                  className="block text-xs font-medium text-slate-700"
                >
                  Video Topic, Product, or Angle
                </label>
                <input
                  id="script-topic"
                  type="text"
                  required
                  value={config.nicheTopic}
                  onChange={(e) => setConfig({ ...config, nicheTopic: e.target.value })}
                  placeholder="e.g. Why most creators lose viewers at second 3 (and how to fix it)"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="script-trend"
                  className="block text-xs font-medium text-slate-700"
                >
                  OSINT Trend / Format Reference
                </label>
                <input
                  id="script-trend"
                  type="text"
                  value={config.trendReference}
                  onChange={(e) => setConfig({ ...config, trendReference: e.target.value })}
                  placeholder="e.g. Split-screen teardown with rapid B-roll cuts"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="script-audio"
                  className="block text-xs font-medium text-slate-700"
                >
                  Audio / Beat Profile
                </label>
                <input
                  id="script-audio"
                  type="text"
                  value={config.audioReference}
                  onChange={(e) => setConfig({ ...config, audioReference: e.target.value })}
                  placeholder="e.g. 122 BPM synth bed, beat drop at 0:03.2"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="script-notes"
                  className="block text-xs font-medium text-slate-700"
                >
                  Extra Shot / Product Constraints (Optional)
                </label>
                <input
                  id="script-notes"
                  type="text"
                  value={config.extraNotes}
                  onChange={(e) => setConfig({ ...config, extraNotes: e.target.value })}
                  placeholder="e.g. Include screen recording proof at 0:05"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
              <div>
                <span className="block text-xs font-medium text-slate-700">
                  Target Duration
                </span>
                <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-md bg-slate-100 p-1">
                  {DURATION_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setConfig({ ...config, durationSec: sec })}
                      className={`rounded py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                        config.durationSec === sec
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="script-tone"
                  className="block text-xs font-medium text-slate-700"
                >
                  Creator Tone
                </label>
                <select
                  id="script-tone"
                  value={config.tone}
                  onChange={(e) => setConfig({ ...config, tone: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="script-goal"
                  className="block text-xs font-medium text-slate-700"
                >
                  Conversion Goal
                </label>
                <select
                  id="script-goal"
                  value={config.conversionGoal}
                  onChange={(e) => setConfig({ ...config, conversionGoal: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  {GOAL_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isGenerating || !config.nicheTopic.trim()}
                className="rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
              >
                {isGenerating ? 'Generating Script...' : 'Generate Script'}
              </button>
            </div>
          </form>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-medium">Script generation failed</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {isGenerating && (
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
          <div className="h-6 w-72 rounded bg-slate-200 animate-pulse" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-32 rounded bg-slate-100 animate-pulse" />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((r) => (
              <div key={r} className="h-12 rounded bg-slate-100 animate-pulse" />
            ))}
          </div>
        </section>
      )}

      {!isGenerating && activeScript && (
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{activeScript.durationSec}s</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeScript.estimatedWpm} WPM</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeScript.tone}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeScript.conversionGoal}</span>
                </div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {activeScript.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 max-w-3xl">
                  {activeScript.osintRationale}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSaveScript(activeScript)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    isSaved
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                  {isSaved ? 'Saved' : 'Save Script'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(activeScript.teleprompterText, 'teleprompter')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  {copiedField === 'teleprompter' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  {copiedField === 'teleprompter' ? 'Copied' : 'Copy Voiceover'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export MD
                </button>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-semibold text-slate-900">
                Hook Variations (Select Primary Opener)
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                {activeScript.hookOptions.map((hook, idx) => {
                  const isSelected = activeScript.selectedHookIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSelectHook(idx)}
                      className={`flex flex-col justify-between rounded-md border p-4 text-left transition-colors ${
                        isSelected
                          ? 'border-rose-600 bg-rose-50/30'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-900">
                            0{idx + 1}. {hook.angleName}
                          </span>
                          {isSelected && (
                            <span className="font-medium text-rose-600">Selected</span>
                          )}
                        </div>
                        <p className="text-sm font-medium leading-snug text-slate-900">
                          “{hook.spokenHook}”
                        </p>
                        <div className="space-y-1 text-xs text-slate-600">
                          <p>
                            <span className="font-medium text-slate-800">Visual: </span>
                            {hook.visualHook}
                          </p>
                          <p>
                            <span className="font-medium text-slate-800">Overlay: </span>
                            {hook.onScreenText}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                        Trigger: {hook.psychologyTrigger}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setStudioTab('beats')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    studioTab === 'beats'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Beat Sheet ({activeScript.beatSheet.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab('teleprompter')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    studioTab === 'teleprompter'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Teleprompter
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab('publish')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    studioTab === 'publish'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Publish Pack
                </button>
              </div>

              <div className="text-xs text-slate-500">
                Audio sync: <span className="font-medium text-slate-700">{activeScript.audioReference}</span>
              </div>
            </div>

            {studioTab === 'beats' && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-2.5 pl-6 pr-3">Timecode</th>
                      <th className="px-3 py-2.5">Section</th>
                      <th className="px-3 py-2.5">Visual Action & Audio Cue</th>
                      <th className="px-3 py-2.5">On-Screen Text</th>
                      <th className="py-2.5 pl-3 pr-6">Spoken Script</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeScript.beatSheet.map((beat, idx) => (
                      <tr key={idx} className="align-top hover:bg-slate-50/70">
                        <td className="py-3.5 pl-6 pr-3 font-mono text-xs font-medium text-slate-800 tabular-nums whitespace-nowrap">
                          {beat.timecode}
                        </td>
                        <td className="px-3 py-3.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                          {beat.section}
                        </td>
                        <td className="px-3 py-3.5 max-w-xs space-y-1">
                          <p className="text-xs leading-relaxed text-slate-800">
                            {beat.visualAction}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            Cue: {beat.audioCue}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 max-w-[180px] text-xs font-medium text-slate-900">
                          {beat.onScreenText}
                        </td>
                        <td className="py-3.5 pl-3 pr-6 max-w-sm space-y-1">
                          <p className="text-sm leading-relaxed text-slate-900">
                            {idx === 0 && selectedHook ? selectedHook.spokenHook : beat.spokenScript}
                          </p>
                          <p className="text-[11px] text-slate-500">{beat.retentionNote}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {studioTab === 'teleprompter' && (
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
                    {(['standard', 'large', 'cue'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setTeleprompterScale(sz)}
                        className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                          teleprompterScale === sz
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    Target read: {activeScript.durationSec}s @ {activeScript.estimatedWpm} WPM
                  </span>
                </div>

                <div className="rounded-md bg-slate-900 p-6 sm:p-8 text-slate-100">
                  {selectedHook && (
                    <p
                      className={`mb-4 font-semibold text-rose-400 ${
                        teleprompterScale === 'cue'
                          ? 'text-2xl leading-snug'
                          : teleprompterScale === 'large'
                          ? 'text-xl leading-relaxed'
                          : 'text-base leading-relaxed'
                      }`}
                    >
                      [HOOK] {selectedHook.spokenHook}
                    </p>
                  )}
                  <p
                    className={`whitespace-pre-line font-normal text-slate-100 ${
                      teleprompterScale === 'cue'
                        ? 'text-2xl leading-relaxed'
                        : teleprompterScale === 'large'
                        ? 'text-xl leading-relaxed'
                        : 'text-base leading-relaxed'
                    }`}
                  >
                    {activeScript.teleprompterText}
                  </p>
                </div>
              </div>
            )}

            {studioTab === 'publish' && (
              <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-slate-900">TikTok Caption</h4>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeScript.captionText, 'caption')}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        {copiedField === 'caption' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="mt-2 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800">
                      {activeScript.captionText}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-slate-900">OSINT Hashtag Cluster</h4>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            activeScript.hashtags
                              .map((h) => (h.startsWith('#') ? h : `#${h}`))
                              .join(' '),
                            'hashtags'
                          )
                        }
                        className="text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        {copiedField === 'hashtags' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-slate-700">
                      {activeScript.hashtags
                        .map((h) => (h.startsWith('#') ? h : `#${h}`))
                        .join('  ')}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">
                      Pinned Comment Prompt (Engagement Seeding)
                    </h4>
                    <p className="mt-2 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800">
                      {activeScript.pinnedCommentPrompt}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">Pre-Publish Checklist</h4>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                      {activeScript.productionChecklist.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums mt-0.5">
                            0{i + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:px-6">
            <form onSubmit={handleRefine} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={refineInput}
                  onChange={(e) => setRefineInput(e.target.value)}
                  placeholder="Refine this script (e.g. 'Make the opening hook more urgent' or 'Shorten to 20s')..."
                  aria-label="Script refinement instruction"
                  className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isRefining || !refineInput.trim()}
                className="h-10 rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
              >
                {isRefining ? 'Refining...' : 'Refine Script'}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {QUICK_REFINEMENTS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={isRefining}
                  onClick={() => onRefineScript(cmd)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
