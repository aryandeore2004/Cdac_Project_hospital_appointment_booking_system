import { useState } from "react";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { PageTitle } from "@/components/ui/Typography";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { getSchedule, saveSchedule } from "@/services/doctorService";
import { getErrMsg, t5 } from "@/utils/format";

const SLOT_OPTIONS = [10, 15, 20, 30, 45, 60];

// Screen 09 - My schedule (weekly availability)
export default function MySchedule() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(
    () => getSchedule(user.doctor_id),
    [user.doctor_id],
  );
  const [draft, setDraft] = useState(null); // non-null while editing
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const editing = draft !== null;
  const rows = draft || data || [];

  const update = (day, patch) =>
    setDraft((d) => d.map((r) => (r.day_of_week === day ? { ...r, ...patch } : r)));
  const toggle = (day, on) =>
    update(
      day,
      on === "Yes"
        ? { is_available: true, start_time: "09:00", end_time: "17:00", slot_duration: 30 }
        : { is_available: false, start_time: null, end_time: null, slot_duration: null },
    );

  const save = async () => {
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      await saveSchedule(user.doctor_id, draft);
      await reload();
      setDraft(null);
      setMsg({ type: "success", text: "Schedule saved. Patients will now see these slots." });
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    setBusy(false);
  };

  const columns = [
    { header: "Day", key: "day_of_week" },
    {
      header: "From",
      render: (r) =>
        editing && r.is_available ? (
          <Input
            className="h-9 w-32"
            type="time"
            value={t5(r.start_time)}
            onChange={(e) => update(r.day_of_week, { start_time: e.target.value })}
          />
        ) : r.is_available ? (
          t5(r.start_time)
        ) : (
          "--"
        ),
    },
    {
      header: "To",
      render: (r) =>
        editing && r.is_available ? (
          <Input
            className="h-9 w-32"
            type="time"
            value={t5(r.end_time)}
            onChange={(e) => update(r.day_of_week, { end_time: e.target.value })}
          />
        ) : r.is_available ? (
          t5(r.end_time)
        ) : (
          "--"
        ),
    },
    {
      header: "Slot",
      render: (r) =>
        editing && r.is_available ? (
          <Select
            className="h-9"
            wrapperClassName="inline-block w-28"
            value={r.slot_duration}
            onChange={(e) => update(r.day_of_week, { slot_duration: Number(e.target.value) })}
          >
            {SLOT_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </Select>
        ) : r.is_available ? (
          `${r.slot_duration} min`
        ) : (
          "--"
        ),
    },
    {
      header: "Available",
      render: (r) =>
        editing ? (
          <Select
            className="h-9"
            wrapperClassName="inline-block w-28"
            value={r.is_available ? "Yes" : "No"}
            onChange={(e) => toggle(r.day_of_week, e.target.value)}
          >
            <option>Yes</option>
            <option>No</option>
          </Select>
        ) : (
          <strong>{r.is_available ? "Yes" : "No"}</strong>
        ),
    },
  ];

  return (
    <Layout title="Doctor - My Schedule">
      <PageTitle>Weekly Availability</PageTitle>
      <Alert type={msg.type || "error"}>{msg.text || error}</Alert>
      {loading ? <Loading /> : <DataTable columns={columns} rows={rows} rowKey="day_of_week" />}
      <p className="mt-4 text-sm text-muted">
        {editing
          ? "Change the times, then press Save Schedule."
          : "Press Edit to change your availability."}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {!editing && (
          <Button
            onClick={() => {
              setMsg({ type: "", text: "" });
              setDraft(structuredClone(data));
            }}
            disabled={loading}
          >
            Edit
          </Button>
        )}
        {editing && (
          <Button variant="primary" onClick={save} disabled={busy}>
            {busy ? "Saving..." : "Save Schedule"}
          </Button>
        )}
        {editing && (
          <Button onClick={() => setDraft(null)} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
    </Layout>
  );
}
