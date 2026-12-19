// Drawn with SVG: the progress ring, the skills radar and the progress bar.
import { SKILLS } from '../data/skills.js';

export function Ring({ value, color = 'var(--yel)', label = '' }) {
  const r = 48, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--soft)" strokeWidth="14" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="14"
        strokeDasharray={`${(c * value) / 100} ${c}`} transform="rotate(-90 60 60)" strokeLinecap="round" />
      <circle cx="60" cy="60" r={r + 8} fill="none" stroke="var(--line)" strokeWidth="2" />
      <circle cx="60" cy="60" r={r - 8} fill="none" stroke="var(--line)" strokeWidth="2" />
      <text x="60" y={label ? 62 : 68} textAnchor="middle" fontSize={label ? 24 : 26} fontWeight="900" fill="currentColor">
        {label || Math.round(value) + '%'}
      </text>
    </svg>
  );
}

// Five-axis chart of the skills. prev = the previous values, drawn as a dashed outline.
export function Radar({ skills, prev = null, big = true }) {
  const W = big ? 470 : 300, H = big ? 340 : 250, cx = W / 2, cy = big ? 178 : 128, R = big ? 112 : 96;
  const pt = (i, v) => {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    return [cx + Math.cos(a) * R * v / 100, cy + Math.sin(a) * R * v / 100];
  };
  const poly = vals => vals.map((v, i) => pt(i, v).map(n => n.toFixed(1)).join(',')).join(' ');

  return (
    <svg className="radar" viewBox={`${big ? `-60 0 ${W + 120}` : `0 0 ${W}`} ${H}`} role="img" aria-label="უნარების რადარ-დიაგრამა">
      {[25, 50, 75, 100].map(v => (
        <polygon key={v} points={poly(SKILLS.map(() => v))} fill={v === 100 ? 'var(--soft)' : 'none'}
          stroke="var(--line)" strokeOpacity={v === 100 ? 1 : 0.25} strokeWidth={v === 100 ? 2 : 1.5} />
      ))}
      {SKILLS.map((s, i) => {
        const [x, y] = pt(i, 100);
        return <line key={s.id} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeOpacity=".25" strokeWidth="1.5" />;
      })}
      {prev && <polygon points={poly(SKILLS.map(s => prev[s.id]))} fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="5 5" />}
      <polygon points={poly(SKILLS.map(s => skills[s.id]))} fill="#F4B942" fillOpacity=".85" stroke="#282828" strokeWidth="2.5" strokeLinejoin="round" />
      {SKILLS.map((s, i) => {
        const [x, y] = pt(i, skills[s.id]);
        return <circle key={s.id} cx={x} cy={y} r="5" fill="#F4B9C8" stroke="#282828" strokeWidth="2" />;
      })}
      {big && SKILLS.map((s, i) => {
        const [x, y] = pt(i, 122);
        const anchor = x < cx - 8 ? 'end' : x > cx + 8 ? 'start' : 'middle';
        const yy = i === 0 ? y - 10 : y > cy + 20 ? y + 12 : y + 2;
        return (
          <text key={s.id} x={x} y={yy} textAnchor={anchor} fontSize="15" fontWeight="700" fill="currentColor">
            {s.n}<tspan x={x} dy="19" fontSize="15" fontWeight="900">{skills[s.id]}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

export function Meter({ value, cls = '' }) {
  return (
    <div className={`meter ${cls}`} role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
      <i style={{ width: `${value}%` }} />
    </div>
  );
}
