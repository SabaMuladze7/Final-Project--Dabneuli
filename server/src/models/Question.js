import mongoose from 'mongoose';

// The lectures that exist on the site (see client/src/data/lectures.js).
export const LECTURE_IDS = ['l1', 'l2', 'l3'];

// A question a student asks the mentor in the lecture room. This is the app's main CRUD object.
const questionSchema = new mongoose.Schema(
  {
    lecture: { type: String, required: true, enum: LECTURE_IDS, index: true },
    text: { type: String, required: true, trim: true, minlength: 3, maxlength: 300 },
    // who asked it; other students never see this (questions are anonymous)
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    // users who supported ("up-voted") the question, one vote each
    votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // starting votes of the sample questions that come with the site
    baseVotes: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

// Shape sent to the client: no author id, only whether it is mine and whether I voted.
questionSchema.methods.toClient = function (userId) {
  const me = userId ? String(userId) : null;
  return {
    id: this._id,
    lecture: this.lecture,
    text: this.text,
    votes: this.baseVotes + this.votes.length,
    voted: !!me && this.votes.some(v => String(v) === me),
    mine: !!me && String(this.author) === me,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Question = mongoose.model('Question', questionSchema);
