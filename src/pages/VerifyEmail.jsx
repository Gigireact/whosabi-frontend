import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthShell from './AuthShell';
import { Alert } from '../components/ui';
import { authService } from '../services';
import { errorMessage } from '../services/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();

  const token = params.get('token');
  const email = params.get('email');

  const [status, setStatus] = useState(token ? 'verifying' : 'waiting');
  const [error, setError] = useState('');

  const verificationStarted = useRef(false);

  useEffect(() => {
    if (!token || verificationStarted.current) return;

    verificationStarted.current = true;

    const verify = async () => {
      try {
        await authService.verifyEmail({ token });
        setStatus('success');
      } catch (err) {
        setError(errorMessage(err));
        setStatus('error');
      }
    };

    verify();
  }, [token]);

  if (status === 'verifying') {
    return (
      <AuthShell
        title="Verifying your email"
        subtitle="Please wait while we confirm your email address."
      >
        <p className="text-center text-sm text-ink/60">
          This should only take a moment...
        </p>
      </AuthShell>
    );
  }

  if (status === 'success') {
    return (
      <AuthShell
        title="Email verified!"
        subtitle="Your WhoSabi account is ready. You can now log in."
      >
        <Link to="/login" className="btn btn-primary block w-full text-center">
          Log in
        </Link>
      </AuthShell>
    );
  }

  if (status === 'error') {
    return (
      <AuthShell
        title="Verification failed"
        subtitle="We couldn't verify your email address."
      >
        <Alert>{error}</Alert>

        <Link
          to="/login"
          className="btn btn-primary mt-4 block w-full text-center"
        >
          Go to login
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Check your email"
      subtitle="We've sent you a verification link. Open the email and click the Verify Email button to activate your account."
    >
      <Alert>
        {email
          ? `A verification link was sent to ${email}.`
          : 'Check your inbox for your verification link.'}
      </Alert>

      <p className="mt-4 text-center text-sm text-ink/60">
        Already verified your email?
      </p>

      <Link
        to="/login"
        className="btn btn-primary mt-4 block w-full text-center"
      >
        Go to login
      </Link>
    </AuthShell>
  );
}
