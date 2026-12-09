import { useState } from "react";
import Button from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/Typography";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import FormField from "@/components/FormField";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { listDoctors } from "@/services/doctorService";
import { getDoctorQueue, callPatient, completeVisit } from "@/services/queueService";
import { POLL_MS } from "@/config";
import { getErrMsg, tokenCode } from "@/utils/format";

// Screen 15 - Manage queue (receptionist can call / complete for any doctor)
export default function ManageQueue() {
  const docs = useFetch(listDoctors);
  const [picked, setPicked] = useState("");
  const doctorId = picked || docs.data?.[0]?.doctor_id || "";
  const doctor = (docs.data || []).find((d) => String(d.doctor_id) === String(doctorId));

  const { data, loading, error, reload } = useFetch(
    () => (doctorId ? getDoctorQueue(doctorId) : Promise.resolve([])),
    [doctorId],
    POLL_MS,
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const run = async (fn, okText) => {
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      await fn();
      setMsg({ type: "success", text: okText });
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    await reload();
    setBusy(false);
  };

  const columns = [
    { header: "Token", render: (q) => tokenCode(q.token_number) },
    { header: "Patient", key: "patient_name" },
    { header: "Status", render: (q) => <StatusBadge status={q.queue_status} /> },
    {
      header: "Action",
      render: (q) =>
        q.queue_status === "IN_ROOM" ? (
          <Button
            variant="primary"
            size="sm"
            disabled={busy}
            onClick={() =>
              run(
                () => completeVisit(q.appointment_id),
                `${tokenCode(q.token_number)} marked completed.`,
              )
            }
          >
            Complete
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={busy}
            onClick={() =>
              run(() => callPatient(q.queue_id), `${tokenCode(q.token_number)} called in.`)
            }
          >
            Call
          </Button>
        ),
    },
  ];

  return (
    <Layout title="Receptionist - Manage Queue">
      <div className="max-w-sm">
        <FormField
          as="select"
          label="Doctor"
          name="doctor_id"
          value={doctorId}
          onChange={(e) => setPicked(e.target.value)}
          options={(docs.data || []).map((d) => ({
            value: d.doctor_id,
            label: `${d.name} (${d.department_name})`,
          }))}
        />
      </div>
      <SectionTitle>Queue - {doctor?.name || "..."}</SectionTitle>
      <Alert type={msg.type || "error"}>{msg.text || error || docs.error}</Alert>
      {loading || docs.loading ? (
        <Loading />
      ) : (
        <DataTable columns={columns} rows={data} rowKey="queue_id" empty="Queue is empty" />
      )}
      <p className="mt-4 text-sm text-muted">
        Refreshes automatically every {POLL_MS / 1000} seconds.
      </p>
    </Layout>
  );
}
