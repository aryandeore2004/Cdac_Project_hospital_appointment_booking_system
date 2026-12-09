import Layout from "@/components/Layout";
import { PageTitle, SectionTitle } from "@/components/ui/Typography";
import { CircleCheck, ListOrdered, UserCheck } from "lucide-react";
import StatCard, { StatGrid } from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { getReceptionistStats } from "@/services/adminService";
import { POLL_MS } from "@/config";
import { fmtClock, tokenCode } from "@/utils/format";

// Screen 12 - Receptionist dashboard
export default function ReceptionistDashboard() {
  const { data, loading, error } = useFetch(getReceptionistStats, [], POLL_MS);

  const columns = [
    { header: "Token", render: (r) => tokenCode(r.token_number) },
    { header: "Patient", key: "patient_name" },
    { header: "Doctor", key: "doctor_name" },
    { header: "Time", render: (r) => fmtClock(r.check_in_time) },
  ];

  return (
    <Layout title="Receptionist - Dashboard">
      <PageTitle>Welcome, Receptionist</PageTitle>
      <Alert>{error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <>
          <StatGrid>
            <StatCard label="Checked-in" icon={UserCheck} tone="brand" value={data.checked_in} />
            <StatCard label="In Queue" icon={ListOrdered} tone="amber" value={data.in_queue} />
            <StatCard label="Completed" icon={CircleCheck} tone="emerald" value={data.completed} />
          </StatGrid>
          <SectionTitle>Recent Check-ins</SectionTitle>
          <DataTable
            columns={columns}
            rows={data.recent_checkins}
            rowKey="queue_id"
            empty="No check-ins yet today"
          />
        </>
      )}
    </Layout>
  );
}
