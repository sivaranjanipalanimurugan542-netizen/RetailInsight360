import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getHomeRouteForRole, useAuth } from '../context/AuthContext';

export function UnauthorizedPage() {
  const { user } = useAuth();
  const homePath = user ? getHomeRouteForRole(user.role) : '/login';

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Access Denied (403)</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your current role ({user?.role ?? 'Guest'}) does not have permission to view this page.
        </p>
        <div className="mt-6">
          <Link
            to={homePath}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to your dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
