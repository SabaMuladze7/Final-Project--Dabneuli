// Mentors list with filter, lecture schedule and the anonymous-question form.
import { useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { MentorCard, LectureRow } from '../components/Cards.jsx';
import { useAppState } from '../context/AppStateContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { PROFESSIONS } from '../data/professions.js';
import { MENTORS } from '../data/mentors.js';
import { LECTURES } from '../data/lectures.js';
import { mentor } from '../lib/sim.js';

const LIGHT = { background: '#fff', color: '#282828', borderColor: '#282828' };

// Anonymous question to a mentor (demo: shows a confirmation only, nothing is sent).
export function AskForm({ to, compact = false }) {
  const { toast } = useUI();
  const [who, setWho] = useState(to || MENTORS[0].id);
  const [q, setQ] = useState('');
  const submit = e => {
    e.preventDefault();
    if (!q.trim()) { toast('ჯერ კითხვა დაწერე'); e.target.querySelector('textarea')?.focus(); return; }
    setQ('');
    toast(`კითხვა ანონიმურად გაეგზავნა: ${mentor(who).n} (დემო)`);
  };

  if (compact) {
    return (
      <form onSubmit={submit} className="row" style={{ alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 300px' }}>
          <label className="lb" htmlFor="askQ">შენი კითხვა</label>
          <textarea id="askQ" rows="2" placeholder="რისი კითხვა გინდა?" style={LIGHT} value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <button className="btn pri">გაგზავნა <Icon name="send" /></button>
      </form>
    );
  }
  return (
    <form onSubmit={submit}>
      <label className="lb" htmlFor="askTo">ვის ეკითხები?</label>
      <select id="askTo" value={who} onChange={e => setWho(e.target.value)}
        style={{ width: '100%', font: 'inherit', fontSize: 16, padding: 12, border: '2px solid #282828', borderRadius: 14, marginBottom: 12, background: '#fff', color: '#282828' }}>
        {MENTORS.map(m => <option key={m.id} value={m.id}>{m.n} — {m.r}</option>)}
      </select>
      <label className="lb" htmlFor="askQ">შენი კითხვა</label>
      <textarea id="askQ" rows="4" placeholder="მაგ.: რა უნდა ვისწავლო ახლა, სკოლაში?" style={LIGHT} value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn pri" style={{ marginTop: 14 }}><Icon name="lock" /> ანონიმურად გაგზავნა</button>
    </form>
  );
}

export default function Mentors() {
  const { state, update } = useAppState();
  const f = state.filter;
  const list = MENTORS.filter(m => f === 'all' || m.p === f);

  return (
    <div className="wrap page">
      <div className="ph"><div>
        <h1>პროფესიონალი მენტორები</h1>
        <p className="mut">გაიცანი სპეციალისტები, დაუსვი ანონიმური კითხვა და დარეგისტრირდი ჯგუფურ ონლაინ ლექციაზე.</p>
      </div></div>
      <div className="filters" role="group" aria-label="ფილტრი">
        {[['all', 'ყველა'], ...PROFESSIONS.map(p => [p.id, p.n])].map(([k, l]) => (
          <button key={k} onClick={() => update(s => ({ ...s, filter: k }))} aria-pressed={f === k}>{l}</button>
        ))}
      </div>
      <div className="mgrid">{list.map(m => <MentorCard key={m.id} m={m} />)}</div>
      <div className="bento" style={{ marginTop: 36 }}>
        <section className="card s7">
          <h2 style={{ fontSize: 28 }}><Icon name="cal" style={{ width: 28, height: 28, verticalAlign: -4 }} /> ლექციების განრიგი</h2>
          <div className="list">{LECTURES.map(l => <LectureRow key={l.id} l={l} />)}</div>
        </section>
        <section className="card pink s5">
          <h2 style={{ fontSize: 28 }}>ანონიმური კითხვა</h2>
          <p style={{ fontSize: 15 }}>შენი სახელი მენტორს არ გამოუჩნდება. პასუხს ლექციის ბოლოს ან შენს სივრცეში ნახავ.</p>
          <AskForm />
        </section>
      </div>
    </div>
  );
}
