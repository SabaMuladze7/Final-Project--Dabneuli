import { Icon } from '../../components/Icon.jsx';
import { useAppState } from '../../context/AppStateContext.jsx';
import { useStartProfession } from '../../lib/useStartProfession.js';
import { PROFESSIONS } from '../../data/professions.js';

export default function SimSelect() {
  const { state } = useAppState();
  const start = useStartProfession();
  return (
    <div className="wrap page">
      <div className="ph"><div>
        <h1>AI კარიერის სიმულატორი</h1>
        <p className="mut">აირჩიე პროფესია და შეასრულე 10 დავალება: 5 არჩევითი და 5 ღია პასუხით. თითო პროფესიას სამი სცენარი აქვს, დავალებების თანმიმდევრობა კი ყოველ ჯერზე იცვლება.</p>
      </div></div>
      <div className="bento">
        {PROFESSIONS.map(p => {
          const d = state.done[p.id];
          return (
            <article key={p.id} className={`card pc ${p.c} s4`}>
              <span className="badge"><Icon name={p.i} /></span>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0 }}>{p.n}</h3>
                {d && <span className="chip"><Icon name="check" style={{ width: 16, height: 16 }} /> {d.s}%</span>}
              </div>
              <p style={{ marginTop: 10 }}>{p.d}</p>
              <div className="row" style={{ marginBottom: 16 }}>
                <span className="chip">3 სცენარი</span><span className="chip">10 დავალება</span><span className="chip">~10 წუთი</span>
              </div>
              <button className="btn pri" onClick={() => start(p.id)}>{d ? 'ხელახლა ცდა' : 'არჩევა'} <Icon name="arrow" /></button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
