import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import PillButton from '../../../../../components/lab/encuentro/PillButton';
import Fields from '../../../../../components/lab/encuentro/services/fields/Fields';

export const metadata = { title: 'Encuentro, servicios 1, Cuatro campos' };

export default function Page() {
  return <Shell section="services" active={1} here={['protocol', 'arsenal']} action={<PillButton small href="/#contact"><CallLabel /></PillButton>}><Fields /></Shell>;
}
