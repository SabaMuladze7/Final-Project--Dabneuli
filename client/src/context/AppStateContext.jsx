import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { START_SKILLS } from '../lib/sim.js';
import { INITIAL_CHAT } from '../data/lectures.js';

const AppStateContext = createContext(null);

// Ready-made results for presenting the skills profile without running a full simulation (?demo).
const DEMO = {
  prev: { crit: 62, crea: 54, emo: 52, logic: 68, comm: 55 },
  skills: { crit: 68, crea: 61, emo: 56, logic: 74, comm: 66 },
  done: { prog: { s: 78, w: 'გუშინ' }, mkt: { s: 65, w: 'ახლახან' } },
  lastSc: { prog: 0, mkt: 1 },
};

function initialState() {
  const s = {
    skills: { ...START_SKILLS }, // 0-100 per skill
    prev: null,                  // skills before the last simulation (dashed line on the radar)
    done: {},                    // { profId: { s: score %, w: when } }
    reg: [],                     // lecture ids the student registered for
    sim: { ph: 'select' },       // simulator: select → intro → task → result
    lastSc: {},                  // last scenario per profession, so "try again" gives a new one
    tab: 'overview',             // skills page tab
    filter: 'all',               // mentors page filter
    chat: INITIAL_CHAT,          // lecture room chat (demo, not saved)
  };
  if (new URLSearchParams(window.location.search).has('demo')) Object.assign(s, DEMO);
  return s;
}

// The student's progress while using the site. Like the original, it lives in the browser only.
export function AppStateProvider({ children }) {
  const [state, setState] = useState(initialState);
  // update(s => newState): always builds a new object from the latest state
  const update = useCallback(fn => setState(s => fn(s)), []);
  const value = useMemo(() => ({ state, update }), [state, update]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export const useAppState = () => useContext(AppStateContext);
