import { useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext.jsx';
import { randomScenario } from './sim.js';

// "Try this profession": opens its intro in the simulator with a fresh scenario.
export function useStartProfession() {
  const { update } = useAppState();
  const navigate = useNavigate();
  return id => {
    update(s => ({ ...s, sim: { ph: 'intro', p: id, sc: randomScenario(id, s.lastSc[id]) } }));
    navigate('/simulator');
    window.scrollTo(0, 0);
  };
}
