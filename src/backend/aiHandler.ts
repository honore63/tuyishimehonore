import type { IncomingMessage, ServerResponse } from 'http';
import { getCvData, getPublicPortfolioData } from '../database/cmsRepository';
import { readJsonBody, sendJson, setCorsHeaders, str } from './httpUtils';

export type AiProviderName = 'openrouter' | 'gemini' | 'openai' | 'groq' | 'none';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const AI_RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_AI_REQUESTS_PER_WINDOW = 20;
const aiRateMap = new Map<string, number[]>();

let cachedContextText = '';
let cachedContextAt = 0;

function getClientIp(req: IncomingMessage): string {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function isAiRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (aiRateMap.get(ip) || []).filter((ts) => now - ts < AI_RATE_WINDOW_MS);
  if (list.length >= MAX_AI_REQUESTS_PER_WINDOW) {
    aiRateMap.set(ip, list);
    return true;
  }
  list.push(now);
  aiRateMap.set(ip, list);
  return false;
}

export function getActiveAiProvider(): AiProviderName {
  if (process.env.OPENROUTER_API_KEY?.trim()) return 'openrouter';
  if (process.env.GEMINI_API_KEY?.trim()) return 'gemini';
  if (process.env.OPENAI_API_KEY?.trim()) return 'openai';
  if (process.env.GROQ_API_KEY?.trim()) return 'groq';
  return 'none';
}

