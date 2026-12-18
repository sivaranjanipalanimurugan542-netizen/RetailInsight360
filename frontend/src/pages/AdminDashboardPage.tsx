import { DashboardLayout } from '../components/DashboardLayout';
import { DashboardOverview } from '../components/DashboardOverview';

export function AdminDashboardPage() {
  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="System administration, governance, and full framework overview"
    >
      <DashboardOverview scope="admin" />
    </DashboardLayout>
  );
}
