import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';

export default function Dashboard() {
  const { user, token, logout, verifySession } = useAuth();
  const navigate = useNavigate();

  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleVerifySession = async () => {
    setIsVerifying(true);
    setFeedback(null);
    try {
      await verifySession();
      setFeedback({
        variant: 'success',
        message: 'JWT token verified successfully against /api/auth/me.',
      });
    } catch {
      setFeedback({
        variant: 'error',
        message: 'Session verification failed or token expired.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Authenticated Session Active</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-slate-600">
            FundedSpark Week 1 Security Hub &amp; Trader Account Overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            isLoading={isVerifying}
            onClick={handleVerifySession}
          >
            <span className="inline-flex items-center gap-1.5">
              {!isVerifying && <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              Verify Session
            </span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
          >
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              Session Info
            </span>
          </Button>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            <span className="inline-flex items-center gap-1.5">
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout
            </span>
          </Button>
        </div>
      </div>

      {feedback && (
        <Alert
          variant={feedback.variant}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Account Profile</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="flex items-center gap-2 text-slate-500">
                <User className="h-4 w-4" aria-hidden="true" />
                Name
              </dt>
              <dd className="font-medium text-slate-900">{user?.name}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email
              </dt>
              <dd className="font-medium text-slate-900">{user?.email}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="flex items-center gap-2 text-slate-500">
                <Globe className="h-4 w-4" aria-hidden="true" />
                Country
              </dt>
              <dd className="font-medium text-slate-900">{user?.country}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-slate-500">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Role
              </dt>
              <dd className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-indigo-700">
                {user?.role}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Security Controls</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Your JWT bearer token is stored in <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">localStorage</code> and validated automatically when the page refreshes.
          </p>
          <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
            <p>
              <span className="font-semibold text-slate-800">User ID:</span>{' '}
              <span className="font-mono">{user?.id}</span>
            </p>
            <p>
              <span className="font-semibold text-slate-800">Token Expiry:</span> 24 hours
            </p>
            <p>
              <span className="font-semibold text-slate-800">Token Preview:</span>{' '}
              <span className="font-mono">
                {token ? `${token.slice(0, 20)}...${token.slice(-10)}` : 'None'}
              </span>
            </p>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="JWT Session Details"
        footer={
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-3">
          <p>
            Your active session is authenticated using a signed JSON Web Token with a 24-hour validity window.
          </p>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs break-all text-slate-700">
            {token}
          </div>
        </div>
      </Modal>
    </div>
  );
}
