import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthShell from './AuthShell';
import { Alert, Field, SubmitButton } from '../components/ui';
import { authService } from '../services';
import { errorMessage } from '../services/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get('email') || '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !code.trim()) return setError('Enter your email and the code we sent you.');
    setLoading(true); setError('');
    try {
      await authService.verifyEmail({ email, code: code.trim() });
      setDone(true);
    } catch (err) { setError(errorMessage(err)); } finally { setLoading(false); }
  };

  if (done)
    return (
      <AuthShell title="Email verified" subtitle="Your account is ready.">
        <Link to="/login" className="btn btn-primary w-full">Log in</Link>
      </AuthShell>
    );

  return (
    <AuthShell title="Check your email" subtitle="Enter the verification code we sent you.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Alert>{error}</Alert>
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Verification code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
        <SubmitButton loading={loading}>Verify email</SubmitButton>
      </form>
    </AuthShell>
  );
}
