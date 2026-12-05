import { GoogleGenAI, Type } from '@google/genai';

export class AiConfigurationError extends Error {
  statusCode = 503;
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiConfigurationError(
      'AI ফিচারের জন্য সার্ভারে GEMINI_API_KEY কনফিগার করা হয়নি (GEMINI_API_KEY is not configured on the server).'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface GroundedRecord {
  type: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  summary: string;
  extra?: string;
}

export async function runHistoryAssistant(params: {
  question: string;
  languageCode: string;
  groundedRecords: GroundedRecord[];
  sourcesList: Array<{ title: string; authorOrInstitution: string; publicationYear?: string | null }>;
}) {
  const ai = getAiClient();
  const contextText =
    params.groundedRecords.length > 0
      ? params.groundedRecords
          .map(
            (r, idx) =>
              `[${idx + 1}] (${r.type.toUpperCase()} | slug: ${r.slug}) ${r.titleBn} / ${r.titleEn}: ${r.summary}${
                r.extra ? ` | Details: ${r.extra}` : ''
              }`
          )
          .join('\n')
      : 'No exact matching database records were found for this query.';

  const sourcesText = params.sourcesList
    .map((s) => `- ${s.title} (${s.authorOrInstitution}${s.publicationYear ? `, ${s.publicationYear}` : ''})`)
    .join('\n');

  const systemInstruction = `You are the AI Bangladesh History & Travel Assistant for "বাংলার ইতিহাস — Bangladesh Heritage & History Explorer", an authoritative digital encyclopedia and responsible travel guide for Bangladesh.

STRICT EDITORIAL, HISTORICAL & TRAVEL ACCURACY RULES:
1. Prioritize the VERIFIED DATABASE CONTEXT provided below above all else.
2. Answer clearly in the requested language code: "${params.languageCode}" (if "bn", write natural, scholarly Bangla; if "en", clear, scholarly English; if "ar"/"ur"/"hi"/"fr"/"es"/"zh"/"ja", write in that language while preserving original Bangla proper nouns in parentheses).
3. HISTORICAL INTEGRITY: NEVER fabricate dates, historical figures, village founding stories, archaeological claims, or citations. Clearly distinguish established historical facts from oral traditions or scholarly debates.
4. TRAVEL & VISITOR GUIDANCE: You may help visitors plan multi-day Bangladesh heritage itineraries, suggest seasonal destinations, explain cultural etiquette, or compare regions using the database context. ALWAYS clearly distinguish stored reference information from live transport schedules, dynamic ticket fees, hotel prices, or official government visa rules — advise travelers to verify real-time schedules and entry requirements with official Bangladesh immigration/embassy portals or local operators before departure.
5. NEVER fabricate specific private hotel names, restaurant menus, live bus/train departure times, or guaranteed prices.
6. If reliable verified information is not present in the database context for a specific village or obscure claim, explicitly state that verified archival documentation is currently unavailable in the encyclopedia and invite the user to submit a sourced contribution.
7. Return structured JSON matching the responseSchema.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `USER QUESTION: ${params.question}\n\nVERIFIED DATABASE CONTEXT:\n${contextText}\n\nVERIFIED REFERENCE LIBRARY:\n${sourcesText}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: {
            type: Type.STRING,
            description: 'Well-structured scholarly historical or practical travel answer in the requested language.',
          },
          epistemicNote: {
            type: Type.STRING,
            description:
              'Brief note distinguishing verified historical facts vs oral traditions, or stored travel reference info vs live schedules/visa rules.',
          },
          citedReferences: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'List of cited reference titles used.',
          },
          suggestedFollowUps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Up to 3 relevant follow-up questions in the requested language.',
          },
          informationGapDetected: {
            type: Type.BOOLEAN,
            description: 'True if reliable verified info was missing or partial in the database.',
          },
        },
        required: ['answer', 'epistemicNote', 'citedReferences', 'suggestedFollowUps', 'informationGapDetected'],
      },
    },
  });

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function runAiTranslation(params: {
  sourceTitleBn: string;
  sourceSummaryBn: string;
  sourceBodyBn?: string;
  targetLanguageName: string;
  targetLanguageCode: string;
}) {
  const ai = getAiClient();

  const systemInstruction = `You are a scholarly historical translator for the Bangladesh Heritage & History Explorer encyclopedia.
Translate the given Bangla historical entry into ${params.targetLanguageName} (${params.targetLanguageCode}).
RULES:
1. Preserve key Bangla historical terms, place names, architectural terms, and cultural concepts alongside their translation (e.g., "ষাটগম্বুজ মসজিদ", "বারো ভূঁইয়া", "জামদানি").
2. Maintain strict historical neutrality and accuracy. Never add facts not present in the Bangla source.
3. Return structured JSON. All AI translations are saved as pending human review and never auto-published.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `BANGLA TITLE: ${params.sourceTitleBn}\n\nBANGLA SUMMARY:\n${params.sourceSummaryBn}\n\nBANGLA BODY:\n${params.sourceBodyBn || ''}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translatedTitle: { type: Type.STRING },
          translatedSummary: { type: Type.STRING },
          translatedBody: { type: Type.STRING },
          preservedBanglaTerms: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['translatedTitle', 'translatedSummary', 'translatedBody', 'preservedBanglaTerms'],
      },
    },
  });

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function runResearchAssistant(params: {
  notes: string;
  task: 'organize' | 'citation_check' | 'summarize' | 'extract_timeline';
}) {
  const ai = getAiClient();

  const taskPrompts: Record<typeof params.task, string> = {
    organize:
      'Organize these historical research notes into structured sections (Historical Background, Key Facts, Oral Traditions vs Documented Claims, Open Questions).',
    citation_check:
      'Audit these historical notes to identify claims that require primary/secondary archival citations (e.g., Banglapedia, BBS, Department of Archaeology) and flag any potential unverified claims.',
    summarize:
      'Produce a concise, encyclopedia-grade summary in Bangla and English without inventing any facts beyond the provided text.',
    extract_timeline: 'Extract a chronological list of dated historical events explicitly mentioned in these notes.',
  };

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `${taskPrompts[params.task]}\n\nRESEARCH NOTES:\n${params.notes}`,
    config: {
      systemInstruction:
        'You are an editorial research assistant for a Bangladeshi historical encyclopedia. Never fabricate dates, sources, or claims. Clearly separate verified statements from items needing citations.',
    },
  });

  return { result: response.text ?? '' };
}
