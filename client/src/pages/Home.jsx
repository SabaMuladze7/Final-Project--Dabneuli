// Landing page (the first screen). Markup and texts are the same as on the original site.
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { TbcLogo } from '../components/TbcLogo.jsx';
import { PROFESSIONS } from '../data/professions.js';
import { MENTORS } from '../data/mentors.js';
import { LECTURES } from '../data/lectures.js';
import { useStartProfession } from '../lib/useStartProfession.js';

function ProfessionCard({ p }) {
  const start = useStartProfession();
  return (
    <article className={`card prof ${p.c} s4`}>
      <span className="badge"><Icon name={p.i} /></span>
      <h3>{p.n}</h3>
      <p>{p.d}</p>
      <strong style={{ fontSize: 15 }}>ერთი დღე სამსახურში:</strong>
      <ul style={{ fontSize: 15 }}>{p.day.map(d => <li key={d}>{d}</li>)}</ul>
      <button className="btn pri" onClick={() => start(p.id)}>სცადე სიმულაცია <Icon name="arrow" /></button>
    </article>
  );
}

const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

// Squeezes the illustration's labels into their boxes if the Georgian font makes them too wide.
function fitIllo(root) {
  root?.querySelectorAll('svg text').forEach(t => {
    const r = t.parentNode.querySelector('rect');
    if (!r) return;
    t.removeAttribute('textLength'); t.removeAttribute('lengthAdjust');
    const w = +r.getAttribute('width'), x = +t.getAttribute('x') || 0;
    const avail = t.getAttribute('text-anchor') === 'middle' ? w - 22 : w - x - 12;
    let len = 0; try { len = t.getComputedTextLength(); } catch { /* not rendered */ }
    if (len > avail) { t.setAttribute('textLength', avail); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  });
}

export default function Home() {
  const illoRef = useRef(null);
  useEffect(() => {
    fitIllo(illoRef.current);
    document.fonts?.ready.then(() => fitIllo(illoRef.current));
  }, []);

  return (
    <main id="home">
    <section className="hero"><div className="wrap bento">
      <div className="card herocard s7">
        <span className="chip" style={{alignSelf:'flex-start'}}>9–12 კლასის მოსწავლეებისთვის</span>
        <h1>„დაბნეულობიდან შენს გზამდე“</h1>
        <div className="row" style={{marginTop:'14px'}}><Link to="/dashboard" className="btn pri">დაიწყე აღმოჩენა <Icon name="arrow" /></Link><button className="btn" onClick={() => scrollTo('how')}>როგორ მუშაობს</button></div>
      </div>
      <div className="card mint illo s5" aria-hidden="true">
    <svg viewBox="0 0 520 460">
     <defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#282828" opacity=".18"/></pattern></defs>
     <rect width="520" height="460" fill="url(#dots)"/>
     <path d="M70 120 C 150 40, 230 150, 160 170 S 60 130, 130 90 S 290 70, 255 160 S 140 240, 190 200 S 320 140, 305 225 S 215 290, 255 262" fill="none" stroke="#282828" strokeWidth="5" strokeLinecap="round"/>
     <path d="M255 262 C 310 230, 340 320, 395 345 S 445 370, 452 372" fill="none" stroke="#282828" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 14"/>
     <circle cx="70" cy="120" r="12" fill="#F4B9C8" stroke="#282828" strokeWidth="3"/>
     <g transform="translate(26 58) rotate(-4)"><rect width="98" height="34" rx="17" fill="#fff" stroke="#282828" strokeWidth="2.5"/><text x="49" y="22.5" textAnchor="middle" fontSize="15" fontWeight="700" fill="#282828">შენ აქ ხარ</text></g>
     <line x1="456" y1="300" x2="456" y2="392" stroke="#282828" strokeWidth="5" strokeLinecap="round"/>
     <path d="M458 302 L 506 318 L 458 336 Z" fill="#F4B942" stroke="#282828" strokeWidth="3" strokeLinejoin="round"/>
     <ellipse cx="456" cy="394" rx="26" ry="7" fill="#282828" opacity=".18"/>
     <g transform="translate(372 404) rotate(3)"><rect width="116" height="34" rx="17" fill="#282828"/><text x="58" y="22.5" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFF9EF">შენი გზა</text></g>
     <g transform="translate(318 46) rotate(6)"><rect width="168" height="52" rx="14" fill="#F4B942" stroke="#282828" strokeWidth="2.5"/><rect x="5" y="5" width="168" height="52" rx="14" fill="none" stroke="#282828" strokeWidth="2.5" opacity=".0"/><g transform="translate(14 14)" fill="none" stroke="#282828" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/></g><text x="48" y="32" fontSize="16" fontWeight="800" fill="#282828">პროგრამისტი</text></g>
     <g transform="translate(22 268) rotate(-7)"><rect width="168" height="52" rx="14" fill="#F4B9C8" stroke="#282828" strokeWidth="2.5"/><g transform="translate(14 14)" fill="none" stroke="#282828" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6"/></g><text x="48" y="32" fontSize="16" fontWeight="800" fill="#282828">არქიტექტორი</text></g>
     <g transform="translate(70 372) rotate(4)"><rect width="176" height="52" rx="14" fill="#fff" stroke="#282828" strokeWidth="2.5"/><g transform="translate(14 14)" fill="none" stroke="#282828" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10v4h3l8 5V5L6 10zM18 9a4 4 0 0 1 0 6"/></g><text x="48" y="32" fontSize="16" fontWeight="800" fill="#282828">მარკეტოლოგი</text></g>
     <g fill="#282828"><path d="M395 150l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z"/><circle cx="120" cy="215" r="5"/><circle cx="360" cy="270" r="4"/></g>
    </svg>
      </div>
      <div className="card stat s4"><b>3</b><span>პროფესია სასტარტოდ: პროგრამისტი, არქიტექტორი, მარკეტოლოგი</span></div>
      <div className="card stat yel s4"><b>5</b><span>უნარი შენს რუკაზე — ლოგიკიდან კომუნიკაციამდე</span></div>
      <div className="card stat pink s4"><Icon name="lock" style={{width:30,height:30}} /><span>კითხვები მენტორებს ანონიმურია, შედეგებს მხოლოდ შენ ხედავ</span></div>
    </div></section>

    <section className="sec" id="features"><div className="wrap">
      <div className="sec-h"><h2>ჯერ სცადე, მერე აირჩიე</h2></div>
      <div className="bento">
        <Link to="/simulator" className="card feat yel s4" style={{textDecoration:'none'}}><span className="badge"><Icon name="sim" /></span><h3>AI კარიერის სიმულატორი</h3><p>გაიარე რეალისტური სამუშაო სიტუაციები: მიიღე გადაწყვეტილებები და ნახე, სად მიგიყვანს შენი არჩევანი.</p><strong className="row" style={{marginTop:'auto'}}>სიმულაციის ცდა <Icon name="arrow" /></strong></Link>
        <Link to="/skills" className="card feat mint s4" style={{textDecoration:'none'}}><span className="badge"><Icon name="skill" /></span><h3>უნარების პროფილი</h3><p>სიმულაციების შედეგებით ნახავ, რომელი უნარებია შენი ძლიერი მხარე და რისი განვითარება ღირს.</p><strong className="row" style={{marginTop:'auto'}}>პროფილის ნახვა <Icon name="arrow" /></strong></Link>
        <Link to="/mentors" className="card feat pink s4" style={{textDecoration:'none'}}><span className="badge"><Icon name="users" /></span><h3>პროფესიონალი მენტორები</h3><p>დაუსვი ანონიმური კითხვა და დაესწარი ონლაინ ლექციებს იმ სფეროს სპეციალისტებთან, რომელიც გაინტერესებს.</p><strong className="row" style={{marginTop:'auto'}}>მენტორების ნახვა <Icon name="arrow" /></strong></Link>
      </div>
    </div></section>

    <section className="sec" id="profs"><div className="wrap">
      <div className="sec-h"><h2>დაიწყე სამი პროფესიით</h2></div>
      <div className="bento">{PROFESSIONS.map(p => <ProfessionCard key={p.id} p={p} />)}</div>
    </div></section>

    <section className="sec" id="how"><div className="wrap">
      <div className="sec-h"><h2>ოთხი ნაბიჯი დაბნეულობიდან არჩევანამდე</h2></div>
      <div className="steps">
        <div className="card step"><div className="n">1</div><h3>აირჩიე პროფესია</h3><p className="mut">დაიწყე იმით, რაც გაინტერესებს — ან იმით, რაზეც არასდროს გიფიქრია.</p></div>
        <div className="card step yel"><div className="n">2</div><h3>გაიარე სიმულაცია</h3><p className="mut">10 მოკლე დავალება რეალური სიტუაციებიდან. ყოველი პასუხის შემდეგ მაშინვე მიიღებ უკუკავშირს.</p></div>
        <div className="card step mint"><div className="n">3</div><h3>ნახე შენი უნარები</h3><p className="mut">რადარ-დიაგრამა აჩვენებს ძლიერ მხარეებს და იმას, რისი განვითარებაც ღირს.</p></div>
        <div className="card step pink"><div className="n">4</div><h3>ესაუბრე მენტორს</h3><p className="mut">დაუსვი ანონიმური კითხვა ან დაესწარი ონლაინ ლექციას.</p></div>
      </div>
    </div></section>

    <section className="sec"><div className="wrap bento">
      <div className="card s7" style={{display:'flex',flexDirection:'column',justifyContent:'center'}}>
        <h2>რეალური ადამიანები, გულწრფელი პასუხები</h2>
        <p className="mut" style={{fontSize:'17px'}}>მენტორები გვიზიარებენ სამუშაო გამოცდილებას, საჭირო ცოდნასა და პირველ ნაბიჯებს, ჩატის ასისტენტი კი საუბრის უსაფრთხოებას უზრუნველყოფს.</p>
        <div className="row"><Link to="/mentors" className="btn pri">მენტორების გაცნობა <Icon name="arrow" /></Link><Link to="/lecture" className="btn">ლექციის ოთახი</Link></div>
      </div>
      <div className="card yel s5"><div className="avrow" style={{marginBottom:'18px'}}>{MENTORS.slice(0, 5).map(m => <Avatar key={m.id} m={m} />)}</div><h3>ყოველ კვირა ახალი ონლაინ ლექცია</h3><div className="list">{LECTURES.map(l => (
        <div key={l.id} className="row" style={{flexWrap:'nowrap',gap:'12px'}}><span className="chip" style={{flex:'none'}}>{l.d} {l.mo}</span><span style={{fontSize:'15px'}}>{l.t}</span></div>
      ))}</div></div>
    </div></section>

    <section className="sec"><div className="wrap">
      <div className="card final"><h2>„დაბნეულობიდან შენს გზამდე“</h2><p style={{fontSize:'18px',maxWidth:'30em',margin:'0 auto 26px'}}>ერთი სიმულაცია — 10 მოკლე დავალება, დაახლოებით 10 წუთი. აღმოაჩინე, რომელი პროფესია გიხდება.</p><Link to="/simulator" className="btn y">დაიწყე აღმოჩენა <Icon name="arrow" /></Link></div>
    </div></section>

    <footer><div className="wrap foot">
      <div><div className="logo" style={{fontSize:'20px'}}>დაბნეული</div><div className="mut">დაბნეულობიდან შენს გზამდე</div></div>
      <TbcLogo />
      <nav><Link to="/simulator">სიმულატორი</Link><Link to="/skills">უნარების პროფილი</Link><Link to="/mentors">მენტორები</Link><Link to="/dashboard">ჩემი სივრცე</Link></nav>
    </div></footer>
    </main>
  );
}
