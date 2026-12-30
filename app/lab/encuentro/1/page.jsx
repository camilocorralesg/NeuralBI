import Shell from '../../../../components/lab/base/Shell';
import PillButton from '../../../../components/lab/encuentro/PillButton';
import Work from '../../../../components/lab/encuentro/work/Work';
import CallLabel from '../../../../components/lab/base/CallLabel';

export const metadata = { title: 'Encuentro 1, Manos a la obra' };

export default function Page() {
  return <Shell active={1} action={<PillButton small href="/#contact"><CallLabel /></PillButton>}><Work /></Shell>;
}
