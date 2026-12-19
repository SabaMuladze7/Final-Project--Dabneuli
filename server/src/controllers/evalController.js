import { askGemini } from '../services/gemini.js';
import { OPEN_SYSTEM, WHY_SYSTEM, parseOpen, parseWhy, openPrompt, whyPrompt } from '../services/prompts.js';

// POST /api/eval
//  mode "open" (default): grades a written answer → { score: 0-2, skills, feedback }
//  mode "why": checks the optional reason behind a multiple-choice pick → { relevant, feedback }
export async function evaluate(req, res) {
  const body = { ...req.body, answer: req.body.answer.trim() };
  const result = body.mode === 'why'
    ? await askGemini(WHY_SYSTEM, whyPrompt(body), parseWhy)
    : await askGemini(OPEN_SYSTEM, openPrompt(body), parseOpen);
  res.json(result);
}
