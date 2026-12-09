import { useState } from "react";
import Button from "@/components/ui/Button";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Layout from "@/components/Layout";
import { PageSubtitle, PageTitle } from "@/components/ui/Typography";
import FormField from "@/components/FormField";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { getAppointment } from "@/services/appointmentService";
import { getDoctorQueue, completeVisit } from "@/services/queueService";
import { apptCode, calcAge, getErrMsg } from "@/utils/format";

// Screen 11 - Consultation. Opened with ?appointment=<id>; without it, the
// patient currently IN_ROOM for this doctor is used.
export default function Consultation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const paramId = params.get("appointment");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    data: a,
    loading,
    error: loadError,
  } = useFetch(async () => {
    let id = paramId;
    if (!id) {
      const queue = await getDoctorQueue(user.doctor_id);
      id = queue.find((q) => q.queue_status === "IN_ROOM")?.appointment_id;
    }
    return id ? getAppointment(id) : null;
  }, [paramId, user.doctor_id]);

  const inRoom = a?.queue_status === "IN_ROOM";

  const submit = async (e) => {
    e.preventDefault();
    if (!notes.trim()) {
      setError("Please enter the consultation notes");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await completeVisit(a.appointment_id, notes.trim());
      navigate("/doctor/queue", {
        state: { done: `Consultation completed for ${a.patient_name}.` },
      });
    } catch (err) {
      setError(getErrMsg(err));
      setBusy(false);
    }
  };

  return (
    <Layout title="Doctor - Patient Consultation">
      <Alert>{loadError}</Alert>
      {loading ? (
        <Loading />
      ) : !a ? (
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
          <p>No patient is in the consultation room.</p>
          <Link to="/doctor/queue">Go to Live Queue</Link> and call the next patient.
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <PageTitle>Consultation</PageTitle>
          <PageSubtitle>Record notes, then save to complete the visit.</PageSubtitle>
          <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-100 text-lg font-semibold text-brand-800 dark:bg-brand-500/20 dark:text-brand-200">
              {a.patient_name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xl font-semibold tracking-tight text-fg">{a.patient_name}</p>
              <p className="text-sm text-muted">
                {calcAge(a.patient_dob)} yrs / {a.patient_gender || "-"} - Appointment{" "}
                {apptCode(a.appointment_id)}
              </p>
            </div>
            <div className="rounded-xl bg-surface-2 px-4 py-2 text-sm">
              <span className="text-muted">Reason: </span>
              <span className="font-medium text-fg">{a.reason || "-"}</span>
            </div>
          </div>
          {!inRoom && (
            <Alert type="info">
              This patient is not in the room (status: {a.queue_status || a.status}), so the visit
              cannot be completed.
            </Alert>
          )}
          <Alert>{error}</Alert>
          <div className="max-w-2xl">
            <FormField
              as="textarea"
              label="Consultation Notes"
              name="notes"
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter consultation notes..."
              disabled={!inRoom}
            />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button variant="primary" disabled={busy || !inRoom}>
              {busy ? "Saving..." : "Save & Complete"}
            </Button>
            <Button type="button" onClick={() => navigate("/doctor/queue")}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Layout>
  );
}
