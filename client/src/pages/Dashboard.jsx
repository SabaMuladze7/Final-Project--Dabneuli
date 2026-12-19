// "My space": progress, skills map, recommendations, quick start, next lecture, mentors.
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { Ring, Radar, Meter } from '../components/Charts.jsx';
import { MentorCard } from '../components/Cards.jsx';
import { Empty } from '../components/StateViews.jsx';
import { useAppState } from '../context/AppStateContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useStartProfession } from '../lib/useStartProfession.js';
import { PROFESSIONS } from '../data/professions.js';
import { MENTORS } from '../data/mentors.js';
import { LECTURES } from '../data/lectures.js';
import { prof, mentor, ranked, sortedSkills, meterClass } from '../lib/sim.js';

export function EmptySkills() {
  return (
    <>
      <p className="mut" style={{ fontSize: 15 }}>უნარების რუკა პირველი სიმულაციის შემდეგ გამოჩნდება.</p>
      <Link to="/simulator" className="btn sm pri"><Icon name="sim" /> სიმულაციის დაწყება</Link>
    </>
  );
}

export default function Dashboard() {
  const { state } = useAppState();
  const { user } = useAuth();
  const start = useStartProfession();
  const n = Object.keys(state.done).length;
  const rk = ranked(state.skills, state.done), top = sortedSkills(state.skills);
  const recM = MENTORS.filter(m => m.p === rk[0].id).concat(MENTORS.filter(m => m.p === rk[1].id)).slice(0, 3);
  const next = LECTURES.find(l => state.reg.includes(l.id)) || LECTURES[0];
  const avg = n ? Math.round(Object.values(state.done).reduce((a, d) => a + d.s, 0) / n) : 0;
  const first = user?.name?.split(' ')[0];

  return (
    <div className="wrap page"><div className="bento">
      <section className="card yel welcome s8" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <span className="chip" style={{ alignSelf: 'flex-start' }}>10 კლასი · ჩემი სივრცე</span>
        <h1 style={{ margin: '14px 0 10px' }}>გამარჯობა{first ? `, ${first}` : ''}!</h1>
        <p style={{ fontSize: 18, maxWidth: '30em' }}>
          შენი აღმოჩენების გზა გრძელდება. {n < 3 ? `დარჩა ${3 - n} პროფესია, რომელიც ჯერ არ გამოგიცდია.` : 'სამივე პროფესია გამოცდილი გაქვს — შეადარე შედეგები!'}
        </p>
        <div className="row">
          <Link to="/simulator" className="btn pri"><Icon name="sim" /> სიმულატორზე გადასვლა</Link>
          <Link to="/skills" className="btn">უნარების პროფილი</Link>
        </div>
      </section>

      <section className="card s4">
        <h3>შენი პროგრესი</h3>
        <div className="ringbox">
          <Ring value={(n / 3) * 100} color="#B8E5CF" label={`${n}/3`} />
          <div><strong>გამოცდილი პროფესიები</strong><div className="mut" style={{ fontSize: 14 }}>თითოეული სიმულაცია ახლებურად ავსებს შენს რუკას</div></div>
        </div>
        <div className="kv">
          <span>საშუალო შედეგი</span><b>{n ? avg + '%' : '—'}</b>
          <span>ლექციებზე რეგისტრაცია</span><b>{state.reg.length}</b>
          <span>ძლიერი მხარე</span><b>{n ? top[0].n : '—'}</b>
        </div>
      </section>

      <section className="card s5">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0 }}>უნარების რუკა</h3>
          <Link to="/skills" className="btn sm">სრულად <Icon name="arrow" /></Link>
        </div>
        {n ? <>
          <Radar skills={state.skills} prev={state.prev} big={false} />
          <div className="row">{top.slice(0, 2).map(s => <span key={s.id} className="chip mint"><Icon name="star" style={{ width: 16, height: 16 }} /> {s.n}</span>)}</div>
        </> : <EmptySkills />}
      </section>

      <section className="card s7">
        <h3>შენთვის რეკომენდებული პროფესიები</h3>
        {!n && <Empty text="რეკომენდაციები გამოჩნდება, როცა პირველ სიმულაციას გაივლი." />}
        {!!n && <>
          <div className="list">
            {rk.map(p => (
              <div key={p.id} className="li">
                <span className={`badge ${p.c}`}><Icon name={p.i} /></span>
                <div className="grow">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <strong>{p.n}</strong>
                    <span className="mut" style={{ fontSize: 14 }}>{state.done[p.id] ? `გამოცდილი · ${state.done[p.id].s}%` : 'ჯერ არ გამოგიცდია'}</span>
                  </div>
                  <div className="row" style={{ flexWrap: 'nowrap', marginTop: 6 }}>
                    <Meter value={p.m} cls={meterClass(p.c)} />
                    <b style={{ minWidth: 44, textAlign: 'end' }}>{p.m}%</b>
                  </div>
                </div>
                <button className="btn sm" onClick={() => start(p.id)} aria-label={`${p.n} — სიმულაცია`}><Icon name="arrow" /></button>
              </div>
            ))}
          </div>
          <p className="note" style={{ margin: '12px 0 0' }}>შესაბამისობა გამოითვლება შენი უნარებიდან და გავლილი სიმულაციების ქულიდან.</p>
        </>}
      </section>

      <section className="card mint s4">
        <h3>სწრაფი სტარტი</h3>
        <p className="mut" style={{ fontSize: 15 }}>აირჩიე პროფესია და შეასრულე 10 დავალება.</p>
        <div className="qa">
          {PROFESSIONS.map(p => (
            <button key={p.id} onClick={() => start(p.id)}><Icon name={p.i} style={{ width: 28, height: 28 }} />{p.id === 'mkt' ? 'მარკეტინგი' : p.n}</button>
          ))}
        </div>
      </section>

      <section className="card pink s4">
        <h3>უახლოესი ლექცია</h3>
        <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <div className="dt">{next.d}<small>{next.mo} · {next.tm}</small></div>
          <div><strong>{next.t}</strong><div style={{ fontSize: 14 }}>{mentor(next.m).n}</div></div>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <Link to="/lecture" className="btn sm pri"><Icon name="video" /> ლექციის ოთახი</Link>
          <Link to="/mentors" className="btn sm">განრიგი</Link>
        </div>
      </section>

      <section className="card s4">
        <h3>ბოლო შედეგები</h3>
        <div className="list">
          {n ? Object.entries(state.done).map(([id, d]) => {
            const p = prof(id);
            return (
              <div key={id} className="li">
                <span className={`badge ${p.c}`}><Icon name={p.i} /></span>
                <div className="grow"><strong>{p.n}</strong><div className="mut" style={{ fontSize: 14 }}>{d.w}</div></div>
                <b>{d.s}%</b>
              </div>
            );
          }) : <p className="mut">ჯერ შედეგები არ გაქვს.</p>}
        </div>
      </section>

      <section className="card s12">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>მენტორები შენთვის</h3>
          <Link to="/mentors" className="btn sm">ყველა მენტორი <Icon name="arrow" /></Link>
        </div>
        <div className="mgrid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,270px),1fr))' }}>
          {recM.map(m => <MentorCard key={m.id} m={m} />)}
        </div>
      </section>
    </div></div>
  );
}
