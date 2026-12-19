import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let client = null;
const getClient = () => (client ??= new GoogleGenAI({ apiKey: env.geminiApiKey }));

// Tests replace the real call with a fake one, so they never spend money or need the network.
let generate = async ({ system, prompt, model }) => {
  const res = await getClient().models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: system,
      responseMimeType: 'application/json', // ask for JSON only
      // Grading needs little "thinking"; the default level made each answer take about a minute.
      // "lite" models do not think much anyway, so they get no setting.
      ...(model.includes('lite') ? {} : { thinkingConfig: { thinkingLevel: env.geminiThinking } }),
      // no maxOutputTokens: Georgian needs many tokens, and a cut-off reply is broken JSON
    },
  });
  return res.text ?? '';
};
export const __setGenerate = fn => { generate = fn; };

// Sends one grading request and returns the checked result.
// Tries the main model first; if Google says it is overloaded (or the answer is broken),
// tries the backup models in order. The API key is used only here, on the server.
export async function askGemini(system, prompt, parse) {
  if (!env.geminiApiKey && process.env.NODE_ENV !== 'test') {
    throw new ApiError(503, 'AI შეფასება დროებით მიუწვდომელია.');
  }
  const models = [env.geminiModel, ...env.geminiFallbacks];
  for (const model of models) {
    try {
      const result = parse(await generate({ system, prompt, model }));
      if (result) return result;
      console.error(`Gemini ${model}: unexpected output`);
    } catch (e) {
      console.error(`Gemini ${model} failed:`, e?.message?.slice(0, 300));
    }
  }
  throw new ApiError(503, 'AI შეფასება დროებით მიუწვდომელია.');
}
