import { DashboardLayout } from '../components/DashboardLayout';
import { DashboardOverview } from '../components/DashboardOverview';

export function ManagerDashboardPage() {
  return (
    <DashboardLayout
      title="Manager Business Dashboard"
      subtitle="Retail operational, sales, financial, and inventory performance workspace"
    >
      <DashboardOverview scope="manager" />
    </DashboardLayout>
  );
}
