import Layout from "@/components/Layout";
import { PageTitle, SectionTitle } from "@/components/ui/Typography";
import { CalendarDays, Stethoscope, Users } from "lucide-react";
import StatCard, { StatGrid } from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { getAdminStats } from "@/services/adminService";

// Screen 16 - Admin dashboard
export default function AdminDashboard() {
  const { data, loading, error } = useFetch(getAdminStats);
  const columns = [
    { header: "Metric", key: "metric" },
    { header: "Count", key: "count", className: "text-center tabular-nums" },
  ];
  return (
    <Layout title="Admin - Dashboard">
      <PageTitle>Overview</PageTitle>
      <Alert>{error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <>
          <StatGrid>
            <StatCard label="Doctors" icon={Stethoscope} tone="brand" value={data.doctors} />
            <StatCard label="Patients" icon={Users} tone="sky" value={data.patients} />
            <StatCard
              label="Today"
              icon={CalendarDays}
              tone="brand"
              value={data.today_appointments}
            />
          </StatGrid>
          <SectionTitle>Daily Report</SectionTitle>
          <div className="max-w-md">
            <DataTable columns={columns} rows={data.daily_report} rowKey="metric" />
          </div>
        </>
      )}
    </Layout>
  );
}
