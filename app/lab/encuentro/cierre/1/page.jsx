import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import PillButton from '../../../../../components/lab/encuentro/PillButton';
import Whole from '../../../../../components/lab/encuentro/Whole';

export const metadata = { title: 'Encuentro, cierre 1, Se tocan' };

export default function Page() {
  return <Shell section="closing" active={1} here={['protocol', 'arsenal', 'integrations', 'verticals', 'results', 'contact']} action={<PillButton small href="#contact"><CallLabel /></PillButton>}><Whole /></Shell>;
}
