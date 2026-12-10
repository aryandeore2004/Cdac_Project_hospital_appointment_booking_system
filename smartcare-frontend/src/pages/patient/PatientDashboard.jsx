import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import { PageSubtitle, PageTitle } from "@/components/ui/Typography";
import {
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CircleCheck,
  CircleX,
  Clock,
  Ticket,
} from "lucide-react";
import Layout from "@/components/Layout";
import StatCard, { StatGrid } from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { myAppointments } from "@/services/appointmentService";
import { firstName, fmtDate, fmtTime } from "@/utils/format";

const UPCOMING = ["BOOKED", "CHECKED_IN"];

// Screen 03 - Patient dashboard
// Provides an overview of appointment activity and quick access to patient actions.
export default function PatientDashboard() {
  // Retrieve the authenticated user's information from the global auth context
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(myAppointments);
    // Normalize the API response to an empty array to safely handle missing data.
  const list = data || [];
  const upcoming = list.filter((a) => UPCOMING.includes(a.status));
  const next = upcoming[0]; // list is sorted by date/time ascending

  return (
    <Layout title="Patient - Dashboard">
      <PageTitle>Welcome, {firstName(user.name)}!</PageTitle>
      <PageSubtitle>Here is a summary of your appointments.</PageSubtitle>
      <Alert>{error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <>
          <StatGrid>
            <StatCard label="Upcoming" icon={CalendarClock} tone="sky" value={upcoming.length} />
            <StatCard
              label="Completed"
              icon={CircleCheck}
              tone="emerald"
              value={list.filter((a) => a.status === "COMPLETED").length}
            />
            <StatCard
              label="Cancelled"
              icon={CircleX}
              tone="rose"
              value={list.filter((a) => a.status === "CANCELLED").length}
            />
          </StatGrid>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
            <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-5 py-3 text-sm font-semibold text-fg">
              <CalendarClock className="size-4 text-brand-600" aria-hidden="true" />
              Next appointment
            </div>
            {next ? (
              // Upcoming appointment exists: display its details and queue navigation.
              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="min-w-0 space-y-3">
                  <div>
                    <p className="text-xl font-semibold tracking-tight text-fg">
                      {next.doctor_name}
                    </p>
                    <p className="text-sm text-muted">{next.department_name}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-4 text-muted" aria-hidden="true" />
                      {fmtDate(next.appointment_date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-muted" aria-hidden="true" />
                      {fmtTime(next.start_time)}
                    </span>
                    <StatusBadge status={next.status} />
                  </div>
                </div>
                  {/* Redirect the patient to the live queue status screen. */}
                <Button variant="primary" onClick={() => navigate("/patient/queue")}>
                  <Ticket className="size-4" aria-hidden="true" />
                  View queue
                </Button>
              </div>
            ) : (
          // Empty state: guide patients to book their first or next appointment.
              <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                <p className="text-sm text-muted">You have no upcoming appointments.</p>
                <Button variant="primary" onClick={() => navigate("/patient/book")}>
                  <CalendarPlus className="size-4" aria-hidden="true" />
                  Book an appointment
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
