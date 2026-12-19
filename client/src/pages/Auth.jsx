// Login and registration pages. Both send the form to the back end, which answers with a JWT.
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { GoogleButton } from '../components/GoogleButton.jsx';
import { ErrorBox, FieldError } from '../components/StateViews.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { errorInfo } from '../api/client.js';

const EMAIL = /^\S+@\S+\.\S+$/;

// Same rules as the server (server/src/validators/auth.js), so most mistakes show up before sending.
function check(mode, f) {
  const e = {};
  if (mode === 'register' && f.name.trim().length < 2) e.name = 'სახელი მინიმუმ 2 სიმბოლო უნდა იყოს.';
  if (!EMAIL.test(f.email.trim())) e.email = 'ელფოსტა არასწორია.';
  if (mode === 'register') {
    if (f.password.length < 8) e.password = 'პაროლი მინიმუმ 8 სიმბოლო უნდა იყოს.';
    else if (!/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'პაროლში უნდა იყოს ასოც და ციფრიც.';
    if (f.password2 !== f.password) e.password2 = 'პაროლები არ ემთხვევა.';
  } else if (!f.password) e.password = 'შეიყვანე პაროლი.';
  return e;
}

function AuthPage({ mode }) {
  const { user, login, register } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/dashboard';
  const [f, setF] = useState({ name: '', email: '', password: '', password2: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const isReg = mode === 'register';

  if (user) return <Navigate to={from} replace />;

  const set = k => e => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: '' }); setFormError(''); };
  const welcome = u => { toast(`გამარჯობა, ${u.name.split(' ')[0]}!`); navigate(from, { replace: true }); };

  const submit = async e => {
    e.preventDefault();
    const found = check(mode, f);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      welcome(isReg ? await register(f.name.trim(), f.email.trim(), f.password) : await login(f.email.trim(), f.password));
    } catch (err) {
      const info = errorInfo(err);
      setErrors(info.fields);
      setFormError(Object.keys(info.fields).length ? '' : info.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap page">
      <div className="auth">
        <section className={`card ${isReg ? 'mint' : 'yel'}`}>
          <span className="chip" style={{ alignSelf: 'flex-start' }}><Icon name="lock" style={{ width: 16, height: 16 }} /> {isReg ? 'ახალი ანგარიში' : 'ანგარიში'}</span>
          <h1 style={{ fontSize: 'clamp(30px,4vw,42px)', margin: '12px 0 6px' }}>{isReg ? 'რეგისტრაცია' : 'შესვლა'}</h1>
          <p style={{ marginTop: 0 }}>{isReg ? 'შექმენი ანგარიში და დაესწარი ლექციებს, დაუსვი კითხვები მენტორებს.' : 'შედი ანგარიშზე, რომ ლექციის ოთახში კითხვები დასვა.'}</p>

          {formError && <ErrorBox text={formError} />}

          <form onSubmit={submit} noValidate>
            {isReg && <>
              <label className="lb" htmlFor="name">სახელი</label>
              <input id="name" type="text" autoComplete="name" value={f.name} onChange={set('name')} maxLength={60} aria-invalid={!!errors.name} />
              <FieldError text={errors.name} />
            </>}
            <label className="lb" htmlFor="email">ელფოსტა</label>
            <input id="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />
            <FieldError text={errors.email} />
            <label className="lb" htmlFor="password">პაროლი</label>
            <input id="password" type="password" autoComplete={isReg ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} maxLength={72} aria-invalid={!!errors.password} />
            <FieldError text={errors.password} />
            {isReg && <>
              <label className="lb" htmlFor="password2">გაიმეორე პაროლი</label>
              <input id="password2" type="password" autoComplete="new-password" value={f.password2} onChange={set('password2')} maxLength={72} aria-invalid={!!errors.password2} />
              <FieldError text={errors.password2} />
              <p className="note" style={{ marginTop: -4 }}>მინიმუმ 8 სიმბოლო, ასოც და ციფრიც.</p>
            </>}
            <button className="btn pri" style={{ width: '100%', marginTop: 6 }} disabled={busy}>
              {busy ? 'ერთი წამი…' : isReg ? 'ანგარიშის შექმნა' : 'შესვლა'} <Icon name="arrow" />
            </button>
          </form>

          <div className="or">ან</div>
          <GoogleButton width={280} onDone={() => navigate(from, { replace: true })} />

          <p style={{ marginBottom: 0, marginTop: 18, fontSize: 15 }}>
            {isReg ? <>უკვე გაქვს ანგარიში? <Link to="/login" state={{ from }}>შესვლა</Link></>
              : <>ჯერ არ გაქვს ანგარიში? <Link to="/register" state={{ from }}>რეგისტრაცია</Link></>}
          </p>
        </section>
      </div>
    </div>
  );
}

export const Login = () => <AuthPage mode="login" />;
export const Register = () => <AuthPage mode="register" />;
