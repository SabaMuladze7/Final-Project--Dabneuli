// The four UI states for data from the server: loading, error, empty, success.
import { Icon } from './Icon.jsx';

export function Loading({ text = 'იტვირთება…' }) {
  return <div className="fb" role="status" aria-live="polite"><strong>{text}</strong></div>;
}

export function ErrorBox({ text, onRetry }) {
  return (
    <div className="fb pink" role="alert">
      <strong>შეცდომა</strong>
      <div>{text}</div>
      {onRetry && <button className="btn sm" style={{ marginTop: 10 }} onClick={onRetry}>თავიდან ცდა</button>}
    </div>
  );
}

export function Empty({ text }) {
  return <p className="mut" style={{ fontSize: 15 }}>{text}</p>;
}

export function Success({ text }) {
  return <div className="fb mint" role="status"><strong><Icon name="check" style={{ width: 18, height: 18, verticalAlign: -3 }} /> {text}</strong></div>;
}

// Message under a form field.
export function FieldError({ text }) {
  // inherits the text colour, so it stays readable on every card colour, light or dark
  return text ? <div style={{ fontSize: 14, fontWeight: 700, marginTop: -8, marginBottom: 12 }} role="alert">⚠ {text}</div> : null;
}
