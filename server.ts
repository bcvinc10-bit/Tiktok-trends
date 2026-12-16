import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your API key in Settings > Secrets to run live OSINT scans and script generation.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s"'<>]+/gi) ?? [];
  return Array.from(new Set(matches)).slice(0, 5);
}

interface GroundedSource {
  title: string;
  url: string;
}

function extractCitations(steps: unknown): GroundedSource[] {
  const seen = new Set<string>();
  const sources: GroundedSource[] = [];
  if (!Array.isArray(steps)) return sources;

  for (const step of steps) {
    if (step && typeof step === 'object' && (step as { type?: string }).type === 'model_output') {
      const content = (step as { content?: unknown[] }).content;
      if (!Array.isArray(content)) continue;
      for (const block of content) {
        if (block && typeof block === 'object' && (block as { type?: string }).type === 'text') {
          const annotations = (block as { annotations?: unknown[] }).annotations;
          if (!Array.isArray(annotations)) continue;
          for (const ann of annotations) {
            if (
              ann &&
              typeof ann === 'object' &&
              (ann as { type?: string }).type === 'url_citation' &&
              typeof (ann as { url?: string }).url === 'string'
            ) {
              const url = (ann as { url: string }).url;
              if (!seen.has(url)) {
                seen.add(url);
                const title =
                  typeof (ann as { title?: string }).title === 'string' &&
                  (ann as { title?: string }).title?.trim()
                    ? (ann as { title: string }).title.trim()
                    : new URL(url).hostname;
                sources.push({ title, url });
              }
            }
          }
        }
      }
    }
  }
  return sources;
}

function handleApiError(res: Response, err: unknown, fallbackMessage: string) {
  console.error('[PulseScope API Error]:', err);
  const message = err instanceof Error ? err.message : fallbackMessage;
  const lower = message.toLowerCase();

  let status = 500;
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('not configured')) {
    status = 401;
  } else if (lower.includes('resource_exhausted') || lower.includes('429')) {
    status = 429;
  } else if (lower.includes('invalid_argument') || lower.includes('400')) {
    status = 400;
  }

  res.status(status).json({ error: message || fallbackMessage });
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// 1. Live TikTok OSINT Trend & Audio Scan
app.post('/api/osint/scan', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const region = typeof req.body?.region === 'string' ? req.body.region.trim() : 'Global';
    const timeframe = typeof req.body?.timeframe === 'string' ? req.body.timeframe.trim() : 'Last 7 Days';

    if (!query || query.length < 2) {
      res.status(400).json({ error: 'Enter a niche, hashtag, creator handle, or TikTok URL to scan.' });
      return;
    }

    const ai = getAiClient();
    const detectedUrls = extractUrlsFromText(query);
    const tools: Array<{ type: 'google_search' } | { type: 'url_context' }> = [{ type: 'google_search' }];
    if (detectedUrls.length > 0) {
      tools.push({ type: 'url_context' });
    }

    // Phase A: Live Web-Grounded OSINT Gathering
    const researchInteraction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        `Conduct a real-time TikTok OSINT intelligence briefing for the target: "${query}".`,
        `Target Region: ${region}. Timeframe Focus: ${timeframe}.`,
        `Search the web for current viral TikTok trends, rising sounds/trending audio tracks, top-performing creator video formats, hook structures, retention triggers, and hashtag clusters relevant to "${query}".`,
        `Be concrete and specific: name real trending audio tracks, sound formats, recurring hook phrasing, visual editing patterns, and why top-performing posts are getting high watch time and shares.`,
      ].join('\n'),
      system_instruction:
        'You are a senior social media OSINT analyst specializing in TikTok short-form algorithm mechanics, audio virality, and hook engineering. Ground every claim in current search findings.',
      tools,
      store: false,
    });

    const groundedBrief = researchInteraction.output_text ?? '';
    const sources = extractCitations(researchInteraction.steps);

    if (!groundedBrief.trim()) {
      throw new Error('No OSINT intelligence was returned for this query. Try broadening your niche or keywords.');
    }

    // Phase B: Strict Structured Normalization
    const structuredInteraction = await ai.interactions.create({
      model: MODEL_NAME,
      input: `Normalize the following live TikTok OSINT research briefing into structured intelligence arrays for "${query}" (${region}, ${timeframe}).\n\nBRIEFING:\n${groundedBrief}`,
      system_instruction:
        'Convert the grounded OSINT research into clean, factual JSON matching the schema. Do not invent fake percentages or arbitrary numerical scores. Keep lifecycleStage strictly to Emerging, Accelerating, Peak, or Evergreen. Provide 4 to 6 distinct viral trends and 4 to 5 trending audio signals.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            executiveSummary: { type: 'string' },
            keySignals: {
              type: 'array',
              items: { type: 'string' },
            },
            trends: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  formatArchetype: { type: 'string' },
                  lifecycleStage: {
                    type: 'string',
                    enum: ['Emerging', 'Accelerating', 'Peak', 'Evergreen'],
                  },
                  hookPattern: { type: 'string' },
                  retentionTrigger: { type: 'string' },
                  visualFraming: { type: 'string' },
                  recommendedDurationSec: { type: 'integer' },
                  associatedAudio: { type: 'string' },
                  estimatedBpm: { type: 'integer' },
                  hashtags: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  engagementDriver: { type: 'string' },
                  topCreatorAngle: { type: 'string' },
                },
                required: [
                  'id',
                  'title',
                  'formatArchetype',
                  'lifecycleStage',
                  'hookPattern',
                  'retentionTrigger',
                  'visualFraming',
                  'recommendedDurationSec',
                  'associatedAudio',
                  'estimatedBpm',
                  'hashtags',
                  'engagementDriver',
                  'topCreatorAngle',
                ],
              },
            },
            audioSignals: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  trackTitle: { type: 'string' },
                  artistOrSource: { type: 'string' },
                  bpm: { type: 'integer' },
                  energyProfile: { type: 'string' },
                  lifecycleStage: {
                    type: 'string',
                    enum: ['Emerging', 'Accelerating', 'Peak', 'Evergreen'],
                  },
                  dominantUseCase: { type: 'string' },
                  hookWindowSec: { type: 'string' },
                  beatDropSec: { type: 'string' },
                  loopCue: { type: 'string' },
                  pacingNotes: { type: 'string' },
                },
                required: [
                  'id',
                  'trackTitle',
                  'artistOrSource',
                  'bpm',
                  'energyProfile',
                  'lifecycleStage',
                  'dominantUseCase',
                  'hookWindowSec',
                  'beatDropSec',
                  'loopCue',
                  'pacingNotes',
                ],
              },
            },
          },
          required: ['executiveSummary', 'keySignals', 'trends', 'audioSignals'],
        },
      },
    });

    const parsed = JSON.parse(structuredInteraction.output_text?.trim() || '{}');
    res.json({
      id: `scan_${Date.now()}`,
      query,
      region,
      timeframe,
      scannedAt: new Date().toISOString(),
      ...parsed,
      sources,
    });
  } catch (err) {
    handleApiError(res, err, 'Failed to complete TikTok OSINT scan.');
  }
});

