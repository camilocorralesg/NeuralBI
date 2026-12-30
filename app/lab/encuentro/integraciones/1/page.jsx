import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import Calm from '../../../../../components/lab/encuentro/integrations/calm/Calm';
import PillButton from '../../../../../components/lab/encuentro/PillButton';

export const metadata = { title: 'Encuentro, integraciones 1, Horizonte' };

export default function Page() {
  return <Shell section="integrations" active={1} here={['protocol', 'arsenal', 'integrations']} action={<PillButton small href="/#contact"><CallLabel /></PillButton>}><Calm /></Shell>;
}
