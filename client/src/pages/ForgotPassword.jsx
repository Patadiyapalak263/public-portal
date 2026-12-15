import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import FormCard from '../components/common/FormCard';
import Input from '../components/common/Input';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [showUnavailableNotice, setShowUnavailableNotice] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setEmailError('Email is required');
      setShowUnavailableNotice(false);
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailError('Please enter a valid email address');
      setShowUnavailableNotice(false);
      return;
    }

    setEmailError('');
    setShowUnavailableNotice(true);
  };

  return (
    <div className="flex min-h-[calc(100vh-8.5rem)] items-center justify-center px-4 py-12 sm:px-6">
      <FormCard
        icon={KeyRound}
        badge="Week 1 Preview UI"
        title="Password recovery"
        subtitle="Review account recovery availability for your FundedSpark account."
        footer={
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Sign in
            </Link>
            <span className="text-slate-300">|</span>
            <Link
              to="/register"
              className="font-semibold text-slate-700 hover:text-slate-900"
            >
              Register
            </Link>
          </div>
        }
      >
        <div className="space-y-4">
          <Alert
            variant="warning"
            title="Password reset service not connected"
            message="Password recovery is not yet connected to a backend service. No password-reset API or email delivery provider is configured in Week 1."
          />

          {showUnavailableNotice && (
            <Alert
              variant="info"
              title="No reset email was sent"
              message={`Automatic recovery for ${email.trim()} is unavailable in Week 1. Please contact your BrainyBeam administrator for manual assistance.`}
              onClose={() => setShowUnavailableNotice(false)}
            />
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              id="forgot-email"
              name="email"
              label="Registered email address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) setEmailError('');
                if (showUnavailableNotice) setShowUnavailableNotice(false);
              }}
              placeholder="trader@example.com"
              autoComplete="email"
              required
              error={emailError}
            />

            <Button type="submit" variant="secondary" size="lg" fullWidth>
              Check Recovery Availability
            </Button>
          </form>
        </div>
      </FormCard>
    </div>
  );
}
