// API tests: a real Express app against a temporary in-memory MongoDB, and a fake Gemini.
// Run with: npm test
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.GEMINI_TIMEOUT_MS = '200'; // short, so the "model hangs" test is quick

const { MongoMemoryServer } = await import('mongodb-memory-server');
const mongoose = (await import('mongoose')).default;
const request = (await import('supertest')).default;
const { createApp } = await import('../src/app.js');
const { seedIfEmpty } = await import('../src/seed/sampleQuestions.js');
const { __setGenerate } = await import('../src/services/gemini.js');

let mongo, app;
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await seedIfEmpty();
  app = createApp();
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

const ana = { name: 'ანა', email: 'ana@example.com', password: 'secret123' };
const beka = { name: 'ბექა', email: 'beka@example.com', password: 'secret456' };
const auth = t => ({ Authorization: `Bearer ${t}` });
let anaToken, bekaToken;

describe('basics', () => {
  test('health check', async () => {
    const r = await request(app).get('/api/health');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true });
  });
  test('root describes the API', async () => {
    const r = await request(app).get('/');
    assert.equal(r.status, 200);
    assert.equal(r.body.name, 'Dabneuli API');
  });
  test('unknown route → 404 JSON', async () => {
    const r = await request(app).get('/api/nope');
    assert.equal(r.status, 404);
    assert.ok(r.body.error);
  });
  test('broken JSON → 400', async () => {
    const r = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    assert.equal(r.status, 400);
  });
});

describe('auth', () => {
  test('register validates every field', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'a', email: 'nope', password: 'short' });
    assert.equal(r.status, 400);
    assert.ok(r.body.details.name && r.body.details.email && r.body.details.password);
  });
  test('register → 201 with token, password never returned', async () => {
    const r = await request(app).post('/api/auth/register').send(ana);
    assert.equal(r.status, 201);
    assert.ok(r.body.token);
    assert.equal(r.body.user.email, ana.email);
    assert.equal(r.body.user.password, undefined);
    anaToken = r.body.token;
    bekaToken = (await request(app).post('/api/auth/register').send(beka)).body.token;
  });
  test('password is stored as a bcrypt hash', async () => {
    const u = await mongoose.connection.collection('users').findOne({ email: ana.email });
    assert.match(u.password, /^\$2[aby]\$12\$/);
  });
  test('same email twice → 409', async () => {
    const r = await request(app).post('/api/auth/register').send({ ...ana, email: 'ANA@example.com' });
    assert.equal(r.status, 409);
  });
  test('wrong password → 401, right one → 200', async () => {
    assert.equal((await request(app).post('/api/auth/login').send({ ...ana, password: 'wrong999' })).status, 401);
    const r = await request(app).post('/api/auth/login').send({ email: ana.email, password: ana.password });
    assert.equal(r.status, 200);
    assert.ok(r.body.token);
  });
  test('/me needs a valid token', async () => {
    assert.equal((await request(app).get('/api/auth/me')).status, 401);
    assert.equal((await request(app).get('/api/auth/me').set(auth('garbage'))).status, 401);
    const r = await request(app).get('/api/auth/me').set(auth(anaToken));
    assert.equal(r.status, 200);
    assert.equal(r.body.user.name, ana.name);
  });
});

