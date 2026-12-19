// AI career simulator. Four phases kept in state.sim.ph: select → intro → task → result.
import { useAppState } from '../../context/AppStateContext.jsx';
import SimSelect from './SimSelect.jsx';
import SimIntro from './SimIntro.jsx';
import SimTask from './SimTask.jsx';
import SimResult from './SimResult.jsx';

export default function Simulator() {
  const { state } = useAppState();
  const ph = state.sim.ph;
  if (ph === 'intro') return <SimIntro />;
  if (ph === 'task') return <SimTask />;
  if (ph === 'result') return <SimResult />;
  return <SimSelect />;
}
