import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icon.jsx';
import { Ring } from '../../components/Charts.jsx';
import { useAppState } from '../../context/AppStateContext.jsx';
import { prof, skillName, answerOf, randomScenario } from '../../lib/sim.js';

export default function SimResult() {
  const { state, update } = useAppState();
  const s = state.sim, p = prof(s.p), sc = p.sc[s.sc], r = s.res;

  const again = () => {
    update(st => ({ ...st, sim: { ph: 'intro', p: s.p, sc: randomScenario(s.p, s.sc) } }));
    window.scrollTo(0, 0);
  };
  const home = () => { update(st => ({ ...st, sim: { ph: 'select' } })); window.scrollTo(0, 0); };

  return (
    <div className="wrap page res"><div className="bento">
      <section className={`card ${p.c} s8`} style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ width: 130, flex: 'none' }}><Ring value={r.score} color="#282828" /></div>
        <div style={{ flex: '1 1 260px' }}>
          <span className="chip">{p.n} · {sc.t}</span>
          <h1 style={{ margin: '12px 0 8px' }}>{r.score >= 80 ? 'შესანიშნავი გამოცდილება!' : r.score >= 50 ? 'კარგი დასაწყისია!' : 'ყოველი ცდა გასწავლის!'}</h1>
          <p style={{ margin: 0 }}>
            {r.n}-დან {r.best} დავალებაში საუკეთესო გადაწყვეტილება მიიღე{r.part ? `, ${r.part}-ში კი ნაწილობრივ სწორი` : ''}.{' '}
            {r.score >= 80 ? 'შენი აზროვნების სტილი ამ პროფესიას ძალიან შეესაბამება.' : r.score >= 50 ? 'ბევრი რამ სწორად გააკეთე, ზოგან კი სხვა გზაც არსებობდა.' : 'სცადე სხვა სცენარი ან სხვა პროფესია და შეადარე შედეგები.'}
          </p>
        </div>
      </section>

      <section className="card s4">
        <h3>გამოვლენილი უნარები</h3>
        <div className="list">
          {r.gain.map(([k, v]) => (
            <div key={k} className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
              <span>{skillName(k)}</span><span className="delta">+{v}</span>
            </div>
          ))}
        </div>
        <Link to="/skills" className="btn sm y" style={{ marginTop: 16 }}><Icon name="skill" /> პროფილში ნახვა</Link>
      </section>

      <section className="card mint s6">
        <h3><Icon name="check" /> რა გამოვიდა კარგად</h3>
        <ul>{r.good.length ? r.good.map(t => <li key={t}>{t}</li>) : <li>შენ ბოლომდე გაიარე სიმულაცია — ეს უკვე პირველი ნაბიჯია.</li>}</ul>
      </section>
      <section className="card yel s6">
        <h3><Icon name="bulb" /> რა შეიძლებოდა სხვაგვარად</h3>
        <ul>{r.imp.length ? r.imp.map(t => <li key={t}>{t}</li>) : <li>ყველა დავალებაში საუკეთესო გზა აირჩიე. სცადე სხვა სცენარიც!</li>}</ul>
      </section>

      <section className="card s12">
        <h3>შენი პასუხები</h3>
        <div className="list">
          {s.list.map((it, i) => {
            const o = answerOf(s, i);
            return (
              <div key={i} className="li" style={{ alignItems: 'flex-start' }}>
                <span className={`badge ${o[1] === 2 ? 'mint' : o[1] === 1 ? 'yel' : 'pink'}`} style={{ fontWeight: 900 }}>{i + 1}</span>
                <div className="grow">
                  <strong>{it.t.q}</strong>
                  <div style={{ fontSize: 15 }}>{it.open ? <><span className="chip" style={{ fontSize: 12 }}>ღია პასუხი</span> „{o[0]}“</> : o[0]}</div>
                  {s.com[i] && <div className="mut" style={{ fontSize: 14, marginTop: 4 }}>შენი კომენტარი: „{s.com[i]}“</div>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="row" style={{ marginTop: 20 }}>
          <button className="btn pri" onClick={again}>სხვა სცენარის ცდა <Icon name="arrow" /></button>
          <button className="btn" onClick={home}>სხვა პროფესია</button>
          <Link to="/mentors" className="btn"><Icon name="users" /> ჰკითხე მენტორს</Link>
        </div>
      </section>
    </div></div>
  );
}
