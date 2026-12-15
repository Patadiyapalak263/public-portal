import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span>
            &copy; {year} <strong className="font-semibold text-slate-700">FundedSpark</strong> &middot; BrainyBeam Technologies
          </span>
        </div>

        <div className="flex items-center gap-5">
          <Link to="/login" className="hover:text-slate-900 transition-colors">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-slate-900 transition-colors">
            Register
          </Link>
          <Link to="/forgot-password" className="hover:text-slate-900 transition-colors">
            Password Recovery
          </Link>
        </div>
      </div>
    </footer>
  );
}
