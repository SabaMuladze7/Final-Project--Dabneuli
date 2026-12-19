import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let client = null;
const getClient = () => (client ??= new GoogleGenAI({ apiKey: env.geminiApiKey }));

// Tests replace the real call with a fake one, so they never spend money or need the network.
let generate = async ({ system, prompt }) => {
  const res = await getClient().models.generateContent({
    model: env.geminiModel,
    contents: prompt,
    config: {
      systemInstruction: system,
      responseMimeType: 'application/json', // ask for JSON only
      // Grading needs little "thinking"; the model's default level made each answer take about a minute.
      thinkingConfig: { thinkingLevel: env.geminiThinking },
      // no maxOutputTokens: Georgian needs many tokens, and a cut-off reply is broken JSON
    },
  });
  return res.text ?? '';
};
export const __setGenerate = fn => { generate = fn; };

// Sends one grading request to Gemini and returns the checked result.
// The API key is used only here, on the server: the browser never sees it.
export async function askGemini(system, prompt, parse) {
  if (!env.geminiApiKey && process.env.NODE_ENV !== 'test') {
    throw new ApiError(503, 'AI შეფასება დროებით მიუწვდომელია.');
  }
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) { // one retry: models sometimes return broken JSON
    try {
      const result = parse(await generate({ system, prompt }));
      if (result) return result;
      lastError = new Error('unexpected AI output');
    } catch (e) {
      lastError = e;
      console.error(`Gemini attempt ${attempt} failed:`, e?.message?.slice(0, 300));
    }
  }
  console.error('Gemini failed:', lastError?.message?.slice(0, 300));
  throw new ApiError(503, 'AI შეფასება დროებით მიუწვდომელია.');
}
