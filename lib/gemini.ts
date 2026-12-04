import { GoogleGenAI } from '@google/genai';
import { buildSystemInstruction } from './prompts';
import type { MessageRole } from '@/types/database';

const MODEL = 'gemini-2.5-flash';

export interface ChatTurn {
  /** `customer` maps to Gemini `user`, `agent` maps to `model`. */
  role: MessageRole;
  content: string;
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export interface GenerateReplyParams {
  /** The new incoming customer message. */
  message: string;
  /** Previous conversation turns (oldest first), max ~6. */
  history?: ChatTurn[];
  businessInfo?: string | null;
  toneNotes?: string | null;
}

/**
 * Generates the AI reply with Google Gemini (`gemini-2.5-flash`).
 * The system prompt (hardcoded Egyptian-Arabic persona + knowledge base)
 * is attached on every call.
 */
export async function generateAiReply(params: GenerateReplyParams): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  const ai = new GoogleGenAI({ apiKey });

  const contents = [
    ...(params.history ?? []).map((turn) => ({
      role: turn.role === 'customer' ? ('user' as const) : ('model' as const),
      parts: [{ text: turn.content }],
    })),
    { role: 'user' as const, parts: [{ text: params.message }] },
  ];

  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: buildSystemInstruction(params.businessInfo, params.toneNotes),
      temperature: 0.85,
      maxOutputTokens: 512,
      // Disable "thinking" so replies come back instantly — humans don't
      // ponder a chat message for 10 seconds.
      thinkingConfig: { thinkingBudget: 0 },
    } as Record<string, unknown>,
  });

  const text = extractText(response);
  if (!text) {
    throw new Error('Gemini returned an empty response');
  }
  return text;
}

/** Tolerant text extraction (works across @google/genai versions). */
function extractText(response: unknown): string {
  const res = response as {
    text?: string;
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  try {
    if (typeof res.text === 'string' && res.text.trim()) {
      return res.text.trim();
    }
  } catch {
    // `.text` getter can throw when there are no candidates — fall through.
  }

  const parts = res.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    return parts
      .map((p) => (typeof p?.text === 'string' ? p.text : ''))
      .join('')
      .trim();
  }

  return '';
}