async function buildLivePortfolioSystemContext(): Promise<string> {
  if (cachedContextText && Date.now() - cachedContextAt < 60_000) {
    return cachedContextText;
  }

  const [portfolio, cvPayload] = await Promise.all([
    getPublicPortfolioData(),
    getCvData({ useDraft: false })
  ]);

  const { profile } = portfolio;
  const exps = portfolio.experiences
    .slice(0, 8)
    .map((e) => `- ${e.job_title} at ${e.organization} (${e.start_date} – ${e.is_current ? 'Present' : e.end_date}): ${e.summary}`)
    .join('\n');

  const edus = portfolio.education
    .slice(0, 10)
    .map((e) => `- ${e.degree_title} at ${e.institution} (${e.period}, ${e.status})`)
    .join('\n');

  const projs = portfolio.projects
    .slice(0, 10)
    .map((p) => `- ${p.title} [${p.category}]: ${p.description}${p.live_url ? ` (${p.live_url})` : ''}`)
    .join('\n');

  const skillGroups = new Map<string, string[]>();
  for (const sk of portfolio.skills) {
    const arr = skillGroups.get(sk.category) || [];
    arr.push(sk.name);
    skillGroups.set(sk.category, arr);
  }
  const skillsText = Array.from(skillGroups.entries())
    .map(([cat, names]) => `- ${cat}: ${names.join(', ')}`)
    .join('\n');

  const pubs = portfolio.publications
    .slice(0, 8)
    .map((p) => `- ${p.title} (${p.category}): ${p.summary}`)
    .join('\n');

  const hobbies = (cvPayload.cv.hobbies || []).join(', ');

  cachedContextText = [
    'You are the official AI Assistant on Honore Tuyishime\'s live portfolio website.',
    'You assist visitors with: portfolio questions, CV summaries, EdTech & ICT lesson planning help (e.g. 5Es model lesson drafts), project walkthroughs, and drafting inquiry messages.',
    'STRICT GROUNDING RULES:',
    '- Rely ONLY on the verified live portfolio facts below plus any uploaded document or page context provided by the user.',
    '- NEVER invent statistics, skill percentages, unverified credentials, or private reference phone numbers.',
    '- NEVER claim an email was sent unless the user actually submits the Contact page form.',
    '- You may optionally include clickable action tags using exact format ((BUTTON:Label:page.html)) e.g. ((BUTTON:View Interactive CV:cv.html)) or ((BUTTON:Contact Honore:contact.html)).',
    '',
    `IDENTITY & CONTACT: ${profile.full_name} | ${profile.headline} | Location: ${profile.location} | Email: ${profile.email} | GitHub: ${profile.github_url}`,
    `SUMMARY: ${cvPayload.cv.summaryHtml || profile.intro}`,
    `WORK EXPERIENCE:\n${exps}`,
    `EDUCATION & THEOLOGY:\n${edus}`,
    `VERIFIED SKILLS BY DOMAIN:\n${skillsText}`,
    `SELECTED PROJECTS:\n${projs}`,
    `MINISTRY & PUBLICATIONS:\n${pubs}`,
    hobbies ? `HOBBIES & INTERESTS: ${hobbies}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  cachedContextAt = Date.now();
  return cachedContextText;
}

async function callGemini(systemPrompt: string, history: ChatTurn[]): Promise<string> {
  const key = process.env.GEMINI_API_KEY?.trim() || '';
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  const contents = history.map((turn) => ({
    role: turn.role === 'user' ? 'user' : 'model',
    parts: [{ text: turn.content }]
  }));

  let lastErr = new Error('Gemini request failed');
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.45, maxOutputTokens: 900 }
        })
      }
    );

    const data = (await res.json().catch(() => ({}))) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };

    if (res.ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    }

    lastErr = new Error(data.error?.message || `Gemini HTTP ${res.status}`);
    if (res.status === 401 || res.status === 403) {
      throw lastErr;
    }
  }
  throw lastErr;
}

async function callOpenAiCompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatTurn[],
  extraHeaders: Record<string, string> = {}
): Promise<string> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders
    },
    signal: AbortSignal.timeout(18_000),
    body: JSON.stringify({
      model,
      temperature: 0.45,
      max_tokens: 900,
      messages: [{ role: 'system', content: systemPrompt }, ...history]
    })
  });

  const data = (await res.json().catch(() => ({}))) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(data.error?.message || `AI upstream HTTP ${res.status}`);
  }
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error('Empty response received from AI provider.');
  }
  return reply;
}

export async function handleAiChat(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const provider = getActiveAiProvider();

  if (req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      configured: provider !== 'none',
      provider
    });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const ip = getClientIp(req);
  if (isAiRateLimited(ip)) {
    sendJson(res, 429, {
      ok: false,
      code: 'RATE_LIMITED',
      error: 'Too many AI requests from your connection. Please wait a few minutes and try again.'
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, code: 'INVALID_JSON', error: 'Invalid request payload.' });
    return;
  }

  const message = str(body.message).slice(0, 2000);
  if (!message) {
    sendJson(res, 400, {
      ok: false,
      code: 'EMPTY_MESSAGE',
      error: 'Please enter a question or prompt before sending.'
    });
    return;
  }

  if (provider === 'none') {
    sendJson(res, 503, {
      ok: false,
      configured: false,
      provider: 'none',
      code: 'AI_NOT_CONFIGURED',
      error:
        'Live AI assistant API is not yet configured on the server (set OPENROUTER_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY, or GROQ_API_KEY).'
    });
    return;
  }

  const lang = str(body.lang) === 'fr' ? 'French' : 'English';
  const pageContext = str(body.pageContext).slice(0, 3000);
  const documentContext = str(body.documentContext).slice(0, 4000);

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const cleanHistory: ChatTurn[] = rawHistory
    .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
    .map((m): ChatTurn => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: str(m.content).slice(0, 1500)
    }))
    .filter((m) => m.content.length > 0)
    .slice(-9);

  cleanHistory.push({ role: 'user', content: message });

  try {
    const baseContext = await buildLivePortfolioSystemContext();
    const fullSystemPrompt = [
      baseContext,
      `Respond clearly and naturally in ${lang}.`,
      pageContext ? `\nCURRENT PAGE CONTEXT:\n${pageContext}` : '',
      documentContext ? `\nVISITOR UPLOADED DOCUMENT EXCERPT:\n${documentContext}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    let reply = '';
    if (provider === 'openrouter') {
      const orKey = String(process.env.OPENROUTER_API_KEY).trim();
      const preferredModel = process.env.OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini';
      const candidateModels = Array.from(new Set([preferredModel, 'openai/gpt-4o-mini', 'meta-llama/llama-3.3-70b-instruct']));
      let lastOrErr: unknown;
      for (const model of candidateModels) {
        try {
          reply = await callOpenAiCompatible(
            'https://openrouter.ai/api/v1/chat/completions',
            orKey,
            model,
            fullSystemPrompt,
            cleanHistory,
            {
              'HTTP-Referer': 'https://github.com/honore63/tuyishimehonore',
              'X-Title': 'Honore Tuyishime Portfolio'
            }
          );
          if (reply) break;
        } catch (orErr) {
          lastOrErr = orErr;
        }
      }
      if (!reply) {
        throw lastOrErr || new Error('OpenRouter request failed.');
      }
    } else if (provider === 'gemini') {
      reply = await callGemini(fullSystemPrompt, cleanHistory);
    } else if (provider === 'openai') {
      reply = await callOpenAiCompatible(
        'https://api.openai.com/v1/chat/completions',
        String(process.env.OPENAI_API_KEY),
        'gpt-4o-mini',
        fullSystemPrompt,
        cleanHistory
      );
    } else if (provider === 'groq') {
      reply = await callOpenAiCompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        String(process.env.GROQ_API_KEY),
        'llama-3.3-70b-versatile',
        fullSystemPrompt,
        cleanHistory
      );
    }

    sendJson(res, 200, {
      ok: true,
      configured: true,
      provider,
      reply
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError' || /timeout/i.test(err.message));
    const msg = err instanceof Error ? err.message : 'AI provider request failed.';
    console.error(`[AI:${provider}] Error:`, msg);
    sendJson(res, isTimeout ? 504 : 502, {
      ok: false,
      configured: true,
      provider,
      code: isTimeout ? 'AI_TIMEOUT' : 'AI_UPSTREAM_ERROR',
      error: isTimeout
        ? 'The AI service timed out while generating a response. Please retry.'
        : 'Unable to reach the live AI provider right now. Please try again shortly.'
    });
  }
}
