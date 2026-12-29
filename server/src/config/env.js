// Reads settings from environment variables (.env locally, the host's settings in production).
// Secrets never live in the code: only their names do.
import 'dotenv/config';

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

const isTest = process.env.NODE_ENV === 'test';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  // tests start their own in-memory database, so the URI is not needed there
  mongoUri: isTest ? process.env.MONGODB_URI || '' : required('MONGODB_URI'),
  jwtSecret: isTest ? process.env.JWT_SECRET || 'test-secret' : required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // comma-separated list of front-end addresses allowed to call the API
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',').map(s => s.trim()).filter(Boolean),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  // backup models, used when the main one is overloaded (comma-separated)
  geminiFallbacks: (process.env.GEMINI_FALLBACK_MODELS ?? 'gemini-3.5-flash-lite,gemini-3.6-flash')
    .split(',').map(s => s.trim()).filter(Boolean),
  // the longest one grading may take in total (ms); the site itself gives up after 40 s
  geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 35000,
  geminiThinking: (process.env.GEMINI_THINKING || 'LOW').toUpperCase(), // MINIMAL | LOW | MEDIUM | HIGH
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
};
