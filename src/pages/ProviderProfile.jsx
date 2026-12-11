import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Field, Spinner, SubmitButton } from '../components/ui';
import useAsync from '../hooks/useAsync';
import { providerService } from '../services';
import { errorMessage } from '../services/api';
import { CATEGORIES } from '../utils/helpers';

const EMPTY = { businessName: '', category: '', bio: '', state: '', city: '' };

export default function ProviderProfile() {
  const navigate = useNavigate();
  const { data, loading, status } = useAsync(() => providerService.getProfile(), []);
  const exists = !!data && status === 200;
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data[k] || ''])));
  }, [data]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.businessName.trim()) errs.businessName = 'Enter your business or trading name.';
    if (!form.category) errs.category = 'Choose your main trade.';
    if (!form.state.trim()) errs.state = 'Enter your state.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true); setApiError(''); setSaved(false);
    try {
      await (exists ? providerService.updateProfile(form) : providerService.createProfile(form));
      setSaved(true);
      if (!exists) navigate('/dashboard');
    } catch (err) { setApiError(errorMessage(err)); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner className="h-7 w-7 text-adire-700" /></div>;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link to="/dashboard" className="text-sm font-medium text-adire-700">Back to dashboard</Link>
      <h1 className="mt-2 text-3xl font-extrabold">{exists ? 'Edit your profile' : 'Create your profile'}</h1>
      <form onSubmit={submit} noValidate className="card mt-6 space-y-4 p-6">
        <Alert>{apiError}</Alert>
        <Alert tone="ok">{saved && 'Profile saved.'}</Alert>
        <Field label="Business name" value={form.businessName} error={errors.businessName} onChange={set('businessName')} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Main trade</span>
          <select className="input" value={form.category} onChange={set('category')}>
            <option value="">Choose a trade</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.category && <span className="mt-1 block text-xs text-red-600">{errors.category}</span>}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="State" value={form.state} error={errors.state} onChange={set('state')} />
          <Field label="City" value={form.city} onChange={set('city')} />
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">About you</span>
          <textarea rows={4} className="input" value={form.bio} onChange={set('bio')} placeholder="What you make or fix, and how long you've been doing it." />
        </label>
        <SubmitButton loading={saving}>{exists ? 'Save changes' : 'Create profile'}</SubmitButton>
      </form>
    </div>
  );
}
