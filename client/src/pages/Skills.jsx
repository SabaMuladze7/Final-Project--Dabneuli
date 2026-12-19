// Skills profile: overview (radar), scores and progress, development tips.
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { Radar, Ring, Meter } from '../components/Charts.jsx';
import { useAppState } from '../context/AppStateContext.jsx';
import { useStartProfession } from '../lib/useStartProfession.js';
import { SKILLS } from '../data/skills.js';
import { prof, ranked, sortedSkills, skillName } from '../lib/sim.js';

const TABS = [['overview', 'მიმოხილვა'], ['scores', 'ქულები და პროგრესი'], ['grow', 'განვითარების რჩევები']];

function SkillList({ items }) {
  return items.map(s => (
    <div key={s.id} style={{ marginBottom: 12 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}><strong>{s.n}</strong><b>{s.v}</b></div>
      <div style={{ fontSize: 15 }}>{s.d}</div>
    </div>
  ));
}

function Overview({ state, setTab }) {
  const start = useStartProfession();
  const srt = sortedSkills(state.skills), str = srt.slice(0, 2), weak = srt.slice(-2).reverse();
  return (
    <div className="bento">
      <section className="card s7">
        <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>უნარების რადარი</h3></div>
        <Radar skills={state.skills} prev={state.prev} />
      </section>
      <section className="s5" style={{ display: 'grid', gap: 18 }}>
        <div className="card mint"><h3><Icon name="star" /> ძლიერი მხარეები</h3><SkillList items={str} /></div>
        <div className="card pink">
          <h3><Icon name="up" /> გასავითარებელი უნარები</h3><SkillList items={weak} />
          <button className="btn sm" onClick={() => setTab('grow')}>რჩევების ნახვა <Icon name="arrow" /></button>
        </div>
      </section>
      <section className="card s12">
        <h3>რეკომენდებული პროფესიები</h3>
        <div className="bento">
          {ranked(state.skills, state.done).map((p, i) => (
            <div key={p.id} className={`card ${i === 0 ? p.c : ''} s4`} style={{ boxShadow: 'none' }}>
              <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <span className="badge" style={{ margin: 0 }}><Icon name={p.i} /></span><b style={{ fontSize: 28 }}>{p.m}%</b>
              </div>
              <h3 style={{ margin: '12px 0 6px' }}>{p.n}</h3>
              <p className="mut" style={{ fontSize: 14 }}>ეყრდნობა: {p.sk.map(skillName).join(', ')}</p>
              <button className="btn sm" onClick={() => start(p.id)}>სიმულაცია <Icon name="arrow" /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Scores({ state }) {
  const avg = Math.round(SKILLS.reduce((a, s) => a + state.skills[s.id], 0) / 5);
  return (
    <div className="bento">
      <section className="card s8">
        {SKILLS.map(s => {
          const v = state.skills[s.id], d = state.prev ? v - state.prev[s.id] : 0;
          return (
            <div key={s.id} className="sk">
              <div className="top2">
                <div><strong>{s.n}</strong> {d > 0 && <span className="delta">+{d}</span>}<div className="mut" style={{ fontSize: 14 }}>{s.d}</div></div>
                <b className="v">{v}</b>
              </div>
              <Meter value={v} cls={v >= 75 ? 'm' : v < 65 ? 'p' : ''} />
            </div>
          );
        })}
      </section>
      <section className="s4" style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
        <div className="card yel">
          <h3>საერთო ინდექსი</h3>
          <div className="ringbox"><Ring value={avg} color="#282828" /><div style={{ fontSize: 15 }}>ხუთივე უნარის საშუალო მაჩვენებელი</div></div>
        </div>
        <div className="card">
          <h3>გავლილი სიმულაციები</h3>
          <div className="list">
            {Object.entries(state.done).map(([id, d]) => (
              <div key={id} className="row" style={{ justifyContent: 'space-between' }}><span>{prof(id).n}</span><b>{d.s}%</b></div>
            ))}
          </div>
          <Link to="/simulator" className="btn sm" style={{ marginTop: 14 }}>ახალი სიმულაცია</Link>
        </div>
      </section>
    </div>
  );
}

function Grow({ state }) {
  const srt = sortedSkills(state.skills), str = srt.slice(0, 2), weak = srt.slice(-2).reverse();
  return (
    <div className="bento">
      {[...weak, ...str].map((s, i) => (
        <section key={s.id} className={`card ${i < 2 ? 'yel' : ''} s6`}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>{s.n}</h3>
            <span className="chip">{i < 2 ? 'პრიორიტეტი' : 'შენარჩუნება'}</span>
          </div>
          <p className="mut" style={{ margin: '8px 0 12px', fontSize: 15 }}>{s.d}</p>
          <div className="list">{s.a.map(a => <div key={a} className="li"><Icon name="bulb" /><span>{a}</span></div>)}</div>
        </section>
      ))}
    </div>
  );
}

export default function Skills() {
  const { state, update } = useAppState();
  const t = state.tab;
  const setTab = tab => update(s => ({ ...s, tab }));
  const hasResults = Object.keys(state.done).length > 0;

  return (
    <div className="wrap page">
      <div className="ph">
        <div>
          <h1>უნარების პროფილი</h1>
          <p className="mut">შენი პროფილი ივსება ყოველი სიმულაციის შემდეგ. აქ ხედავ ძლიერ მხარეებს, ქულებს და განვითარების გზებს.</p>
        </div>
        <span className="chip pink"><Icon name="lock" style={{ width: 16, height: 16 }} /> ხედავ მხოლოდ შენ</span>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={t === k} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {!hasResults ? (
        <div className="bento">
          <section className="card s12">
            <h3>ჯერ შედეგები არ გაქვს</h3>
            <p className="mut" style={{ fontSize: 16, maxWidth: '36em' }}>გაიარე ერთი სიმულაცია და აქ ნახავ შენს ძლიერ მხარეებს, ქულებს, რეკომენდებულ პროფესიებსა და განვითარების რჩევებს.</p>
            <Link to="/simulator" className="btn pri"><Icon name="sim" /> სიმულაციის დაწყება</Link>
          </section>
        </div>
      ) : t === 'scores' ? <Scores state={state} /> : t === 'grow' ? <Grow state={state} /> : <Overview state={state} setTab={setTab} />}
    </div>
  );
}
