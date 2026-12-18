import { ArrowLeft, Layers } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { getHomeRouteForRole, useAuth } from '../context/AuthContext';

const MODULE_TITLES: Record<string, { title: string; moduleNumber: number; description: string }> = {
  stores: {
    title: 'Store Management',
    moduleNumber: 2,
    description: 'Store hierarchy, regional branches, and store performance profiles.',
  },
  datasets: {
    title: 'Dataset Management',
    moduleNumber: 3,
    description: 'Retail transaction ingestion, validation, and data pipeline controls.',
  },
  sales: {
    title: 'Sales Analytics',
    moduleNumber: 4,
    description: 'Revenue trends, category mix, and store-by-store sales performance.',
  },
  financial: {
    title: 'Financial Analytics',
    moduleNumber: 5,
    description: 'Gross margin, operating expenses, EBITDA, and profitability tracking.',
  },
  inventory: {
    title: 'Inventory Analytics',
    moduleNumber: 6,
    description: 'Stock turnover, stockout risk, and replenishment efficiency metrics.',
  },
  operations: {
    title: 'Operational Performance',
    moduleNumber: 7,
    description: 'Fulfillment SLA, staff productivity, and store execution scorecards.',
  },
  reports: {
    title: 'Reports & Exports',
    moduleNumber: 8,
    description: 'Scheduled executive summaries and downloadable BI performance reports.',
  },
  users: {
    title: 'User Management',
    moduleNumber: 9,
    description: 'Account provisioning, role assignment, and access audit controls.',
  },
  settings: {
    title: 'System Settings',
    moduleNumber: 10,
    description: 'KPI thresholds, fiscal calendar settings, and platform configuration.',
  },
};

export function ModulePlaceholderPage() {
  const { moduleId = '' } = useParams();
  const { user } = useAuth();
  const homePath = user ? getHomeRouteForRole(user.role) : '/login';
  const info = MODULE_TITLES[moduleId] || {
    title: 'Upcoming Module',
    moduleNumber: 2,
    description: 'This module is reserved for a subsequent implementation milestone.',
  };

  return (
    <DashboardLayout
      title={info.title}
      subtitle={`Module ${info.moduleNumber} — Placeholder Route`}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs max-w-2xl">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
          <Layers className="h-5 w-5" />
        </div>
        <span className="mt-4 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          Module {info.moduleNumber} Placeholder
        </span>
        <h2 className="mt-2 text-xl font-semibold text-slate-900">{info.title}</h2>
        <p className="mt-2 text-sm text-slate-600">{info.description}</p>
        <p className="mt-3 text-xs text-slate-500">
          Per Module 1 scope, this navigation route is protected by authentication and role-based
          authorization, while full module functionality will be implemented in later phases.
        </p>
        <div className="mt-6">
          <Link
            to={homePath}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
