// Lecture room (logged-in students only). Questions to the mentor are saved in MongoDB:
// create, read, update and delete your own, and support (vote for) others'.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { Loading, ErrorBox, Empty, FieldError } from '../components/StateViews.jsx';
import { useAppState } from '../context/AppStateContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { questionsApi } from '../api/endpoints.js';
import { errorInfo } from '../api/client.js';
import { LECTURES } from '../data/lectures.js';
import { mentor } from '../lib/sim.js';

const S18 = { width: 18, height: 18 };
const byVotes = (a, b) => b.votes - a.votes || new Date(a.createdAt) - new Date(b.createdAt);
const checkText = t => (t.length < 3 ? 'კითხვა მინიმუმ 3 სიმბოლო უნდა იყოს.' : t.length > 300 ? 'კითხვა მაქსიმუმ 300 სიმბოლოა.' : '');

const Stage = () => (
  <svg viewBox="0 0 640 360" aria-label="ვიდეოს ადგილი">
    <rect width="640" height="360" fill="#2f2d2a" />
    <rect x="40" y="40" width="340" height="230" rx="12" fill="#FFF9EF" />
    <path d="M90 230 L 90 150 L 150 105 L 210 150 L 210 230 Z" fill="none" stroke="#282828" strokeWidth="5" strokeLinejoin="round" />
    <rect x="132" y="185" width="36" height="45" fill="#F4B942" stroke="#282828" strokeWidth="4" />
    <path d="M250 230 h100 M250 200 h80 M250 170 h100 M250 140 h60" stroke="#282828" strokeWidth="6" strokeLinecap="round" />
    <g transform="translate(440 70)">
      <circle cx="80" cy="80" r="80" fill="#F4B942" />
      <circle cx="80" cy="70" r="34" fill="#d9a07a" stroke="#282828" strokeWidth="4" />
      <g fill="#1f1f1f"><circle cx="58" cy="45" r="14" /><circle cx="76" cy="38" r="14" /><circle cx="96" cy="40" r="14" /><circle cx="108" cy="52" r="12" /></g>
      <path d="M20 160c6-36 30-50 60-50s54 14 60 50z" fill="#B8E5CF" stroke="#282828" strokeWidth="4" />
    </g>
    <rect x="40" y="300" width="560" height="10" rx="5" fill="#5a5650" />
    <rect x="40" y="300" width="230" height="10" rx="5" fill="#F4B942" />
  </svg>
);

