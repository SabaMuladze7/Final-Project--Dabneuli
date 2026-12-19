import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './seed/sampleQuestions.js';

try {
  await connectDB(env.mongoUri);
  const added = await seedIfEmpty();
  if (added) console.log(`Added ${added} sample lecture questions.`);
  createApp().listen(env.port, () => console.log(`API listening on port ${env.port}`));
} catch (err) {
  console.error('Server failed to start:', err.message);
  process.exit(1);
}
