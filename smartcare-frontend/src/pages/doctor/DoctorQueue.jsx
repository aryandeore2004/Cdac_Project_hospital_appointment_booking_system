import { useState } from "react";
import Button from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/Typography";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { getDoctorQueue, callNext, callPatient } from "@/services/queueService";
import { POLL_MS } from "@/config";
import { getErrMsg, tokenCode } from "@/utils/format";

// Screen 10 - Doctor live queue
export default function DoctorQueue() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, loading, error, reload } = useFetch(
    () => getDoctorQueue(user.doctor_id),
    [user.doctor_id],
    POLL_MS,
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({
    type: location.state?.done ? "success" : "",
    text: location.state?.done || "",
  });

  const run = async (fn) => {
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      const q = await fn();
      setMsg({
        type: "success",
        text: `${tokenCode(q.token_number)} - ${q.patient_name} called in.`,
      });
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    await reload();
    setBusy(false);
  };

  const columns = [
    { header: "Token", render: (q) => tokenCode(q.token_number) },
    { header: "Patient", key: "patient_name" },
    {
      header: "Waiting",
      render: (q) => (q.queue_status === "IN_ROOM" ? "--" : `${q.estimated_wait} mins`),
    },
    { header: "Status", render: (q) => <StatusBadge status={q.queue_status} /> },
    {
      header: "Action",
      render: (q) =>
        q.queue_status === "IN_ROOM" ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/doctor/consultation?appointment=${q.appointment_id}`)}
          >
            Consult
          </Button>
        ) : (
          <Button size="sm" disabled={busy} onClick={() => run(() => callPatient(q.queue_id))}>
            Call
          </Button>
        ),
    },
  ];

  return (
    <Layout title="Doctor - Live Queue">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PageTitle className="m-0">Live Queue</PageTitle>
        <Button
          variant="primary"
          disabled={busy}
          onClick={() => run(() => callNext(user.doctor_id))}
        >
          Call Next
        </Button>
      </div>
      <Alert type={msg.type || "error"}>{msg.text || error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <DataTable
          columns={columns}
          rows={data}
          rowKey="queue_id"
          empty="No patients in the queue"
        />
      )}
      <p className="mt-4 text-sm text-muted">
        Refreshes automatically every {POLL_MS / 1000} seconds.
      </p>
    </Layout>
  );
}
