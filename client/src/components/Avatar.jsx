// A drawn portrait for a (sample) mentor. Colours and hair style come from the mentor's data.
export function Avatar({ m, style }) {
  const hair = [
    <path key="h" d="M24 34c0-12 8-18 16-18s16 6 16 18c-4-6-10-8-16-8s-12 2-16 8z" fill={m.hr} />,
    <path key="h" d="M22 40c0-16 8-24 18-24s18 8 18 24v20h-6V38c-4-6-8-8-12-8s-8 2-12 8v22h-6z" fill={m.hr} />,
    <g key="h"><circle cx="40" cy="13" r="7" fill={m.hr} /><path d="M24 36c0-12 8-19 16-19s16 7 16 19c-5-7-10-9-16-9s-11 2-16 9z" fill={m.hr} /></g>,
    <g key="h" fill={m.hr}><circle cx="28" cy="27" r="7" /><circle cx="36" cy="21" r="7" /><circle cx="45" cy="21" r="7" /><circle cx="52" cy="27" r="7" /></g>,
  ][m.hs];
  return (
    <svg viewBox="0 0 80 80" className="av" style={style} role="img" aria-label={m.n}>
      <circle cx="40" cy="40" r="40" fill={m.bg} />
      {m.hs === 1 && hair}
      <path d="M14 80c2-14 12-20 26-20s24 6 26 20z" fill={m.sh} stroke="#282828" strokeWidth="2" />
      <rect x="35" y="50" width="10" height="12" rx="4" fill={m.sk} />
      <circle cx="40" cy="38" r="15" fill={m.sk} stroke="#282828" strokeWidth="2" />
      {m.hs !== 1 && hair}
      <circle cx="34.5" cy="39" r="1.8" fill="#282828" />
      <circle cx="45.5" cy="39" r="1.8" fill="#282828" />
      <path d="M35 45c3 3 7 3 10 0" fill="none" stroke="#282828" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
