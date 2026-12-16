export type WorkspaceView = 'scanner' | 'audio' | 'studio' | 'library';

export interface GroundedSource {
  title: string;
  url: string;
}

export interface OsintTrendItem {
  id: string;
  title: string;
  formatArchetype: string;
  lifecycleStage: 'Emerging' | 'Accelerating' | 'Peak' | 'Evergreen';
  hookPattern: string;
  retentionTrigger: string;
  visualFraming: string;
  recommendedDurationSec: number;
  associatedAudio: string;
  estimatedBpm: number;
  hashtags: string[];
  engagementDriver: string;
  topCreatorAngle: string;
}

export interface OsintAudioSignal {
  id: string;
  trackTitle: string;
  artistOrSource: string;
  bpm: number;
  energyProfile: string;
  lifecycleStage: 'Emerging' | 'Accelerating' | 'Peak' | 'Evergreen';
  dominantUseCase: string;
  hookWindowSec: string;
  beatDropSec: string;
  loopCue: string;
  pacingNotes: string;
}

export interface OsintScanResult {
  id: string;
  query: string;
  region: string;
  timeframe: string;
  scannedAt: string;
  executiveSummary: string;
  keySignals: string[];
  trends: OsintTrendItem[];
  audioSignals: OsintAudioSignal[];
  sources: GroundedSource[];
}

export interface AudioTimelineSegment {
  timeRange: string;
  phase: 'Hook' | 'Build' | 'Drop' | 'Payoff' | 'Loop';
  intensity: number; // 1 to 100 for timeline visualization
  beatInstruction: string;
  visualCutCue: string;
}

export interface AudioForensicReport {
  id: string;
  trackQuery: string;
  analyzedAt: string;
  trackTitle: string;
  artistOrOrigin: string;
  bpm: number;
  totalRecommendedDurationSec: number;
  lifecycleStage: 'Emerging' | 'Accelerating' | 'Peak' | 'Evergreen';
  sonicMood: string;
  hookWindow: string;
  dropTimestamp: string;
  cutCadence: string;
  dominantFormats: string[];
  captionPairingFormula: string;
  avoidPitfalls: string[];
  timeline: AudioTimelineSegment[];
  sources: GroundedSource[];
}

export interface ScriptHookOption {
  angleName: string;
  visualHook: string;
  spokenHook: string;
  onScreenText: string;
  psychologyTrigger: string;
}

export interface ScriptBeatRow {
  timecode: string;
  section: 'Hook' | 'Context' | 'Pivot' | 'Value' | 'Payoff' | 'CTA';
  audioCue: string;
  visualAction: string;
  onScreenText: string;
  spokenScript: string;
  retentionNote: string;
}

export interface GeneratedScript {
  id: string;
  createdAt: string;
  title: string;
  nicheTopic: string;
  trendReference: string;
  audioReference: string;
  durationSec: number;
  tone: string;
  conversionGoal: string;
  estimatedWpm: number;
  osintRationale: string;
  hookOptions: ScriptHookOption[];
  selectedHookIndex: number;
  beatSheet: ScriptBeatRow[];
  teleprompterText: string;
  captionText: string;
  hashtags: string[];
  pinnedCommentPrompt: string;
  productionChecklist: string[];
}
