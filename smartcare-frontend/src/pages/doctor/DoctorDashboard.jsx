import Layout from "@/components/Layout";
import { PageTitle, SectionTitle } from "@/components/ui/Typography";
import { CalendarDays, CircleCheck, Hourglass } from "lucide-react";
import StatCard, { StatGrid } from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { doctorAppointments } from "@/services/appointmentService";
import { fmtTime, tokenCode, todayISO } from "@/utils/format";

// Screen 08 - Doctor dashboard
export default function DoctorDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(
    () => doctorAppointments(user.doctor_id, todayISO()),
    [user.doctor_id],
  );
  const list = (data || []).filter((a) => a.status !== "CANCELLED");

  const columns = [
    { header: "Time", render: (a) => fmtTime(a.start_time) },
    { header: "Patient", key: "patient_name" },
    { header: "Token", render: (a) => tokenCode(a.token_number) },
    {
      header: "Status",
      render: (a) => <StatusBadge status={a.queue_status === "IN_ROOM" ? "IN_ROOM" : a.status} />,
    },
  ];

  return (
    <Layout title="Doctor - Dashboard">
      <PageTitle>Welcome, {user.name}</PageTitle>
      <Alert>{error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <>
          <StatGrid>
            <StatCard label="Today" icon={CalendarDays} tone="brand" value={list.length} />
            <StatCard
              label="Completed"
              icon={CircleCheck}
              tone="emerald"
              value={list.filter((a) => a.status === "COMPLETED").length}
            />
            <StatCard
              label="Pending"
              icon={Hourglass}
              tone="amber"
              value={list.filter((a) => ["BOOKED", "CHECKED_IN"].includes(a.status)).length}
            />
          </StatGrid>
          <SectionTitle>Today&apos;s Schedule</SectionTitle>
          <DataTable
            columns={columns}
            rows={list}
            rowKey="appointment_id"
            empty="No appointments today"
          />
        </>
      )}
    </Layout>
  );
}
