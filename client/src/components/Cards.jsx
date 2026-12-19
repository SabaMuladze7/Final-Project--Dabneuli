// Small building blocks used on several pages.
import { Link } from 'react-router-dom';
import { Icon } from './Icon.jsx';
import { Avatar } from './Avatar.jsx';
import { prof, mentor } from '../lib/sim.js';
import { useAppState } from '../context/AppStateContext.jsx';
import { useUI } from '../context/UIContext.jsx';

export function MentorCard({ m }) {
  const p = prof(m.p);
  return (
    <article className="card mc">
      <Avatar m={m} />
      <div>
        <h3 style={{ margin: '6px 0 2px' }}>{m.n}</h3>
        <span className={`chip ${p.c}`} style={{ fontSize: 13 }}><Icon name={p.i} style={{ width: 16, height: 16 }} /> {m.r}</span>
      </div>
      <p className="mut" style={{ margin: '6px 0 0', fontSize: 15 }}>{m.b}</p>
      <div className="tags">{m.tags.map(t => <span key={t} className="chip">{t}</span>)}</div>
      <Link className="btn sm" to={`/mentors/${m.id}`}>პროფილის ნახვა <Icon name="arrow" /></Link>
    </article>
  );
}

// One lecture in the schedule, with a register / registered toggle (demo, kept in the browser).
export function LectureRow({ l }) {
  const { state, update } = useAppState();
  const { toast } = useUI();
  const m = mentor(l.m), on = state.reg.includes(l.id);
  const toggle = () => {
    update(s => ({ ...s, reg: on ? s.reg.filter(x => x !== l.id) : [...s.reg, l.id] }));
    toast(on ? 'რეგისტრაცია გაუქმდა' : 'დარეგისტრირდი ლექციაზე (დემო)');
  };
  return (
    <div className="lect">
      <div className="dt">{l.d}<small>{l.mo} · {l.tm}</small></div>
      <div className="grow"><strong>{l.t}</strong><div className="mut" style={{ fontSize: 14 }}>{m.n} · {m.r}</div></div>
      <button className={`btn sm ${on ? '' : 'y'}`} onClick={toggle} aria-pressed={on}>
        {on ? <><Icon name="check" /> დარეგისტრირებული</> : 'რეგისტრაცია'}
      </button>
    </div>
  );
}
