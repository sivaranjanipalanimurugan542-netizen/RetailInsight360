import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Mail,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError, dashboardApi } from '../services/api';
import type { DashboardResponseData } from '../types/auth';

interface DashboardOverviewProps {
  scope: 'admin' | 'manager';
}

export function DashboardOverview({ scope }: DashboardOverviewProps) {
  const { token, user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    async function loadDashboard() {
      setIsLoading(true);
      setError(null);
      try {
        const data =
          scope === 'admin'
            ? await dashboardApi.getAdminDashboard(token as string)
            : await dashboardApi.getManagerDashboard(token as string);
        if (!cancelled) {
          setDashboardData(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Failed to load dashboard details.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [scope, token]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 flex items-start gap-3 text-sm text-red-700">
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Unable to load dashboard</p>
          <p className="mt-1">{error}</p>
        </div>
      </div>
    );
  }

  const activeUser = dashboardData?.user || user;
  const modules = dashboardData?.modules || [];
  const basePath = scope === 'admin' ? '/admin' : '/manager';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Module 1 Active — Authenticated Session
            </span>
            <h2 className="mt-3 text-xl sm:text-2xl font-semibold text-slate-900">
              {dashboardData?.welcomeMessage || `Welcome back, ${activeUser?.name}`}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {scope === 'admin'
                ? 'You have full administrative access to the Retail Performance Evaluation Framework.'
                : 'You have operational and analytical access to the Business Intelligence Dashboard.'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-right shrink-0">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Active Workspace
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              {scope === 'admin' ? 'Admin Control Center' : 'Manager Business Portal'}
            </p>
          </div>
        </div>
      </section>

      {/* User & Role Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <UserCheck className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900">User Information</h3>
          </div>
          {activeUser && (
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500">Full Name</dt>
                <dd className="font-medium text-slate-900">{activeUser.name}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </dt>
                <dd className="font-medium text-slate-900">{activeUser.email}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500">Account Status</dt>
                <dd>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200 capitalize">
                    {activeUser.status}
                  </span>
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  User ID
                </dt>
                <dd className="font-mono text-xs text-slate-700">#{activeUser.id}</dd>
              </div>
            </dl>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Shield className="h-5 w-5 text-indigo-600" />
              <h3 className="text-base font-semibold text-slate-900">Role &amp; Permissions</h3>
            </div>
            {activeUser && (
              <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 border border-indigo-100">
                {activeUser.role}
              </span>
            )}
          </div>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeUser?.permissions.map((permission) => (
              <li
                key={permission}
                className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{permission}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Module Placeholders */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <FolderKanban className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Framework Modules Roadmap
              </h3>
              <p className="text-xs text-slate-500">
                Module 1 is live. Modules 2–10 are registered as navigation placeholders.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const isActiveModule = mod.status === 'active';
            const targetPath = isActiveModule
              ? `${basePath}/dashboard`
              : `${basePath}/modules/${mod.id}`;

            return (
              <Link
                key={mod.id}
                to={targetPath}
                className={`group rounded-lg border p-4 transition-colors ${
                  isActiveModule
                    ? 'border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    Module {mod.moduleNumber}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      isActiveModule
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isActiveModule ? 'Active' : 'Placeholder'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                  {mod.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {isActiveModule
                    ? 'Authentication, session persistence, and role authorization.'
                    : 'Scheduled for upcoming implementation phase.'}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
