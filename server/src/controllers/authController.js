import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

const send = (res, status, user) => res.status(status).json({ token: signToken(user), user: user.toPublic() });

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) throw ApiError.conflict('ეს ელფოსტა უკვე რეგისტრირებულია.');
  const user = await User.create({ name, email, password }); // hashed in the model's pre-save hook
  send(res, 201, user);
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  // same message for "no such user" and "wrong password", so nobody can probe which emails exist
  if (!user || !(await user.checkPassword(password))) {
    throw ApiError.unauthorized('ელფოსტა ან პაროლი არასწორია.');
  }
  send(res, 200, user);
}

// POST /api/auth/google — the browser gets an ID token from Google; we check it here, on the server.
let googleClient;
export async function google(req, res) {
  if (!env.googleClientId) throw new ApiError(503, 'Google-ით შესვლა ჯერ არ არის ჩართული.');
  googleClient ??= new OAuth2Client(env.googleClientId);

  let p;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience: env.googleClientId });
    p = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Google-ით შესვლა ვერ დადასტურდა.');
  }
  if (!p?.email || !p.email_verified) throw ApiError.unauthorized('Google-ის ელფოსტა დადასტურებული არ არის.');

  // Find the user by Google id, or by email (links an existing email/password account), or create one.
  let user = await User.findOne({ $or: [{ googleId: p.sub }, { email: p.email.toLowerCase() }] });
  if (!user) {
    user = await User.create({ name: p.name || p.email.split('@')[0], email: p.email, googleId: p.sub, picture: p.picture || '' });
  } else {
    let changed = false;
    if (!user.googleId) { user.googleId = p.sub; changed = true; }
    if (p.picture && user.picture !== p.picture) { user.picture = p.picture; changed = true; }
    if (changed) await user.save();
  }
  send(res, 200, user);
}

// GET /api/auth/me — who am I? (used when the page reloads and a token is already saved)
export async function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
