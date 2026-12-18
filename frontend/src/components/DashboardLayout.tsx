import {
  Activity,
  BarChart3,
  Building2,
  Database,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

interface NavItem {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'admin-dashboard',
    label: 'Admin Dashboard',
    to: '/admin/dashboard',
    icon: LayoutDashboard,
    badge: 'M1',
    roles: ['Admin'],
  },
  {
    id: 'manager-dashboard',
    label: 'Business Dashboard',
    to: '/manager/dashboard',
    icon: LayoutDashboard,
    badge: 'M1',
    roles: ['Manager'],
  },
  {
    id: 'stores',
    label: 'Manage Stores',
    to: '/admin/modules/stores',
    icon: Building2,
    badge: 'Planned',
    roles: ['Admin'],
  },
  {
    id: 'datasets',
    label: 'Manage Datasets',
    to: '/admin/modules/datasets',
    icon: Database,
    badge: 'Planned',
    roles: ['Admin'],
  },
  {
    id: 'sales',
    label: 'Sales Analytics',
    to: '/shared/modules/sales',
    icon: TrendingUp,
    badge: 'Planned',
    roles: ['Admin', 'Manager'],
  },
  {
    id: 'financial',
    label: 'Financial Analytics',
    to: '/shared/modules/financial',
    icon: BarChart3,
    badge: 'Planned',
    roles: ['Admin', 'Manager'],
  },
  {
    id: 'inventory',
    label: 'Inventory Analytics',
    to: '/shared/modules/inventory',
    icon: Package,
    badge: 'Planned',
    roles: ['Admin', 'Manager'],
  },
  {
    id: 'operations',
    label: 'Operational Performance',
    to: '/shared/modules/operations',
    icon: Activity,
    badge: 'Planned',
    roles: ['Admin', 'Manager'],
  },
  {
    id: 'reports',
    label: 'Reports & Exports',
    to: '/shared/modules/reports',
    icon: FileBarChart2,
    badge: 'Planned',
    roles: ['Admin', 'Manager'],
  },
  {
    id: 'users',
    label: 'Manage Users',
    to: '/admin/modules/users',
    icon: Users,
    badge: 'Planned',
    roles: ['Admin'],
  },
  {
    id: 'settings',
    label: 'System Settings',
    to: '/admin/modules/settings',
    icon: Settings,
    badge: 'Planned',
    roles: ['Admin'],
  },
];

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function DashboardLayout({ title, subtitle, children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">RetailBI</p>
            <p className="text-[11px] text-slate-500 leading-tight">Performance Framework</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace Navigation
        </p>
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const resolvedTo =
            item.to.startsWith('/shared/') && user
              ? `${user.role === 'Admin' ? '/admin' : '/manager'}${item.to.replace('/shared', '')}`
              : item.to;

          return (
            <NavLink
              key={item.id}
              to={resolvedTo}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    item.badge === 'M1'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4 space-y-3 bg-slate-50/70">
        {user && (
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200">
                <ShieldCheck className="h-3 w-3 text-indigo-600" />
                {user.role}
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-68 lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-50 w-72 max-w-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-semibold text-slate-900">
                {title}
              </h1>
              {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user && (
              <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                <span className="text-xs font-medium text-slate-700">{user.name}</span>
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-100">
                  {user.role}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
