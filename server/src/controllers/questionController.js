import { Question } from '../models/Question.js';
import { ApiError } from '../utils/ApiError.js';

// Loads a question and checks that the logged-in user wrote it (only the author may change it).
async function findOwn(req) {
  const q = await Question.findById(req.params.id);
  if (!q) throw ApiError.notFound('კითხვა ვერ მოიძებნა.');
  if (String(q.author) !== String(req.user._id)) throw ApiError.forbidden('მხოლოდ საკუთარი კითხვის შეცვლა შეგიძლია.');
  return q;
}

// READ — GET /api/questions?lecture=l1 — most supported first, then oldest first
export async function list(req, res) {
  const qs = await Question.find({ lecture: req.query.lecture });
  const out = qs.map(q => q.toClient(req.user._id))
    .sort((a, b) => b.votes - a.votes || new Date(a.createdAt) - new Date(b.createdAt));
  res.json({ questions: out });
}

// CREATE — POST /api/questions — the author supports their own question, as on the original site
export async function create(req, res) {
  const q = await Question.create({
    lecture: req.body.lecture,
    text: req.body.text,
    author: req.user._id,
    votes: [req.user._id],
  });
  res.status(201).json({ question: q.toClient(req.user._id) });
}

// UPDATE — PATCH /api/questions/:id
export async function update(req, res) {
  const q = await findOwn(req);
  q.text = req.body.text;
  await q.save();
  res.json({ question: q.toClient(req.user._id) });
}

// DELETE — DELETE /api/questions/:id
export async function remove(req, res) {
  const q = await findOwn(req);
  await q.deleteOne();
  res.status(204).end();
}

// POST /api/questions/:id/vote — toggles my support. $addToSet/$pull keep one vote per user,
// even if two clicks arrive at the same time.
export async function toggleVote(req, res) {
  const uid = req.user._id;
  const q = await Question.findById(req.params.id);
  if (!q) throw ApiError.notFound('კითხვა ვერ მოიძებნა.');
  const voted = q.votes.some(v => String(v) === String(uid));
  const updated = await Question.findByIdAndUpdate(
    q._id,
    voted ? { $pull: { votes: uid } } : { $addToSet: { votes: uid } },
    { new: true },
  );
  res.json({ question: updated.toClient(uid) });
}
