import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import BlueprintPage from '../../../../../components/lab/encuentro/blueprint/BlueprintPage';
import PillButton from '../../../../../components/lab/encuentro/PillButton';

export const metadata = { title: 'Encuentro, en lugar de resultados 1, El blueprint' };

export default function Page() {
  return <Shell section="instead" active={1} here={['protocol', 'arsenal', 'integrations', 'verticals', 'contact']} action={<PillButton small href="#contact"><CallLabel /></PillButton>}><BlueprintPage /></Shell>;
}
