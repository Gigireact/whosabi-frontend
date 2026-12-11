import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from './AuthShell';
import { Alert, Field, SubmitButton } from '../components/ui';
import { authService } from '../services';
import { errorMessage } from '../services/api';
import { isEmail } from '../utils/helpers';

const ROLES = [['client', 'I need a service'], ['provider', 'I offer a service']];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter your full name.';
    if (!isEmail(form.email)) errs.email = 'Enter a valid email address.';
    if (form.password.length < 8) errs.password = 'Use at least 8 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true); setApiError('');
    try {
      await authService.register(form);
      navigate(`/verify-email?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      setApiError(errorMessage(err));
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Takes under a minute.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Alert>{apiError}</Alert>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
          {ROLES.map(([v, l]) => (
            <button type="button" key={v} role="radio" aria-checked={form.role === v} onClick={() => setForm({ ...form, role: v })}
              className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${form.role === v ? 'border-adire-600 bg-adire-50 text-adire-700' : 'border-adire-100 hover:border-adire-600'}`}>{l}</button>
          ))}
        </div>
        <Field label="Full name" autoComplete="name" value={form.name} error={errors.name} onChange={set('name')} />
        <Field label="Email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={set('email')} />
        <Field label="Password" type="password" autoComplete="new-password" value={form.password} error={errors.password} onChange={set('password')} />
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>
      <p className="mt-5 text-center text-sm text-ink/60">Already registered? <Link className="font-semibold text-adire-700" to="/login">Log in</Link></p>
    </AuthShell>
  );
}
