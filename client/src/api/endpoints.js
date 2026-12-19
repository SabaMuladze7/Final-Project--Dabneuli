// Every call the front end makes to the back end, in one place.
import { api } from './client.js';

export const authApi = {
  register: data => api.post('/auth/register', data).then(r => r.data),
  login: data => api.post('/auth/login', data).then(r => r.data),
  google: credential => api.post('/auth/google', { credential }).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data.user),
};

export const questionsApi = {
  list: lecture => api.get('/questions', { params: { lecture } }).then(r => r.data.questions),
  create: (lecture, text) => api.post('/questions', { lecture, text }).then(r => r.data.question),
  update: (id, text) => api.patch(`/questions/${id}`, { text }).then(r => r.data.question),
  remove: id => api.delete(`/questions/${id}`),
  vote: id => api.post(`/questions/${id}/vote`).then(r => r.data.question),
};

export const evalApi = {
  // { score, skills, feedback }
  open: body => api.post('/eval', { ...body, mode: 'open' }, { timeout: 40000 }).then(r => r.data),
  // { relevant, feedback }
  why: body => api.post('/eval', { ...body, mode: 'why' }, { timeout: 40000 }).then(r => r.data),
};