describe('questions (CRUD, protected)', () => {
  let qid;
  test('without a token → 401', async () => {
    assert.equal((await request(app).get('/api/questions?lecture=l1')).status, 401);
  });
  test('read: sample questions, most supported first', async () => {
    const r = await request(app).get('/api/questions?lecture=l1').set(auth(anaToken));
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.questions.map(q => q.votes), [14, 9, 5]);
    assert.ok(r.body.questions.every(q => !q.mine && !q.voted && !('author' in q)));
  });
  test('unknown lecture → 400', async () => {
    assert.equal((await request(app).get('/api/questions?lecture=x9').set(auth(anaToken))).status, 400);
  });
  test('create: validates text', async () => {
    const r = await request(app).post('/api/questions').set(auth(anaToken)).send({ lecture: 'l1', text: 'ა' });
    assert.equal(r.status, 400);
    assert.ok(r.body.details.text);
  });
  test('create → 201, mine, already supported by me', async () => {
    const r = await request(app).post('/api/questions').set(auth(anaToken)).send({ lecture: 'l1', text: '  როგორ დავიწყო?  ' });
    assert.equal(r.status, 201);
    assert.equal(r.body.question.text, 'როგორ დავიწყო?');
    assert.equal(r.body.question.votes, 1);
    assert.ok(r.body.question.mine && r.body.question.voted);
    qid = r.body.question.id;
  });
  test('others see it as not theirs', async () => {
    const r = await request(app).get('/api/questions?lecture=l1').set(auth(bekaToken));
    const q = r.body.questions.find(x => x.id === qid);
    assert.equal(q.mine, false);
  });
  test('update: only the author', async () => {
    assert.equal((await request(app).patch(`/api/questions/${qid}`).set(auth(bekaToken)).send({ text: 'შეცვლილი' })).status, 403);
    const r = await request(app).patch(`/api/questions/${qid}`).set(auth(anaToken)).send({ text: 'როგორ დავიწყო სწავლა?' });
    assert.equal(r.status, 200);
    assert.equal(r.body.question.text, 'როგორ დავიწყო სწავლა?');
  });
  test('vote toggles, one vote per user', async () => {
    let r = await request(app).post(`/api/questions/${qid}/vote`).set(auth(bekaToken));
    assert.equal(r.body.question.votes, 2);
    assert.equal(r.body.question.voted, true);
    r = await request(app).post(`/api/questions/${qid}/vote`).set(auth(bekaToken));
    assert.equal(r.body.question.votes, 1);
    assert.equal(r.body.question.voted, false);
  });
  test('bad or missing id → 400 / 404', async () => {
    assert.equal((await request(app).delete('/api/questions/123').set(auth(anaToken))).status, 400);
    assert.equal((await request(app).delete('/api/questions/507f1f77bcf86cd799439011').set(auth(anaToken))).status, 404);
  });
  test('delete: only the author, then it is gone', async () => {
    assert.equal((await request(app).delete(`/api/questions/${qid}`).set(auth(bekaToken))).status, 403);
    assert.equal((await request(app).delete(`/api/questions/${qid}`).set(auth(anaToken))).status, 204);
    const r = await request(app).get('/api/questions?lecture=l1').set(auth(anaToken));
    assert.ok(!r.body.questions.some(q => q.id === qid));
  });
});

describe('AI grading (Gemini mocked)', () => {
  const task = { profession: 'პროგრამისტი', context: 'სკოლის ჟურნალი', question: 'რას იზამ?', hint: 'ჯერ შეამოწმე' };
  test('open answer → score, skills, feedback', async () => {
    __setGenerate(async ({ system, prompt }) => {
      assert.match(system, /შემფასებელი/);
      assert.match(prompt, /ლოგებს ვნახავ/);
      return '{"score":2,"skills":{"logic":2,"crit":5,"x":1},"feedback":"კარგია."}';
    });
    const r = await request(app).post('/api/eval').send({ ...task, answer: 'ლოგებს ვნახავ' });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { score: 2, skills: { logic: 2, crit: 2 }, feedback: 'კარგია.' });
  });
  test('reason check → relevant + feedback', async () => {
    __setGenerate(async () => '{"relevant":false,"feedback":"ახსენი მიზეზი."}');
    const r = await request(app).post('/api/eval').send({ ...task, mode: 'why', choice: 'ა', answer: 'ხო' });
    assert.deepEqual(r.body, { relevant: false, feedback: 'ახსენი მიზეზი.' });
  });
  test('main model overloaded → backup model answers', async () => {
    const tried = [];
    __setGenerate(async ({ model }) => {
      tried.push(model);
      if (tried.length === 1) throw new Error('503 UNAVAILABLE: high demand');
      return '{"score":1,"skills":{},"feedback":"ნაწილობრივ."}';
    });
    const r = await request(app).post('/api/eval').send({ ...task, answer: 'რაღაც' });
    assert.equal(r.status, 200);
    assert.equal(tried.length, 2);
    assert.notEqual(tried[0], tried[1]);
  });
  test('main model hangs → gives up in time, backup model answers', async () => {
    const tried = [];
    __setGenerate(({ model, signal }) => {
      tried.push(model);
      if (tried.length === 1) return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));
      return Promise.resolve('{"score":2,"skills":{},"feedback":"კარგია."}');
    });
    const started = Date.now();
    const r = await request(app).post('/api/eval').send({ ...task, answer: 'რაღაც' });
    assert.equal(r.status, 200);
    assert.equal(r.body.score, 2);
    assert.equal(tried.length, 2);
    assert.ok(Date.now() - started < 2000);
  });
  test('every model fails → 503, no crash', async () => {
    __setGenerate(async () => 'not json');
    const r = await request(app).post('/api/eval').send({ ...task, answer: 'რაღაც' });
    assert.equal(r.status, 503);
  });
  test('empty answer → 400', async () => {
    assert.equal((await request(app).post('/api/eval').send({ ...task, answer: '   ' })).status, 400);
  });
});
