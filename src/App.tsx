import { useEffect, useState } from 'react';
import SidebarNav from './components/SidebarNav';
import TopBar from './components/TopBar';
import TrendScannerView from './components/TrendScannerView';
import AudioForensicsView from './components/AudioForensicsView';
import ScriptStudioView, { type ScriptDraftConfig } from './components/ScriptStudioView';
import SavedLibraryView from './components/SavedLibraryView';
import type {
  AudioForensicReport,
  GeneratedScript,
  OsintAudioSignal,
  OsintScanResult,
  OsintTrendItem,
  WorkspaceView,
} from './types';

const STORAGE_SCANS_KEY = 'pulsescope_scans_v1';
const STORAGE_SCRIPTS_KEY = 'pulsescope_scripts_v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('scanner');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [savedScans, setSavedScans] = useState<OsintScanResult[]>(() =>
    loadFromStorage<OsintScanResult[]>(STORAGE_SCANS_KEY, [])
  );
  const [savedScripts, setSavedScripts] = useState<GeneratedScript[]>(() =>
    loadFromStorage<GeneratedScript[]>(STORAGE_SCRIPTS_KEY, [])
  );

  const [activeScan, setActiveScan] = useState<OsintScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const [audioReport, setAudioReport] = useState<AudioForensicReport | null>(null);
  const [isAnalyzingAudio, setIsAnalyzingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [draftConfig, setDraftConfig] = useState<ScriptDraftConfig>({
    nicheTopic: '',
    trendReference: '',
    audioReference: '',
    durationSec: 30,
    tone: 'Direct & Analytical',
    conversionGoal: 'Maximize Watch Time & Shares',
    extraNotes: '',
  });
  const [activeScript, setActiveScript] = useState<GeneratedScript | null>(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isRefiningScript, setIsRefiningScript] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCANS_KEY, JSON.stringify(savedScans.slice(0, 12)));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedScans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCRIPTS_KEY, JSON.stringify(savedScripts.slice(0, 30)));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedScripts]);

  const handleRunScan = async (query: string, region: string, timeframe: string) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const res = await fetch('/api/osint/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, region, timeframe }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to complete OSINT scan.');
      }
      const scan = data as OsintScanResult;
      setActiveScan(scan);
      setSavedScans((prev) => [scan, ...prev.filter((s) => s.id !== scan.id)].slice(0, 12));
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unexpected network error.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleAnalyzeAudio = async (trackQuery: string, nicheContext: string) => {
    setActiveView('audio');
    setIsAnalyzingAudio(true);
    setAudioError(null);
    try {
      const res = await fetch('/api/osint/analyze-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackQuery, nicheContext }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to analyze audio track.');
      }
      setAudioReport(data as AudioForensicReport);
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'Unexpected network error.');
    } finally {
      setIsAnalyzingAudio(false);
    }
  };

  const handleSendToScriptStudio = (trend: OsintTrendItem, audio?: OsintAudioSignal) => {
    const nextConfig: ScriptDraftConfig = {
      nicheTopic: activeScan ? `${activeScan.query}: ${trend.topCreatorAngle}` : trend.title,
      trendReference: `${trend.title} (${trend.formatArchetype}) — Hook: ${trend.hookPattern}`,
      audioReference: audio
        ? `${audio.trackTitle} (${audio.bpm} BPM, hook ${audio.hookWindowSec}, drop ${audio.beatDropSec})`
        : `${trend.associatedAudio} (~${trend.estimatedBpm} BPM)`,
      durationSec: [15, 30, 45, 60].includes(trend.recommendedDurationSec)
        ? trend.recommendedDurationSec
        : 30,
      tone: 'Direct & Analytical',
      conversionGoal: 'Maximize Watch Time & Shares',
      extraNotes: `Visual framing: ${trend.visualFraming}. Retention trigger: ${trend.retentionTrigger}`,
    };
    setDraftConfig(nextConfig);
    setActiveView('studio');
    void handleGenerateScript(nextConfig);
  };

  const handleUseAudioInScript = (report: AudioForensicReport) => {
    const nextConfig: ScriptDraftConfig = {
      ...draftConfig,
      nicheTopic: draftConfig.nicheTopic || activeScan?.query || report.dominantFormats[0] || '',
      trendReference: report.dominantFormats[0] || draftConfig.trendReference,
      audioReference: `${report.trackTitle} (${report.bpm} BPM, hook ${report.hookWindow}, beat drop ${report.dropTimestamp})`,
      durationSec: report.totalRecommendedDurationSec <= 20 ? 15 : report.totalRecommendedDurationSec >= 50 ? 60 : 30,
      extraNotes: `Sync cuts to ${report.cutCadence}. Caption formula: ${report.captionPairingFormula}`,
    };
    setDraftConfig(nextConfig);
    setActiveScript(null);
    setActiveView('studio');
  };

  const handleGenerateScript = async (config: ScriptDraftConfig) => {
    setDraftConfig(config);
    setIsGeneratingScript(true);
    setScriptError(null);
    try {
      const res = await fetch('/api/scripts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to generate script.');
      }
      setActiveScript(data as GeneratedScript);
    } catch (err) {
      setScriptError(err instanceof Error ? err.message : 'Unexpected network error.');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleRefineScript = async (instruction: string) => {
    if (!activeScript) return;
    setIsRefiningScript(true);
    setScriptError(null);
    try {
      const res = await fetch('/api/scripts/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script: activeScript, instruction }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to refine script.');
      }
      setActiveScript(data as GeneratedScript);
    } catch (err) {
      setScriptError(err instanceof Error ? err.message : 'Unexpected network error.');
    } finally {
      setIsRefiningScript(false);
    }
  };

  const handleSaveScript = (script: GeneratedScript) => {
    setSavedScripts((prev) => {
      const exists = prev.some((s) => s.id === script.id);
      if (exists) {
        return prev.map((s) => (s.id === script.id ? script : s));
      }
      return [script, ...prev];
    });
  };

  const isCurrentScriptSaved = Boolean(
    activeScript && savedScripts.some((s) => s.id === activeScript.id)
  );

  const activeContextLabel =
    activeView === 'scanner'
      ? activeScan?.query
      : activeView === 'audio'
      ? audioReport?.trackTitle
      : activeView === 'studio'
      ? activeScript?.title
      : undefined;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <SidebarNav
        activeView={activeView}
        onSelectView={setActiveView}
        recentScans={savedScans}
        activeScanId={activeScan?.id ?? null}
        onSelectScan={(scan) => setActiveScan(scan)}
        savedScriptsCount={savedScripts.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeView={activeView}
          activeContextLabel={activeContextLabel}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onCreateScript={() => {
            setActiveScript(null);
            setActiveView('studio');
          }}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeView === 'scanner' && (
            <TrendScannerView
              activeScan={activeScan}
              isScanning={isScanning}
              error={scanError}
              onRunScan={handleRunScan}
              onInspectAudio={handleAnalyzeAudio}
              onSendToScriptStudio={handleSendToScriptStudio}
            />
          )}

          {activeView === 'audio' && (
            <AudioForensicsView
              report={audioReport}
              isAnalyzing={isAnalyzingAudio}
              error={audioError}
              onAnalyzeAudio={handleAnalyzeAudio}
              onUseAudioInScript={handleUseAudioInScript}
            />
          )}

          {activeView === 'studio' && (
            <ScriptStudioView
              draftConfig={draftConfig}
              activeScript={activeScript}
              isGenerating={isGeneratingScript}
              isRefining={isRefiningScript}
              error={scriptError}
              isSaved={isCurrentScriptSaved}
              onGenerateScript={handleGenerateScript}
              onRefineScript={handleRefineScript}
              onSelectHook={(idx) =>
                setActiveScript((prev) =>
                  prev ? { ...prev, selectedHookIndex: idx } : prev
                )
              }
              onSaveScript={handleSaveScript}
            />
          )}

          {activeView === 'library' && (
            <SavedLibraryView
              savedScripts={savedScripts}
              savedScans={savedScans}
              onLoadScript={(script) => {
                setActiveScript(script);
                setActiveView('studio');
              }}
              onDeleteScript={(id) =>
                setSavedScripts((prev) => prev.filter((s) => s.id !== id))
              }
              onLoadScan={(scan) => {
                setActiveScan(scan);
                setActiveView('scanner');
              }}
              onDeleteScan={(id) =>
                setSavedScans((prev) => prev.filter((s) => s.id !== id))
              }
              onGoToScanner={() => setActiveView('scanner')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