// 2. Audio & Sound Forensic Analyzer
app.post('/api/osint/analyze-audio', async (req: Request, res: Response) => {
  try {
    const trackQuery = typeof req.body?.trackQuery === 'string' ? req.body.trackQuery.trim() : '';
    const nicheContext = typeof req.body?.nicheContext === 'string' ? req.body.nicheContext.trim() : '';

    if (!trackQuery || trackQuery.length < 2) {
      res.status(400).json({ error: 'Provide a TikTok sound name, artist, or audio URL to analyze.' });
      return;
    }

    const ai = getAiClient();
    const detectedUrls = extractUrlsFromText(trackQuery);
    const tools: Array<{ type: 'google_search' } | { type: 'url_context' }> = [{ type: 'google_search' }];
    if (detectedUrls.length > 0) {
      tools.push({ type: 'url_context' });
    }

    const researchInteraction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        `Perform a forensic TikTok audio intelligence analysis on: "${trackQuery}".`,
        nicheContext ? `Target Creator Niche Context: "${nicheContext}".` : '',
        `Research how creators use this sound or audio meme on TikTok: BPM/tempo, beat drop timing, typical edit rhythm, visual transition points, on-screen text formulas, saturation stage, and mistakes that cause viewers to swipe away.`,
      ]
        .filter(Boolean)
        .join('\n'),
      system_instruction:
        'You are a short-form audio forensic analyst. Focus on precise pacing, beat drop timing, edit cut intervals, and native TikTok storytelling formats.',
      tools,
      store: false,
    });

    const audioBrief = researchInteraction.output_text ?? '';
    const sources = extractCitations(researchInteraction.steps);

    const structuredInteraction = await ai.interactions.create({
      model: MODEL_NAME,
      input: `Convert this TikTok audio forensic analysis for "${trackQuery}" into the structured timeline report.\n\nANALYSIS:\n${audioBrief}`,
      system_instruction:
        'Build a 5-segment chronological timeline (Hook, Build, Drop, Payoff, Loop) with intensity integers 20-98 representing sonic/editing energy. Ensure concrete timestamps (e.g. "0:00 - 0:02").',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            trackTitle: { type: 'string' },
            artistOrOrigin: { type: 'string' },
            bpm: { type: 'integer' },
            totalRecommendedDurationSec: { type: 'integer' },
            lifecycleStage: {
              type: 'string',
              enum: ['Emerging', 'Accelerating', 'Peak', 'Evergreen'],
            },
            sonicMood: { type: 'string' },
            hookWindow: { type: 'string' },
            dropTimestamp: { type: 'string' },
            cutCadence: { type: 'string' },
            dominantFormats: {
              type: 'array',
              items: { type: 'string' },
            },
            captionPairingFormula: { type: 'string' },
            avoidPitfalls: {
              type: 'array',
              items: { type: 'string' },
            },
            timeline: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  timeRange: { type: 'string' },
                  phase: {
                    type: 'string',
                    enum: ['Hook', 'Build', 'Drop', 'Payoff', 'Loop'],
                  },
                  intensity: { type: 'integer' },
                  beatInstruction: { type: 'string' },
                  visualCutCue: { type: 'string' },
                },
                required: ['timeRange', 'phase', 'intensity', 'beatInstruction', 'visualCutCue'],
              },
            },
          },
          required: [
            'trackTitle',
            'artistOrOrigin',
            'bpm',
            'totalRecommendedDurationSec',
            'lifecycleStage',
            'sonicMood',
            'hookWindow',
            'dropTimestamp',
            'cutCadence',
            'dominantFormats',
            'captionPairingFormula',
            'avoidPitfalls',
            'timeline',
          ],
        },
      },
    });

    const parsed = JSON.parse(structuredInteraction.output_text?.trim() || '{}');
    res.json({
      id: `audio_${Date.now()}`,
      trackQuery,
      analyzedAt: new Date().toISOString(),
      ...parsed,
      sources,
    });
  } catch (err) {
    handleApiError(res, err, 'Failed to analyze TikTok audio profile.');
  }
});

