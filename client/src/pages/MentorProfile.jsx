// One mentor's profile page: /mentors/:id
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { MentorCard, LectureRow } from '../components/Cards.jsx';
import { AskForm } from './Mentors.jsx';
import { useUI } from '../context/UIContext.jsx';
import { MENTORS } from '../data/mentors.js';
import { LECTURES } from '../data/lectures.js';
import { mentor, prof } from '../lib/sim.js';

const TIMES = ['18 დეკ · 17:00', '19 დეკ · 12:00', '22 დეკ · 18:00', '23 დეკ · 16:30'];

function Slots({ options }) {
  const [sel, setSel] = useState(0);
  return (
    <div className="slots">
      {options.map((o, i) => <button key={o} type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>{o}</button>)}
    </div>
  );
}

// "Request a meeting" window (demo: nothing is sent).
function MeetRequest({ m }) {
  const { closeModal, openModal } = useUI();
  const done = (
    <div style={{ textAlign: 'center', padding: '10px 0' }}>
      <div className="badge mint" style={{ margin: '0 auto 14px', width: 72, height: 72, borderRadius: '50%' }}><Icon name="check" style={{ width: 36, height: 36 }} /></div>
      <h3>მოთხოვნა მიღებულია</h3>
      <p className="mut">სადემონსტრაციო რეჟიმში შეხვედრა რეალურად არ იგზავნება. სრულ ვერსიაში მენტორი დაგიდასტურებს დროს და შეტყობინებას შენს სივრცეში მიიღებ.</p>
      <button className="btn pri" onClick={closeModal}>კარგი</button>
    </div>
  );
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <h3 style={{ margin: 0 }}>შეხვედრის მოთხოვნა</h3>
        <button className="btn sm" onClick={closeModal} aria-label="დახურვა"><Icon name="x" /></button>
      </div>
      <p className="mut" style={{ fontSize: 15, marginTop: 8 }}>{m.n} · {m.r}</p>
      <form onSubmit={e => { e.preventDefault(); openModal(done); }}>
        <label className="lb">ფორმატი</label>
        <Slots options={['15-წუთიანი ონლაინ საუბარი', 'კლასისთვის ონლაინ შეხვედრა']} />
        <label className="lb">სასურველი დრო</label>
        <Slots options={TIMES} />
        <label className="lb" htmlFor="mt">რაზე გინდა საუბარი?</label>
        <textarea id="mt" rows="3" placeholder="მაგ.: მინდა გავიგო, როგორ ემზადებოდით უნივერსიტეტისთვის" />
        <button className="btn pri" style={{ marginTop: 16, width: '100%' }}><Icon name="send" /> მოთხოვნის გაგზავნა</button>
      </form>
    </>
  );
}

export default function MentorProfile() {
  const { id } = useParams();
  const { openModal } = useUI();
  const m = mentor(id);
  if (!m) return <Navigate to="/mentors" replace />;
  const p = prof(m.p), l = LECTURES.find(x => x.m === m.id), others = MENTORS.filter(x => x.p === m.p && x.id !== m.id);

  return (
    <div className="wrap page">
      <Link className="back" to="/mentors"><Icon name="back" /> ყველა მენტორი</Link>
      <div className="bento">
        <section className={`card ${p.c} s8`} style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ width: 150, flex: 'none' }}><Avatar m={m} style={{ width: 150, height: 150, borderRadius: '50%', border: '2px solid #282828' }} /></div>
          <div style={{ flex: '1 1 280px' }}>
            <span className="chip"><Icon name={p.i} style={{ width: 16, height: 16 }} /> {p.n}</span>
            <h1 style={{ fontSize: 'clamp(30px,4vw,44px)', margin: '10px 0 4px' }}>{m.n}</h1>
            <p style={{ fontSize: 18, margin: '0 0 4px' }}><strong>{m.r}</strong> · {m.y} წლის გამოცდილება</p>
            <p className="mut" style={{ margin: '0 0 16px' }}>{m.at}</p>
            <div className="row">
              <button className="btn pri" onClick={() => openModal(<MeetRequest m={m} />)}><Icon name="cal" /> შეხვედრის მოთხოვნა</button>
              <button className="btn" onClick={() => document.getElementById('mq')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}><Icon name="lock" /> ანონიმური კითხვა</button>
            </div>
          </div>
        </section>
        <section className="card s4">
          <h3>ექსპერტიზა</h3>
          <div className="tags">{m.tags.map(t => <span key={t} className="chip">{t}</span>)}</div>
          <h3 style={{ marginTop: 14 }}>ფორმატები</h3>
          <div className="list">
            <div className="li"><Icon name="video" /><span>ჯგუფური ონლაინ ლექცია</span></div>
            <div className="li"><Icon name="chat" /><span>ანონიმური კითხვა-პასუხი</span></div>
          </div>
        </section>
        <section className="card s7">
          <h3>ჩემ შესახებ</h3>
          <p style={{ fontSize: 17 }}>{m.b}</p>
          <h3>რას გაიგებ ჩემგან</h3>
          <div className="list">{m.learn.map(x => <div key={x} className="li"><Icon name="check" /><span>{x}</span></div>)}</div>
        </section>
        <section className="card yel s5">
          <h3>შემდეგი ლექცია</h3>
          {l ? <LectureRow l={l} /> : <p>ახალი ლექცია მალე დაიგეგმება. ჯერჯერობით შეგიძლია შეხვედრა მოითხოვო ან კითხვა დაუსვა.</p>}
        </section>
        <section className="card pink s12" id="mq">
          <h3><Icon name="lock" /> ანონიმური კითხვა {m.n.split(' ')[0]}ს</h3>
          <AskForm to={m.id} compact />
        </section>
        {others.length > 0 && (
          <section className="s12">
            <h3 style={{ margin: '10px 0 14px' }}>სხვა მენტორები ამ სფეროდან</h3>
            <div className="mgrid">{others.map(o => <MentorCard key={o.id} m={o} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
