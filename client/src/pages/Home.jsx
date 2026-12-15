import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  KeyRound,
  Lock,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { getHealthRequest } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const [health, setHealth] = useState({ status: 'checking', timestamp: null });

  useEffect(() => {
    let active = true;

    getHealthRequest()
      .then((data) => {
        if (active) {
          setHealth({ status: data?.status || 'ok', timestamp: data?.timestamp || null });
        }
      })
      .catch(() => {
        if (active) {
          setHealth({ status: 'offline', timestamp: null });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>BrainyBeam Technologies &middot; Week 1 Security Hub</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            FundedSpark Public Portal
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            A modern fintech onboarding and authentication gateway engineered for FundedSpark traders and administrators. Built with MongoDB Atlas, Express, JWT session security, and React.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
              >
                <span>Open Security Hub ({user?.name})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
                >
                  <span>Create Trader Account</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <span>Sign in</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Platform Status
                </p>
                <h2 className="text-lg font-bold text-slate-900">
                  Authentication & API Core
                </h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  health.status === 'ok'
                    ? 'bg-emerald-50 text-emerald-700'
                    : health.status === 'checking'
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                {health.status === 'ok'
                  ? 'API Online'
                  : health.status === 'checking'
                  ? 'Checking...'
                  : 'API Offline'}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Bcrypt Password Security</p>
                  <p className="text-xs text-slate-600">
                    10 salt rounds applied prior to persistence; hashes are excluded from responses.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">24-Hour JWT Sessions</p>
                  <p className="text-xs text-slate-600">
                    Signed bearer tokens verified on protected endpoints and persisted across reloads.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Role-Controlled Registration</p>
                  <p className="text-xs text-slate-600">
                    Public sign-ups default strictly to trader accounts; admin roles remain protected.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
