import { useState } from "react";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import { PageTitle } from "@/components/ui/Typography";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import Alert, { Loading } from "@/components/Alert";
import { ConfirmModal } from "@/components/Modal";
import useFetch from "@/hooks/useFetch";
import { myAppointments, cancelAppointment } from "@/services/appointmentService";
import { apptCode, fmtDate, fmtTime, getErrMsg } from "@/utils/format";
// Maps appointment categories to their corresponding backend statuses.
const TABS = {
  Upcoming: ["BOOKED", "CHECKED_IN"],
  Past: ["COMPLETED", "NO_SHOW"],
  Cancelled: ["CANCELLED"],
};

// Screen 06 - My appointments
// Allows patients to view, categorize, and cancel eligible appointments.
export default function MyAppointments() {

    // Fetch the authenticated patient's appointments and expose reload
  // to synchronize the list after appointment-related operations.
  const { data, loading, error, reload } = useFetch(myAppointments);
  const [tab, setTab] = useState("Upcoming");
  const [target, setTarget] = useState(null); // appointment being cancelled
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const rows = (data || []).filter((a) => TABS[tab].includes(a.status));
  if (tab === "Past") rows.reverse(); // newest first

  const doCancel = async () => {
    setBusy(true);
    try {
      await cancelAppointment(target.appointment_id);
      setMsg({
        type: "success",
        text: `Appointment ${apptCode(target.appointment_id)} cancelled.`,
      });
      await reload();
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    setBusy(false);
    setTarget(null);
  };

  const columns = [
    { header: "ID", render: (a) => apptCode(a.appointment_id) },
    { header: "Doctor", key: "doctor_name" },
    { header: "Date", render: (a) => fmtDate(a.appointment_date) },
    { header: "Time", render: (a) => fmtTime(a.start_time) },
    { header: "Status", render: (a) => <StatusBadge status={a.status} /> },
    {
      header: "Action",
      render: (a) =>
        a.status === "BOOKED" ? (
          <Button size="sm" onClick={() => setTarget(a)}>
            Cancel
          </Button>
        ) : (
          "-"
        ),
    },
  ];

  return (
    <Layout title="Patient - My Appointments">
      <PageTitle>My Appointments</PageTitle>
      <Tabs
        value={tab}
        onChange={setTab}
        items={Object.keys(TABS).map((t) => ({
          value: t,
          label: t,
          count: (data || []).filter((a) => TABS[t].includes(a.status)).length,
        }))}
      />
      <Alert type={msg.type || "error"}>{msg.text || error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          rowKey="appointment_id"
          empty={`No ${tab.toLowerCase()} appointments`}
        />
      )}
      <p className="mt-4 text-sm text-muted">Cancel is allowed only while the status is BOOKED.</p>
      {target && (
        <ConfirmModal
          title="Cancel appointment?"
          confirmText="Yes, cancel"
          busy={busy}
          message={`Cancel ${apptCode(target.appointment_id)} with ${target.doctor_name} on ${fmtDate(target.appointment_date)} at ${fmtTime(target.start_time)}?`}
          onConfirm={doCancel}
          onCancel={() => setTarget(null)}
        />
      )}
    </Layout>
  );
}