// 3. Automated Video Script Generator
app.post('/api/scripts/generate', async (req: Request, res: Response) => {
  try {
    const nicheTopic = typeof req.body?.nicheTopic === 'string' ? req.body.nicheTopic.trim() : '';
    const trendReference = typeof req.body?.trendReference === 'string' ? req.body.trendReference.trim() : '';
    const audioReference = typeof req.body?.audioReference === 'string' ? req.body.audioReference.trim() : '';
    const durationSec = Number(req.body?.durationSec) || 30;
    const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim() : 'Direct & High-Retention';
    const conversionGoal =
      typeof req.body?.conversionGoal === 'string' ? req.body.conversionGoal.trim() : 'Maximize Watch Time & Shares';
    const extraNotes = typeof req.body?.extraNotes === 'string' ? req.body.extraNotes.trim() : '';

    if (!nicheTopic || nicheTopic.length < 2) {
      res.status(400).json({ error: 'Specify your video topic, product, or angle to generate a script.' });
      return;
    }

    const ai = getAiClient();

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        `Generate a production-ready, timecoded TikTok video script modeled on top-performing OSINT viral patterns.`,
        `Topic / Offer: ${nicheTopic}`,
        `OSINT Trend Reference: ${trendReference || 'Native high-retention short-form storytelling'}`,
        `Audio / Beat Profile: ${audioReference || 'Crisp voiceover with subtle rhythmic bed and 1.8s pattern-interrupt cut'}`,
        `Target Duration: ${durationSec} seconds`,
        `Creator Tone: ${tone}`,
        `Conversion Goal: ${conversionGoal}`,
        extraNotes ? `Additional Constraints: ${extraNotes}` : '',
        `Include 3 distinct hook variations (each with visualHook, spokenHook, onScreenText, psychologyTrigger), a granular 5-to-7 row timecoded beatSheet aligned to the ${durationSec}s runtime, a clean continuous teleprompterText readout, caption, hashtags, and pinnedCommentPrompt.`,
      ]
        .filter(Boolean)
        .join('\n'),
      system_instruction:
        'You are an elite TikTok scriptwriter and retention editor. Write crisp, natural spoken dialogue without corporate fluff or cliché AI openings. Every beat must specify exact visual framing, on-screen text overlays (<=7 words per overlay), audio sync cues, and retention mechanics.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            estimatedWpm: { type: 'integer' },
            osintRationale: { type: 'string' },
            hookOptions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  angleName: { type: 'string' },
                  visualHook: { type: 'string' },
                  spokenHook: { type: 'string' },
                  onScreenText: { type: 'string' },
                  psychologyTrigger: { type: 'string' },
                },
                required: ['angleName', 'visualHook', 'spokenHook', 'onScreenText', 'psychologyTrigger'],
              },
            },
            beatSheet: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  timecode: { type: 'string' },
                  section: {
                    type: 'string',
                    enum: ['Hook', 'Context', 'Pivot', 'Value', 'Payoff', 'CTA'],
                  },
                  audioCue: { type: 'string' },
                  visualAction: { type: 'string' },
                  onScreenText: { type: 'string' },
                  spokenScript: { type: 'string' },
                  retentionNote: { type: 'string' },
                },
                required: [
                  'timecode',
                  'section',
                  'audioCue',
                  'visualAction',
                  'onScreenText',
                  'spokenScript',
                  'retentionNote',
                ],
              },
            },
            teleprompterText: { type: 'string' },
            captionText: { type: 'string' },
            hashtags: {
              type: 'array',
              items: { type: 'string' },
            },
            pinnedCommentPrompt: { type: 'string' },
            productionChecklist: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'title',
            'estimatedWpm',
            'osintRationale',
            'hookOptions',
            'beatSheet',
            'teleprompterText',
            'captionText',
            'hashtags',
            'pinnedCommentPrompt',
            'productionChecklist',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({
      id: `script_${Date.now()}`,
      createdAt: new Date().toISOString(),
      nicheTopic,
      trendReference: trendReference || 'High-Retention OSINT Pattern',
      audioReference: audioReference || 'Custom Voiceover + Beat Bed',
      durationSec,
      tone,
      conversionGoal,
      selectedHookIndex: 0,
      ...parsed,
    });
  } catch (err) {
    handleApiError(res, err, 'Failed to generate video script.');
  }
});

