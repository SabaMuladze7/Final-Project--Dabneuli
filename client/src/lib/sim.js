// Simulator and skills logic. Pure functions: they take data and return new data,
// so React state is never changed in place.
import { SKILLS } from '../data/skills.js';
import { PROFESSIONS } from '../data/professions.js';
import { OPEN_TASKS } from '../data/openTasks.js';
import { MENTORS } from '../data/mentors.js';

export const START_SKILLS = { crit: 50, crea: 50, emo: 50, logic: 50, comm: 50 };

export const prof = id => PROFESSIONS.find(p => p.id === id);
export const mentor = id => MENTORS.find(m => m.id === id);
export const skillName = id => SKILLS.find(s => s.id === id).n;
export const meterClass = c => (c === 'mint' ? 'm' : c === 'pink' ? 'p' : '');

// "l2c1" → [['logic', 2], ['crit', 1]]
const KEY = { c: 'crit', r: 'crea', e: 'emo', l: 'logic', m: 'comm' };
const KEYR = { crit: 'c', crea: 'r', emo: 'e', logic: 'l', comm: 'm' };
export const gains = s => [...String(s || '').matchAll(/([crelm])(\d)/g)].map(m => [KEY[m[1]], +m[2]]);
export const skillsToCode = skills => Object.entries(skills || {}).map(([k, v]) => KEYR[k] + v).join('');
export const scaleCode = (c, sc) => (sc >= 2 ? c : sc === 1 ? c.replace(/\d/g, '1') : '');

export const shuffle = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// A random scenario index, different from the last one when possible.
export const randomScenario = (id, not) => {
  const n = prof(id).sc.length;
  let k;
  do k = Math.floor(Math.random() * n); while (n > 1 && k === not);
  return k;
};

// 10 tasks: 5 multiple-choice (2 from the scenario + 3 general) and 5 open (scenario's + general),
// shuffled and interleaved: choice, open, choice, open…
export function buildTaskList(profId, scIndex) {
  const p = prof(profId), o = OPEN_TASKS[profId];
  const kS = new Set(p.sc[scIndex].k), oS = new Set(o.sc[scIndex]);
  const mc = shuffle([...shuffle(p.sc[scIndex].k).slice(0, 2), ...shuffle(p.sh).slice(0, 3)])
    .map(t => ({ t, ord: shuffle([0, 1, 2]), sc: kS.has(t) }));
  const op = shuffle([...o.sc[scIndex], ...shuffle(o.sh).slice(0, 3)])
    .map(t => ({ t, open: true, sc: oS.has(t) }));
  return mc.flatMap((m, i) => [m, op[i]]);
}

// The answer of task j as [text, quality 0-2, skill code, feedback].
export const answerOf = (sim, j) => (sim.list[j].open ? sim.ans[j] : sim.list[j].t.o[sim.ans[j]]);

// Used only when the AI grader cannot be reached: a rough keyword check.
export function localEval(t, txt) {
  const low = txt.toLowerCase(), len = txt.length;
  const hits = t.kw.filter(k => low.includes(k.toLowerCase())).length;
  const score = hits >= 2 && len >= 40 ? 2 : hits >= 1 || len >= 80 ? 1 : 0;
  const fb = score === 2
    ? 'კარგი, დასაბუთებული პასუხია: ითვალისწინებ იმას, რაც ამ სიტუაციაში ყველაზე მნიშვნელოვანია.'
    : score === 1
      ? 'სწორი მიმართულებით ფიქრობ, მაგრამ პასუხი უფრო კონკრეტული შეიძლება იყოს: დაწერე, რას გააკეთებდი ნაბიჯ-ნაბიჯ და რატომ.'
      : 'პასუხი ძალიან მოკლეა ან დავალებას ნაკლებად ეხება. სცადე, დაწერო, რას გააკეთებდი და რატომ.';
  return { score, code: scaleCode(t.g, score), fb, ai: false };
}

// End of a simulation: adds skill gains, stores the score, builds the result summary.
export function finishSimulation(state) {
  const s = state.sim, p = prof(s.p), gain = {}, good = [], imp = [];
  let q = 0, best = 0, part = 0;
  s.list.forEach((it, i) => {
    const o = answerOf(s, i);
    q += o[1];
    if (o[1] === 1) part++;
    if (o[1] === 2) { best++; good.push(o[3]); } else imp.push(o[3]);
    gains(o[2]).forEach(([k, v]) => { gain[k] = (gain[k] || 0) + v; });
  });
  const g = Object.entries(gain).map(([k, v]) => [k, Math.ceil(v / 2)]).sort((a, b) => b[1] - a[1]);
  const skills = { ...state.skills };
  g.forEach(([k, v]) => { skills[k] = Math.min(100, skills[k] + v); });
  const score = Math.round((q / (2 * s.list.length)) * 100);
  const res = {
    score, best, part, n: s.list.length, gain: g,
    good: shuffle([...new Set(good)]).slice(0, 3),
    imp: shuffle([...new Set(imp)]).slice(0, 3),
  };
  return {
    ...state,
    prev: { ...state.skills },
    skills,
    done: { ...state.done, [p.id]: { s: score, w: 'ახლახან' } },
    sim: { ...s, ph: 'result', res },
  };
}

// How well a profession fits: weighted skills, plus the simulation score if it was tried.
export function match(p, skills, done) {
  const fit = Object.entries(p.w).reduce((a, [k, w]) => a + skills[k] * w, 0), d = done[p.id];
  return Math.round(d ? fit * 0.7 + d.s * 0.3 : fit);
}
export const ranked = (skills, done) =>
  PROFESSIONS.map(p => ({ ...p, m: Math.min(98, match(p, skills, done)) })).sort((a, b) => b.m - a.m);
export const sortedSkills = skills =>
  SKILLS.map(s => ({ ...s, v: skills[s.id] })).sort((a, b) => b.v - a.v);
