import { useCallback, useState } from 'react';

const FIELDS = ['name', 'email', 'message'];
const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
/** How many letters each answer takes, more or less: what the symbol fills up with. */
const LONG = { name: 14, email: 20, message: 60 };

/**
 * The form of the page: what is written, what is missing and what became of it. It goes to `/api/lead`, that
 * keeps it in Zoho CRM. `state` is 'edit', 'sending', 'sent' or 'failed'.
 */
export default function useLead(errors) {
  const [values, setValues] = useState({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState({});
  const [state, setState] = useState('edit');
  const [problem, setProblem] = useState('');

  const missing = (field) => {
    if (!values[field].trim()) return errors[`${field}Required`];
    return field === 'email' && !isEmail(values.email) ? errors.emailInvalid : '';
  };
  const shareOf = (field) => {
    const long = values[field].trim().length / LONG[field];
    if (missing(field)) return Math.min(long, 1) * 0.86;
    return field === 'message' ? Math.min(0.4 + long * 0.6, 1) : 1;
  };
  const write = useCallback((field, value) => setValues((was) => ({ ...was, [field]: value })), []);
  const leave = useCallback((field) => setTouched((was) => ({ ...was, [field]: true })), []);
  const again = useCallback(() => { setValues({ name: '', email: '', message: '' }); setTouched({}); setState('edit'); setProblem(''); }, []);

  /** Sends it, if nothing is missing. Gives back the first field that is not right, or nothing. */
  const send = async () => {
    if (state === 'sending') return null;
    setTouched({ name: true, email: true, message: true });
    const wrong = FIELDS.find(missing);
    if (wrong) return wrong;
    setState('sending');
    setProblem('');
    try {
      // fetch does not add the base path the way the router does.
      const answer = await fetch('/NeuralBI/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const data = await answer.json();
      if (answer.ok && data.success) { setState('sent'); return null; }
      setProblem(data.error || errors.submitFailed);
    } catch {
      setProblem(errors.networkError);
    }
    setState('failed');
    return null;
  };

  return { values, state, problem, write, leave, send, again, share: FIELDS.reduce((sum, field) => sum + shareOf(field), 0) / FIELDS.length, wrong: (field) => (touched[field] ? missing(field) : '') };
}
