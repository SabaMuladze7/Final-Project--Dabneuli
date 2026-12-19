// One task of the simulation: a multiple-choice question or an open answer graded by AI.
import { useEffect } from 'react';
import { Icon } from '../../components/Icon.jsx';
import { Meter } from '../../components/Charts.jsx';
import { useAppState } from '../../context/AppStateContext.jsx';
import { prof, skillName, gains, answerOf, meterClass, finishSimulation } from '../../lib/sim.js';
import { gradeOpen, gradeWhy } from '../../lib/grading.js';

const S16 = { width: 16, height: 16 };
const scrollIntoViewSoft = id => document.getElementById(id)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

function SkillChips({ code }) {
  return (
    <div className="row" style={{ marginTop: 8 }}>
      {gains(code).map(([k, v]) => <span key={k} className="chip" style={{ fontSize: 12 }}>{skillName(k)} +{v}</span>)}
    </div>
  );
}

export default function SimTask() {
  const { state, update } = useAppState();
  const s = state.sim, p = prof(s.p), sc = p.sc[s.sc];
  const it = s.list[s.i], t = it.t, N = s.list.length;
  const best = it.open ? -1 : t.o.findIndex(o => o[1] === 2);
  const ch = s.conf && !it.open ? t.o[s.sel] : null;
  const ev = it.open ? s.ev : null;
  const context = it.sc ? sc.x : '';

  const fbHead = ev
    ? ev.score === 2 ? ['mint', 'შესანიშნავი პასუხი!'] : ev.score === 1 ? ['yel', 'ნაწილობრივ სწორია'] : ['pink', 'სცადე უფრო დეტალურად']
    : ch
      ? ch[1] === 2 ? ['mint', 'შესანიშნავი არჩევანი!'] : ch[1] === 1 ? ['yel', 'ნაწილობრივ სწორია'] : ['pink', 'სხვა გზა უკეთესი იქნებოდა']
      : null;

  // bring the feedback into view when it appears
  useEffect(() => { if (s.conf) scrollIntoViewSoft('fb'); }, [s.conf, s.i]);
  useEffect(() => { if (s.wev) scrollIntoViewSoft('fbw'); }, [s.wev]);

  const setSim = patch => update(st => ({ ...st, sim: { ...st.sim, ...patch } }));
  // An AI answer may arrive after the student left this task; only apply it if they are still here.
  const stillHere = (st, list, i) => st.sim.ph === 'task' && st.sim.list === list && st.sim.i === i;

  // Saves the answer and moves on (or finishes the simulation after the last task).
  function advance(answer, comment) {
    update(st => {
      const sim = {
        ...st.sim, ans: [...st.sim.ans, answer], com: [...st.sim.com, comment],
        sel: null, conf: false, draft: '', ev: null, wev: null, i: st.sim.i + 1,
      };
      const next = { ...st, sim };
      return sim.i >= sim.list.length ? finishSimulation(next) : next;
    });
    window.scrollTo(0, 0);
  }

  function next() {
    const { list, i } = s;
    if (it.open) {
      if (!s.conf) {
        const txt = (s.draft || '').trim();
        if (!txt || s.busy) return;
        setSim({ busy: true });
        gradeOpen(p, context, t, txt).then(result => update(st => stillHere(st, list, i)
          ? { ...st, sim: { ...st.sim, ev: result, busy: false, conf: true } } : st));
        return;
      }
      advance([s.draft.trim(), s.ev.score, s.ev.code, s.ev.fb], '');
      return;
    }
    if (s.sel == null || s.busy) return;
    if (!s.conf) {
      const why = (s.draft || '').trim();
      setSim({ conf: true, wev: null, busy: !!why });
      if (why) {
        gradeWhy(p, context, t, t.o[s.sel][0], t.o[best][0], why).then(fb => update(st => stillHere(st, list, i)
          ? { ...st, sim: { ...st.sim, busy: false, wev: fb } } : st));
      }
      return;
    }
    advance(s.sel, s.draft || '');
  }

  const nextLabel = !s.conf
    ? it.open ? (s.busy ? 'ვაფასებთ…' : 'პასუხის გაგზავნა') : 'პასუხის დადასტურება'
    : s.i < N - 1 ? 'შემდეგი დავალება' : 'დასრულება და შედეგი';
  const nextDisabled = it.open ? !s.conf && (s.busy || !(s.draft || '').trim()) : s.sel == null || s.busy;

  return (
    <div className="wrap page">
      <button className="back" onClick={() => update(st => ({ ...st, sim: { ph: 'select' } }))}><Icon name="back" /> სიმულაციიდან გასვლა</button>
      <div className="prog">
        <span className={`chip ${p.c}`}><Icon name={p.i} style={S16} /> {p.n}</span>
        <Meter value={Math.round(((s.i + (s.conf ? 1 : 0)) / N) * 100)} cls={meterClass(p.c)} />
        <b>დავალება {s.i + 1} / {N}</b>
      </div>
      <div className="dots" aria-hidden="true">
        {s.list.map((x, j) => <i key={j} className={j < s.i ? 'q' + answerOf(s, j)[1] : j === s.i ? 'cur' : ''} />)}
      </div>

      <div className="bento">
        <section className="card scen s7">
          <span className="mut" style={{ fontWeight: 700 }}>
            <Icon name={p.i} style={{ ...S16, verticalAlign: -3 }} /> {it.sc ? 'სცენარი: ' + sc.t : 'ზოგადი სიტუაცია'}
          </span>
          <h2 style={{ fontSize: 'clamp(24px,3vw,32px)', marginTop: 8 }}>{t.q}</h2>
          {t.code && <pre className="code">{t.code}</pre>}
          {!it.open && <p className="mut" style={{ fontSize: 15, margin: 0 }}>აირჩიე ერთი პასუხი და დაადასტურე. პასუხის შემდეგ მაშინვე ნახავ უკუკავშირს.</p>}
        </section>

        {it.open ? (
          <section className="card s5">
            <h3>შენი პასუხი</h3>
            <label className="lb" htmlFor="oa">რას გააკეთებდი და რატომ?</label>
            <textarea id="oa" rows="7" maxLength={800} placeholder="დაწერე 2–4 წინადადება…" disabled={s.conf || s.busy}
              value={s.draft || ''} onChange={e => setSim({ draft: e.target.value })} />
            {s.busy && <div className="fb" role="status"><strong>პასუხს ვაფასებთ…</strong></div>}
            {ev && (
              <div className={`fb ${fbHead[0]}`} id="fb" role="status">
                <strong>{fbHead[1]}</strong>
                <div>{ev.fb}</div>
                <div style={{ marginTop: 6, fontSize: 14 }}><strong>რას ელოდება პროფესიონალი:</strong> {t.h}</div>
                {ev.code && <SkillChips code={ev.code} />}
                {!ev.ai && <div className="mut" style={{ fontSize: 13, marginTop: 6 }}>მიახლოებითი, ავტომატური შეფასება.</div>}
              </div>
            )}
            <button className="btn pri" style={{ marginTop: 16, width: '100%' }} onClick={next} disabled={nextDisabled}>{nextLabel} <Icon name="arrow" /></button>
          </section>
        ) : (
          <section className="card s5">
            <h3>რას იზამ?</h3>
            <div className="choices" role="group" aria-label="პასუხის ვარიანტები">
              {it.ord.map((oi, k) => (
                <button key={oi} className={`choice${s.conf && oi === best && s.sel !== best ? ' best' : ''}`}
                  onClick={() => { if (!s.conf) setSim({ sel: oi }); }} aria-pressed={s.sel === oi} disabled={s.conf}>
                  <span className="k">{s.conf && oi === best ? <Icon name="check" style={{ width: 18, height: 18 }} /> : 'აბგ'[k]}</span>
                  <span>{t.o[oi][0]}</span>
                </button>
              ))}
            </div>
            {ch && (
              <div className={`fb ${fbHead[0]}`} id="fb" role="status">
                <strong>{fbHead[1]}</strong>
                <div>{ch[3]}</div>
                {ch[1] < 2 && <div style={{ marginTop: 6, fontSize: 14 }}><strong>უკეთესი ვარიანტი:</strong> {t.o[best][0]}</div>}
                <SkillChips code={ch[2]} />
              </div>
            )}
            <label className="lb" htmlFor="why">რატომ აირჩიე ეს გზა? <span className="mut" style={{ fontWeight: 500 }}>(არასავალდებულო)</span></label>
            <textarea id="why" rows="2" placeholder="მოკლედ დაწერე შენი აზრი…" disabled={s.conf}
              value={s.draft || ''} onChange={e => setSim({ draft: e.target.value })} />
            {s.busy
              ? <div className="fb" role="status"><strong>AI კითხულობს შენს დასაბუთებას…</strong></div>
              : s.wev && (
                <div className="fb" id="fbw" role="status">
                  <strong>{s.wev.ok ? 'AI შენს დასაბუთებაზე' : 'დასაბუთება ვერ გავიგეთ'}</strong>
                  <div>{s.wev.fb}</div>
                </div>
              )}
            <button className="btn pri" style={{ marginTop: 16, width: '100%' }} onClick={next} disabled={nextDisabled}>{nextLabel} <Icon name="arrow" /></button>
          </section>
        )}
      </div>
    </div>
  );
}