// One question row: vote button, text, and edit/delete for my own questions.
function QuestionRow({ q, onVote, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(q.text);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async e => {
    e.preventDefault();
    const t = text.trim(), problem = checkText(t);
    if (problem) { setErr(problem); return; }
    setBusy(true);
    const ok = await onSave(q, t);
    setBusy(false);
    if (ok) { setEditing(false); setErr(''); }
  };

  return (
    <div className="qrow">
      <button className="vote" onClick={() => onVote(q)} aria-pressed={q.voted} aria-label="მხარდაჭერა"><Icon name="up" style={S18} />{q.votes}</button>
      {editing ? (
        <form onSubmit={save} style={{ flex: 1 }}>
          <div className="send">
            <input type="text" value={text} onChange={e => { setText(e.target.value); setErr(''); }} maxLength={300} aria-label="კითხვის რედაქტირება" autoFocus disabled={busy} />
            <button className="btn sm pri" disabled={busy} aria-label="შენახვა"><Icon name="check" /></button>
            <button type="button" className="btn sm" onClick={() => { setEditing(false); setText(q.text); setErr(''); }} aria-label="გაუქმება"><Icon name="x" /></button>
          </div>
          <div style={{ marginTop: 14 }}><FieldError text={err} /></div>
        </form>
      ) : (
        <div style={{ flex: 1 }}>
          <span>{q.text}</span>
          {q.mine && (
            <div className="row" style={{ gap: 6, marginTop: 6 }}>
              <span className="mut" style={{ fontSize: 13 }}>შენი კითხვა</span>
              <button className="btn sm" onClick={() => setEditing(true)} aria-label="რედაქტირება" title="რედაქტირება" style={{ padding: 0, width: 40, minHeight: 36 }}>
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg>
              </button>
              <button className="btn sm" onClick={() => onDelete(q)} aria-label="წაშლა" title="წაშლა" style={{ padding: 0, width: 40, minHeight: 36 }}>
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Questions({ lectureId }) {
  const { toast, openModal, closeModal } = useUI();
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | error | ready
  const [loadError, setLoadError] = useState('');
  const [draft, setDraft] = useState('');
  const [draftErr, setDraftErr] = useState('');
  const [sending, setSending] = useState(false);

  // READ
  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setQuestions((await questionsApi.list(lectureId)).sort(byVotes));
      setStatus('ready');
    } catch (e) {
      setLoadError(errorInfo(e).message);
      setStatus('error');
    }
  }, [lectureId]);
  useEffect(() => { load(); }, [load]);

  const replace = q => setQuestions(qs => qs.map(x => (x.id === q.id ? q : x)));

  // CREATE
  const ask = async e => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    const problem = checkText(t);
    if (problem) { setDraftErr(problem); return; }
    setSending(true);
    try {
      const q = await questionsApi.create(lectureId, t);
      setQuestions(qs => [...qs, q]);
      setDraft('');
      toast('კითხვა დაემატა');
    } catch (err) {
      const info = errorInfo(err);
      setDraftErr(info.fields.text || info.message);
    } finally {
      setSending(false);
    }
  };

  // UPDATE
  const save = async (q, text) => {
    try {
      replace(await questionsApi.update(q.id, text));
      toast('კითხვა განახლდა');
      return true;
    } catch (err) {
      toast(errorInfo(err).message);
      return false;
    }
  };

  // DELETE (after confirming in a window)
  const remove = q => openModal(
    <>
      <h3>კითხვის წაშლა</h3>
      <p className="mut" style={{ fontSize: 15 }}>„{q.text}“ — წაიშლება სამუდამოდ.</p>
      <div className="row">
        <button className="btn pri" onClick={async () => {
          closeModal();
          try {
            await questionsApi.remove(q.id);
            setQuestions(qs => qs.filter(x => x.id !== q.id));
            toast('კითხვა წაიშალა');
          } catch (err) { toast(errorInfo(err).message); }
        }}>წაშლა</button>
        <button className="btn" onClick={closeModal}>გაუქმება</button>
      </div>
    </>,
  );

  // Vote: shown at once, undone if the server says no.
  const vote = async q => {
    replace({ ...q, voted: !q.voted, votes: q.votes + (q.voted ? -1 : 1) });
    try { replace(await questionsApi.vote(q.id)); }
    catch (err) { replace(q); toast(errorInfo(err).message); }
  };

  return (
    <div className="card">
      <h3><Icon name="up" /> კითხვები მენტორს</h3>
      <p className="mut" style={{ fontSize: 15 }}>მხარი დაუჭირე კითხვებს, რომლებზეც პასუხი გინდა. ყველაზე პოპულარულს მენტორი ლექციის ბოლოს უპასუხებს.</p>
      {status === 'loading' && <Loading text="კითხვები იტვირთება…" />}
      {status === 'error' && <ErrorBox text={loadError} onRetry={load} />}
      {status === 'ready' && questions.length === 0 && <Empty text="ჯერ კითხვები არ არის. დასვი პირველი!" />}
      {status === 'ready' && questions.map(q => <QuestionRow key={q.id} q={q} onVote={vote} onSave={save} onDelete={remove} />)}
      <form onSubmit={ask} className="send" style={{ marginTop: 14 }}>
        <input type="text" placeholder="დასვი ანონიმური კითხვა…" aria-label="ახალი კითხვა" maxLength={300}
          value={draft} onChange={e => { setDraft(e.target.value); setDraftErr(''); }} disabled={sending || status !== 'ready'} />
        <button className="btn sm pri" aria-label="გაგზავნა" disabled={sending || status !== 'ready'}><Icon name="send" /></button>
      </form>
      {draftErr && <div style={{ marginTop: 18 }}><FieldError text={draftErr} /></div>}
    </div>
  );
}

// The chat is a demo: messages live in the browser and an automatic "assistant" replies.
function Chat() {
  const { state, update } = useAppState();
  const [text, setText] = useState('');
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [state.chat]);

  const send = e => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    update(s => ({ ...s, chat: [...s.chat, { u: 'შენ (ანონიმურად)', t, me: 1 }] }));
    setText('');
    setTimeout(() => update(s => ({ ...s, chat: [...s.chat, { u: 'ასისტენტი', as: 1, t: 'მადლობა! თუ ეს კითხვაა მენტორისთვის, დაამატე ის „კითხვების“ ველშიც.' }] })), 900);
  };

  return (
    <section className="card s4" style={{ alignSelf: 'start' }}>
      <h3><Icon name="chat" /> ჩატი</h3>
      <div className="chat" ref={box}>
        {state.chat.map((c, i) => <div key={i} className={`msg ${c.as ? 'as' : c.me ? 'me' : ''}`}><b>{c.u}</b>{c.t}</div>)}
      </div>
      <form onSubmit={send} className="send">
        <input type="text" placeholder="დაწერე შეტყობინება…" aria-label="შეტყობინება" value={text} onChange={e => setText(e.target.value)} />
        <button className="btn sm pri" aria-label="გაგზავნა"><Icon name="send" /></button>
      </form>
      <p className="note" style={{ margin: '10px 0 0' }}>ჩატს ასისტენტი ადევნებს თვალს. სახელის ნაცვლად ჩანს მხოლოდ ანონიმური ნომერი.</p>
    </section>
  );
}

export default function Lecture() {
  const l = LECTURES[0], m = mentor(l.m);
  return (
    <div className="wrap page">
      <div className="ph">
        <div>
          <span className="chip"><Icon name="video" style={{ width: 16, height: 16 }} /> ლექციის ოთახი</span>
          <h1 style={{ marginTop: 10 }}>{l.t}</h1>
          <p className="mut">{m.n} · {m.r}</p>
        </div>
        <Link to={`/mentors/${m.id}`} className="btn">მენტორის პროფილი</Link>
      </div>
      <div className="bento">
        <section className="s8" style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <div className="stage"><span className="live">ეთერში · დემო</span><Stage /></div>
          <Questions lectureId={l.id} />
        </section>
        <Chat />
      </div>
    </div>
  );
}
