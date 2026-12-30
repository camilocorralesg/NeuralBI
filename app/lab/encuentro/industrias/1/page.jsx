import CallLabel from '../../../../../components/lab/base/CallLabel';
import Shell from '../../../../../components/lab/base/Shell';
import PillButton from '../../../../../components/lab/encuentro/PillButton';
import Industries from '../../../../../components/lab/encuentro/sectors/story/Story';

export const metadata = { title: 'Encuentro, industrias 1, Un caso' };

export default function Page() {
  return <Shell section="industries" active={1} here={['protocol', 'arsenal', 'integrations', 'verticals']} action={<PillButton small href="/#contact"><CallLabel /></PillButton>}><Industries /></Shell>;
}
