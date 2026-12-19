// npm run seed — adds the sample lecture questions to an empty database.
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { seedIfEmpty } from './sampleQuestions.js';

await connectDB(env.mongoUri);
const n = await seedIfEmpty();
console.log(n ? `Added ${n} sample questions.` : 'Questions already exist; nothing added.');
await mongoose.disconnect();
