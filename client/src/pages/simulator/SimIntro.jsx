import { Icon } from '../../components/Icon.jsx';
import { MentorCard } from '../../components/Cards.jsx';
import { useAppState } from '../../context/AppStateContext.jsx';
import { MENTORS } from '../../data/mentors.js';
import { prof, skillName, randomScenario, buildTaskList } from '../../lib/sim.js';

export default function SimIntro() {
  const { state, update } = useAppState();
  const s = state.sim, p = prof(s.p), sc = p.sc[s.sc];
  const setSim = patch => update(st => ({ ...st, sim: { ...st.sim, ...patch } }));

  const begin = () => {
    update(st => ({
      ...st,
      lastSc: { ...st.lastSc, [s.p]: s.sc },
      sim: { ...st.sim, ph: 'task', list: buildTaskList(s.p, s.sc), i: 0, ans: [], com: [], sel: null, conf: false, draft: '', busy: false, ev: null, wev: null },
    }));
    window.scrollTo(0, 0);
  };

  return (
    <div className="wrap page">
      <button className="back" onClick={() => update(st => ({ ...st, sim: { ph: 'select' } }))}><Icon name="back" /> ყველა პროფესია</button>
      <div className="bento">
        <section className={`card ${p.c} s7`}>
          <span className="badge"><Icon name={p.i} /></span>
          <h1 style={{ fontSize: 'clamp(30px,4vw,46px)' }}>{p.n}</h1>
          <p style={{ fontSize: 18 }}>{p.d}</p>
          <h3>რას აკეთებს ყოველდღე</h3>
          <ul style={{ paddingInlineStart: 20, margin: '0 0 16px' }}>{p.day.map(d => <li key={d}>{d}</li>)}</ul>
          <div className="row">{p.sk.map(k => <span key={k} className="chip">{skillName(k)}</span>)}</div>
        </section>

        <section className="card s5" style={{ display: 'flex', flexDirection: 'column' }}>
          <span className="chip" style={{ alignSelf: 'flex-start' }}><Icon name="star" style={{ width: 16, height: 16 }} /> შენი სცენარი</span>
          <h2 style={{ fontSize: 28, marginTop: 12 }}>{sc.t}</h2>
          <p>{sc.x}</p>
          <div className="kv" style={{ margin: '0 0 18px' }}>
            <span>დავალებები</span><b>10</b><span>ხანგრძლივობა</span><b>~10 წუთი</b><span>შედეგი</span><b>უკუკავშირი + უნარები</b>
          </div>
          <label className="lb">აირჩიე სცენარი</label>
          <div className="slots">
            {p.sc.map((x, i) => <button key={x.t} onClick={() => setSim({ sc: i })} aria-pressed={i === s.sc}>{x.t}</button>)}
          </div>
          <div className="row" style={{ marginTop: 'auto' }}>
            <button className="btn pri" onClick={begin}>დაიწყე სიმულაცია <Icon name="arrow" /></button>
            <button className="btn sm" onClick={() => setSim({ sc: randomScenario(s.p, s.sc) })}>შემთხვევითი სცენარი</button>
          </div>
        </section>

        <section className="card s12">
          <h3>{p.n} — მენტორები ამ სფეროდან</h3>
          <div className="mgrid">{MENTORS.filter(m => m.p === p.id).map(m => <MentorCard key={m.id} m={m} />)}</div>
        </section>
      </div>
    </div>
  );
}
