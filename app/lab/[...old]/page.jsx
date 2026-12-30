import { redirect } from 'next/navigation';

/** The lab's earlier addresses: the opening that became «Encuentro» leads to it, and the ones of the prototypes that are gone, to the index. */
const KEPT = { 'heroes/22': '/lab/encuentro/1' };

export default async function OldAddress({ params }) {
  const { old } = await params;
  redirect(KEPT[old.join('/')] ?? '/lab');
}
