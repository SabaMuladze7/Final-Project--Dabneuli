// Calls the AI grader through our back end (never Gemini directly: the key stays on the server).
import { evalApi } from '../api/endpoints.js';
import { localEval, scaleCode, skillsToCode } from './sim.js';

// Feedback must be Georgian; anything in another script is treated as a broken answer.
const FOREIGN = /[Ѐ-ӿ぀-ヿ㐀-鿿가-힯]/;

// Open answer → { score, code, fb, ai }. Falls back to the offline keyword check if the AI fails.
export async function gradeOpen(p, context, t, answer) {
  try {
    const d = await evalApi.open({ profession: p.n, context, question: t.q, hint: t.h, answer });
    if ([0, 1, 2].includes(d.score) && d.feedback?.trim() && !FOREIGN.test(d.feedback)) {
      const code = d.score ? skillsToCode(d.skills) || scaleCode(t.g, d.score) : '';
      return { score: d.score, code, fb: d.feedback, ai: true };
    }
  } catch { /* fall through to the offline check */ }
  return localEval(t, answer);
}

// Optional reason behind a choice → { ok, fb }, or null if the AI could not be reached.
export async function gradeWhy(p, context, t, choice, best, why) {
  try {
    const d = await evalApi.why({
      profession: p.n, context, question: t.q, hint: 'საუკეთესო ვარიანტი: ' + best, choice, answer: why,
    });
    if (typeof d.relevant === 'boolean' && d.feedback?.trim() && !FOREIGN.test(d.feedback)) {
      return d.relevant
        ? { ok: true, fb: d.feedback.trim() }
        : { ok: false, fb: 'მოკლედ ახსენი, რატომ აირჩიე ეს ვარიანტი.' };
    }
  } catch { /* no feedback shown */ }
  return null;
}
