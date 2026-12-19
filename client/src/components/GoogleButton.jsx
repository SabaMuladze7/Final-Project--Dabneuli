import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useUI } from '../context/UIContext.jsx';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Google Identity Services gives the browser a signed ID token; our server checks it
// (POST /api/auth/google) and answers with its own JWT, like a normal login.
let handler = null;
let initialized = false;
function init() {
  if (initialized || !window.google?.accounts?.id) return !!initialized;
  window.google.accounts.id.initialize({
    client_id: CLIENT_ID,
    callback: res => handler?.(res.credential),
    auto_select: false,
    ux_mode: 'popup',
  });
  initialized = true;
  return true;
}

const darkMQ = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function GoogleButton({ compact = false, width, onDone }) {
  const box = useRef(null);
  const { loginWithGoogle } = useAuth();
  const { toast } = useUI();

  useEffect(() => {
    handler = credential => loginWithGoogle(credential)
      .then(u => { toast(`გამარჯობა, ${u.name.split(' ')[0]}!`); onDone?.(u); })
      .catch(() => toast('Google-ით შესვლა ვერ მოხერხდა. სცადე თავიდან.'));
  }, [loginWithGoogle, toast, onDone]);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let tries = 0, timer;
    const draw = () => {
      if (!box.current) return;
      if (!init()) { if (tries++ < 50) timer = setTimeout(draw, 200); return; } // script still loading
      box.current.innerHTML = '';
      const theme = darkMQ?.matches ? 'filled_black' : 'outline';
      window.google.accounts.id.renderButton(box.current, compact
        ? { type: 'icon', theme, size: 'large', shape: 'circle' }
        : { type: 'standard', theme, size: 'large', shape: 'pill', text: 'signin_with', locale: 'ka', width });
    };
    draw();
    darkMQ?.addEventListener('change', draw);
    return () => { clearTimeout(timer); darkMQ?.removeEventListener('change', draw); };
  }, [compact, width]);

  if (!CLIENT_ID) return null;
  return <div ref={box} className="gbtn" />;
}
