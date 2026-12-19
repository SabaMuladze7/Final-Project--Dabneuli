import { Question } from '../models/Question.js';

// The three sample questions the lecture room showed on the original site, with their vote counts.
export const SAMPLE_QUESTIONS = [
  { lecture: 'l1', text: 'რამდენი წელი სწავლობთ არქიტექტორად?', baseVotes: 14 },
  { lecture: 'l1', text: 'შეიძლება არქიტექტორი გახდე, თუ მათემატიკა ცოტა გიჭირს?', baseVotes: 9 },
  { lecture: 'l1', text: 'რა იყო თქვენი პირველი პროექტი?', baseVotes: 5 },
];

// Adds them only to an empty collection, so real questions are never touched.
export async function seedIfEmpty() {
  if (await Question.estimatedDocumentCount()) return 0;
  await Question.insertMany(SAMPLE_QUESTIONS);
  return SAMPLE_QUESTIONS.length;
}
