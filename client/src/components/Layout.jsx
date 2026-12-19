// The frame around every page: header with menu, mobile drawer, bottom tab bar.
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Icon } from './Icon.jsx';
import { GoogleButton } from './GoogleButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { useMediaQuery } from '../lib/useMediaQuery.js';

const NAV = [
  ['/', 'მთავარი', 'star'],
  ['/dashboard', 'ჩემი სივრცე', 'grid'],
  ['/simulator', 'სიმულატორი', 'sim', 'კარიერის სიმულატორი'],
  ['/skills', 'უნარების პროფილი', 'skill'],
  ['/mentors', 'მენტორები', 'users'],
];

function UserAvatar({ user }) {
  return (
    <span className="avm">
      {user.picture
        ? <img src={user.picture} alt="" referrerPolicy="no-referrer" />
        : (user.name || '?')[0]}
    </span>
  );
}

const LogoutIcon = () => (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" /></svg>
);

function Header() {
  const { user, logout } = useAuth();
  const { setMenuOpen, toast } = useUI();
  const wide = useMediaQuery('(min-width:1061px)');
  const out = () => { logout(); toast('გამოხვედი ანგარიშიდან'); };

  return (
    <header className="top">
      <div className="wrap bar">
        <Link className="logo" to="/" aria-label="დაბნეული — მთავარი">
          <img src="/logo.png" alt="დაბნეული" width="580" height="128" />
        </Link>
        <nav className="nav" aria-label="მთავარი მენიუ">
          {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        </nav>
        {user && <Link className="me" to="/dashboard"><UserAvatar user={user} /><span>{user.name.split(' ')[0]}</span></Link>}
        <div className="gauth">
          {user
            ? wide
              ? <button className="btn sm" onClick={out} aria-label="გასვლა" title="გასვლა" style={{ padding: 0, width: 44 }}><LogoutIcon /></button>
              : <button className="btn sm" onClick={out}>გასვლა</button>
            : <>
              <Link className="btn sm" to="/login">შესვლა</Link>
              {wide && <GoogleButton compact />}
            </>}
        </div>
        <button className="btn ham" onClick={() => setMenuOpen(true)} aria-label="მენიუს გახსნა"><Icon name="menu" /></button>
      </div>
    </header>
  );
}

function Drawer() {
  const { user, logout } = useAuth();
  const { menuOpen, setMenuOpen, toast } = useUI();
  const navigate = useNavigate();
  if (!menuOpen) return null;
  const close = () => setMenuOpen(false);
  const items = [...NAV, ['/lecture', 'ლექციის ოთახი', 'video']];

  return (
    <div className="drawer open" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <nav className="card" aria-label="მობილური მენიუ">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <strong>მენიუ</strong>
          <button className="btn sm" onClick={close} aria-label="დახურვა"><Icon name="x" /></button>
        </div>
        <div className="gauth2">
          {user
            ? <>
              <div style={{ fontSize: 15 }}><strong>{user.name}</strong><div className="mut" style={{ fontSize: 13 }}>{user.email}</div></div>
              <button className="btn sm" onClick={() => { logout(); close(); toast('გამოხვედი ანგარიშიდან'); }}>გასვლა</button>
            </>
            : <>
              <GoogleButton width={260} onDone={close} />
              <button className="btn sm" onClick={() => { close(); navigate('/login'); }}>შესვლა ელფოსტით</button>
            </>}
        </div>
        {items.map(([to, label, icon, long]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={close}><Icon name={icon} />{long || label}</NavLink>
        ))}
      </nav>
    </div>
  );
}

function TabBar() {
  const tabs = [['/dashboard', 'ჩემი სივრცე', 'grid'], ['/simulator', 'სიმულატორი', 'sim'], ['/skills', 'პროფილი', 'skill'], ['/mentors', 'მენტორები', 'users']];
  return (
    <nav className="tabbar" aria-label="ქვედა მენიუ">
      {tabs.map(([to, label, icon]) => <NavLink key={to} to={to}><Icon name={icon} />{label}</NavLink>)}
    </nav>
  );
}

export function Layout() {
  return (
    <>
      <Header />
      <Drawer />
      <Outlet />
      <TabBar />
    </>
  );
}
