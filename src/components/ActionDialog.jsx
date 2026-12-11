import { useEffect, useState } from 'react';
import { Alert, Spinner } from './ui';
import { errorMessage } from '../services/api';

/**
 * In-page replacement for window.confirm / window.prompt.
 * fields: [{ name, label, type: 'text' | 'textarea' | 'select', options: [{value,label}], required }]
 */
export default function ActionDialog({ title, body, fields = [], confirmLabel = 'Confirm', danger = false, onSubmit, onClose }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  const submit = async (e) => {
    e.preventDefault();
    const missing = fields.find((f) => f.required && !String(values[f.name]).trim());
    if (missing) return setError(`${missing.label} is required.`);
    setBusy(true); setError('');
    try {
      const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
      await onSubmit(trimmed);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form role="dialog" aria-modal="true" aria-label={title} onSubmit={submit} noValidate className="card w-full max-w-md animate-rise space-y-4 p-6">
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          {body && <p className="mt-1 text-sm text-ink/60">{body}</p>}
        </div>
        <Alert>{error}</Alert>
        {fields.map((f) => (
          <label key={f.name} className="block">
            <span className="mb-1.5 block text-sm font-medium">{f.label}{!f.required && <span className="text-ink/40"> (optional)</span>}</span>
            {f.type === 'select' ? (
              <select className="input" value={values[f.name]} onChange={set(f.name)} autoFocus={fields[0] === f}>
                <option value="">Choose one</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea rows={3} className="input" value={values[f.name]} onChange={set(f.name)} autoFocus={fields[0] === f} />
            ) : (
              <input className="input" value={values[f.name]} onChange={set(f.name)} autoFocus={fields[0] === f} />
            )}
          </label>
        ))}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" disabled={busy} className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}>
            {busy && <Spinner className="h-4 w-4" />} {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
