import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import PillButton from '../../../../../components/lab/encuentro/PillButton';
import DiscsPage from '../../../../../components/lab/encuentro/questions/DiscsPage';

export const metadata = { title: 'Encuentro, preguntas 1, Cuatro discos' };

export default function Page() {
  return <Shell section="questions" active={1} here={['protocol', 'arsenal', 'integrations', 'verticals', 'results']} action={<PillButton small href="/#contact"><CallLabel /></PillButton>}><DiscsPage /></Shell>;
}
