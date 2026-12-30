import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import PillButton from '../../../../../components/lab/encuentro/PillButton';
import Light from '../../../../../components/lab/encuentro/phases/light/Light';

export const metadata = { title: 'Encuentro, fases 1, Plano, obra y luz' };

export default function Page() {
  return <Shell section="phases" active={1} here={['protocol']} action={<PillButton small href="/#contact"><CallLabel /></PillButton>}><Light /></Shell>;
}