// 4. Script Refinement Route
app.post('/api/scripts/refine', async (req: Request, res: Response) => {
  try {
    const existingScript = req.body?.script;
    const instruction = typeof req.body?.instruction === 'string' ? req.body.instruction.trim() : '';

    if (!existingScript || !instruction) {
      res.status(400).json({ error: 'Provide both the current script and a refinement instruction.' });
      return;
    }

    const ai = getAiClient();

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: `Refine the following TikTok production script according to this instruction: "${instruction}".\n\nCURRENT SCRIPT JSON:\n${JSON.stringify(existingScript)}`,
      system_instruction:
        'Apply the requested edit cleanly while preserving the JSON schema structure and tightening pacing, hooks, and audio sync.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            estimatedWpm: { type: 'integer' },
            osintRationale: { type: 'string' },
            hookOptions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  angleName: { type: 'string' },
                  visualHook: { type: 'string' },
                  spokenHook: { type: 'string' },
                  onScreenText: { type: 'string' },
                  psychologyTrigger: { type: 'string' },
                },
                required: ['angleName', 'visualHook', 'spokenHook', 'onScreenText', 'psychologyTrigger'],
              },
            },
            beatSheet: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  timecode: { type: 'string' },
                  section: {
                    type: 'string',
                    enum: ['Hook', 'Context', 'Pivot', 'Value', 'Payoff', 'CTA'],
                  },
                  audioCue: { type: 'string' },
                  visualAction: { type: 'string' },
                  onScreenText: { type: 'string' },
                  spokenScript: { type: 'string' },
                  retentionNote: { type: 'string' },
                },
                required: [
                  'timecode',
                  'section',
                  'audioCue',
                  'visualAction',
                  'onScreenText',
                  'spokenScript',
                  'retentionNote',
                ],
              },
            },
            teleprompterText: { type: 'string' },
            captionText: { type: 'string' },
            hashtags: {
              type: 'array',
              items: { type: 'string' },
            },
            pinnedCommentPrompt: { type: 'string' },
            productionChecklist: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'title',
            'estimatedWpm',
            'osintRationale',
            'hookOptions',
            'beatSheet',
            'teleprompterText',
            'captionText',
            'hashtags',
            'pinnedCommentPrompt',
            'productionChecklist',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({
      ...existingScript,
      ...parsed,
      id: existingScript.id,
      createdAt: existingScript.createdAt,
    });
  } catch (err) {
    handleApiError(res, err, 'Failed to refine video script.');
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PulseScope server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
