import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let client = null;
const getClient = () => (client ??= new GoogleGenAI({ apiKey: env.geminiApiKey }));

// Tests replace the real call with a fake one, so they never spend money or need the network.
let generate = async ({ system, prompt, model, signal }) => {
  const res = await getClient().models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: system,
      abortSignal: signal, // lets us give up on a request that hangs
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

// Rejects if the model has not answered in time, so a hanging request can not block the user.
function withTimeout(run, ms) {
  const ctrl = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => { ctrl.abort(); reject(new Error(`timeout after ${ms} ms`)); }, ms);
  });
  return Promise.race([run(ctrl.signal), timeout]).finally(() => clearTimeout(timer));
}

// Sends one grading request and returns the checked result.
// Tries the main model first; if Google says it is overloaded, it does not answer in time,
// or the answer is broken,
// tries the backup models in order. The API key is used only here, on the server.
export async function askGemini(system, prompt, parse) {
  if (!env.geminiApiKey && process.env.NODE_ENV !== 'test') {
    throw new ApiError(503, 'AI შეფასება დროებით მიუწვდომელია.');
  }
  const models = [env.geminiModel, ...env.geminiFallbacks];
  const deadline = Date.now() + env.geminiTimeoutMs;
  for (const model of models) {
    const left = deadline - Date.now();
    if (left < 1000) break; // no time left for another model
    // a backup only runs if the main model failed fast (e.g. "overloaded"), not after a long hang
    try {
      const result = parse(await withTimeout(signal => generate({ system, prompt, model, signal }), left));
      if (result) return result;
      console.error(`Gemini ${model}: unexpected output`);
    } catch (e) {
      console.error(`Gemini ${model} failed:`, e?.message?.slice(0, 300));
    }
  }
  throw new ApiError(503, 'AI შეფასება დროებით მიუწვდომელია.');
}
